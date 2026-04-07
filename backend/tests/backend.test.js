const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');
const request = require('supertest');
const mongoose = require('mongoose');

let mongoProcess;

const videoFixture = path.join(__dirname, 'fixtures', 'sample.mp4');
const imageFixture = path.join(__dirname, 'fixtures', 'sample.jpg');
const mongoDataDir = path.join(os.tmpdir(), 'youtube-clone-mongo-test');
const mongoLogPath = path.join(mongoDataDir, 'mongod.log');
const mongoPort = '27019';
const mongoUri = `mongodb://127.0.0.1:${mongoPort}/youtube-clone-test`;
fs.mkdirSync(mongoDataDir, { recursive: true });

const app = require('../src/app');
const { connectDatabase, disconnectDatabase } = require('../src/config/db');
const User = require('../src/models/User');
const Video = require('../src/models/Video');
const { signResetToken } = require('../src/services/tokenService');

jest.setTimeout(120000);

async function waitForMongo(uri, attempts = 30) {
  for (let index = 0; index < attempts; index += 1) {
    try {
      const connection = await mongoose.createConnection(uri).asPromise();
      await connection.close();
      return;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  throw new Error('MongoDB test process did not start in time');
}

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Ram',
    email: `user${Date.now()}${Math.random()}@test.com`,
    password: 'password123',
    channelName: 'Ram Channel',
    ...overrides,
  };

  const response = await request(app).post('/api/v1/auth/register').send(payload);
  return { payload, response };
}

async function uploadVideo(token, overrides = {}) {
  const req = request(app)
    .post('/api/v1/videos')
    .set('Authorization', `Bearer ${token}`)
    .field('title', overrides.title || 'My first video')
    .field('description', overrides.description || 'A nice upload')
    .field('tags', overrides.tags || 'mern,youtube')
    .field('category', overrides.category || 'education')
    .field('visibility', overrides.visibility || 'public')
    .attach('video', videoFixture)
    .attach('thumbnail', imageFixture);

  const response = await req;
  await new Promise((resolve) => setTimeout(resolve, 120));
  return response;
}

beforeAll(async () => {
  mongoProcess = spawn(
    'mongod',
    [
      '--dbpath',
      mongoDataDir,
      '--bind_ip',
      '127.0.0.1',
      '--port',
      mongoPort,
      '--logpath',
      mongoLogPath,
      '--quiet',
    ],
    { stdio: 'ignore' }
  );

  await waitForMongo(mongoUri);
  await connectDatabase(mongoUri);
});

afterEach(async () => {
  if (!mongoose.connection.readyState) {
    return;
  }
  const collections = Object.values(mongoose.connection.collections);
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await disconnectDatabase();
  if (mongoProcess) {
    mongoProcess.kill();
  }
});

describe('YouTube clone backend', () => {
  test('auth flow supports register, me, refresh, forgot password, and reset password', async () => {
    const { payload, response } = await registerUser();
    expect(response.statusCode).toBe(201);
    expect(response.body.accessToken).toBeTruthy();
    expect(response.headers['set-cookie']).toBeTruthy();

    const meResponse = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${response.body.accessToken}`);
    expect(meResponse.statusCode).toBe(200);
    expect(meResponse.body.user.email).toBe(payload.email);

    const refreshResponse = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', response.headers['set-cookie']);
    expect(refreshResponse.statusCode).toBe(200);
    expect(refreshResponse.body.accessToken).toBeTruthy();

    const forgotResponse = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: payload.email });
    expect(forgotResponse.statusCode).toBe(200);

    const user = await User.findOne({ email: payload.email }).select('+resetPasswordToken +resetPasswordExpiresAt');
    const resetToken = signResetToken(user);

    const resetResponse = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, password: 'newpassword123' });
    expect(resetResponse.statusCode).toBe(200);

    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: payload.email, password: 'newpassword123' });
    expect(loginResponse.statusCode).toBe(200);
  });

  test('video upload processes media and enforces private visibility', async () => {
    const { response: registerResponse } = await registerUser();
    const accessToken = registerResponse.body.accessToken;

    const uploadResponse = await uploadVideo(accessToken, { visibility: 'private' });
    expect(uploadResponse.statusCode).toBe(201);
    expect(uploadResponse.body.video.processingStatus).toBe('processing');

    const storedVideo = await Video.findById(uploadResponse.body.video._id);
    expect(storedVideo.processingStatus).toBe('ready');
    expect(storedVideo.variants.length).toBeGreaterThan(0);

    const ownerRead = await request(app)
      .get(`/api/v1/videos/${storedVideo._id}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(ownerRead.statusCode).toBe(200);

    const { response: strangerResponse } = await registerUser({ email: 'stranger@test.com' });
    const strangerRead = await request(app)
      .get(`/api/v1/videos/${storedVideo._id}`)
      .set('Authorization', `Bearer ${strangerResponse.body.accessToken}`);
    expect(strangerRead.statusCode).toBe(403);
  });

  test('subscriptions, reactions, comments, history, library, and dashboard work together', async () => {
    const { response: creatorRegister } = await registerUser({
      email: 'creator@test.com',
      channelName: 'Creator Hub',
    });
    const creatorToken = creatorRegister.body.accessToken;
    const creatorId = creatorRegister.body.user.id;

    const { response: viewerRegister } = await registerUser({
      email: 'viewer@test.com',
      channelName: 'Viewer Hub',
    });
    const viewerToken = viewerRegister.body.accessToken;

    const uploadResponse = await uploadVideo(creatorToken, { title: 'Dashboard video' });
    const videoId = uploadResponse.body.video._id;

    const subscribeResponse = await request(app)
      .post(`/api/v1/channels/${creatorId}/subscribe`)
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(subscribeResponse.statusCode).toBe(201);

    const reactionResponse = await request(app)
      .post(`/api/v1/videos/${videoId}/reaction`)
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ type: 'like' });
    expect(reactionResponse.statusCode).toBe(200);

    const commentResponse = await request(app)
      .post('/api/v1/comments')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ videoId, content: 'Great video!' });
    expect(commentResponse.statusCode).toBe(201);

    const replyResponse = await request(app)
      .post(`/api/v1/comments/${commentResponse.body.comment._id}/reply`)
      .set('Authorization', `Bearer ${creatorToken}`)
      .send({ content: 'Thanks!' });
    expect(replyResponse.statusCode).toBe(201);

    const historyResponse = await request(app)
      .post(`/api/v1/history/${videoId}`)
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ progress: 42 });
    expect(historyResponse.statusCode).toBe(201);

    const libraryResponse = await request(app)
      .get('/api/v1/users/me/library')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(libraryResponse.statusCode).toBe(200);
    expect(libraryResponse.body.library.likedVideos.systemType).toBe('liked_videos');

    const dashboardResponse = await request(app)
      .get('/api/v1/dashboard/overview')
      .set('Authorization', `Bearer ${creatorToken}`);
    expect(dashboardResponse.statusCode).toBe(200);
    expect(dashboardResponse.body.overview.subscriberCount).toBe(1);
    expect(dashboardResponse.body.overview.totalVideos).toBe(1);

    const commentsListResponse = await request(app).get(`/api/v1/videos/${videoId}/comments`);
    expect(commentsListResponse.statusCode).toBe(200);
    expect(commentsListResponse.body.comments[0].replies).toHaveLength(1);

    const subscriptionFeed = await request(app)
      .get('/api/v1/feed/subscriptions')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(subscriptionFeed.statusCode).toBe(200);
    expect(subscriptionFeed.body.videos).toHaveLength(1);
  });
});
