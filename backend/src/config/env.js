const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const rootDir = path.resolve(__dirname, '..', '..');
const storageRoot = path.join(rootDir, 'storage');

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongodbUri:
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youtube-clone',
  accessTokenSecret: process.env.JWT_ACCESS_SECRET || 'change-me-access',
  refreshTokenSecret: process.env.JWT_REFRESH_SECRET || 'change-me-refresh',
  resetTokenSecret: process.env.JWT_RESET_SECRET || 'change-me-reset',
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  emailFrom: process.env.EMAIL_FROM || 'no-reply@example.com',
  storageRoot,
};

module.exports = { env, rootDir, storageRoot };
