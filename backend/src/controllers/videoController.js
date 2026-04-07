const fs = require('fs');

const Video = require('../models/Video');
const Subscription = require('../models/Subscription');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');
const { getPagination } = require('../utils/pagination');
const { queueVideoProcessing } = require('../services/videoService');

function parseTags(input) {
  if (!input) {
    return [];
  }
  if (Array.isArray(input)) {
    return input;
  }
  return String(input)
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function canReadVideo(video, user) {
  const ownerId =
    typeof video.owner === 'object' && video.owner !== null && video.owner._id
      ? video.owner._id.toString()
      : video.owner.toString();

  if (video.visibility === 'private') {
    return user && ownerId === user._id.toString();
  }

  return true;
}

const createVideo = asyncHandler(async (req, res) => {
  if (!req.files?.video?.[0]) {
    throw new AppError('Video file is required', 400);
  }
  if (!req.files.video[0].mimetype.startsWith('video/')) {
    throw new AppError('Uploaded file must be a valid video', 400);
  }

  const thumbnailFile = req.files?.thumbnail?.[0] || null;
  if (thumbnailFile && !thumbnailFile.mimetype.startsWith('image/')) {
    throw new AppError('Thumbnail must be an image', 400);
  }
  const video = await Video.create({
    owner: req.user._id,
    title: req.body.title,
    description: req.body.description || '',
    tags: parseTags(req.body.tags),
    category: req.body.category || 'entertainment',
    visibility: req.body.visibility || 'public',
    sourcePath: req.files.video[0].path,
    thumbnailPath: thumbnailFile ? thumbnailFile.path : null,
  });

  queueVideoProcessing(video._id);

  return sendResponse(
    res,
    {
      message: 'Video uploaded successfully',
      video,
    },
    201
  );
});

const listVideos = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (!req.user) {
    filter.visibility = 'public';
  } else if (req.query.mine === 'true') {
    filter.owner = req.user._id;
  } else {
    filter.visibility = { $in: ['public', 'unlisted'] };
  }

  const [videos, total] = await Promise.all([
    Video.find(filter).populate('owner', 'channelName avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Video.countDocuments(filter),
  ]);

  return sendResponse(res, {
    page,
    limit,
    total,
    videos,
  });
});

const getVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.videoId).populate('owner', 'channelName avatar subscribersCount');
  if (!video) {
    throw new AppError('Video not found', 404);
  }

  if (!canReadVideo(video, req.user)) {
    throw new AppError('This video is private', 403);
  }

  let isSubscribed = false;
  if (req.user && video.owner?._id) {
    isSubscribed = Boolean(
      await Subscription.findOne({ subscriber: req.user._id, channel: video.owner._id })
    );
  }

  return sendResponse(res, {
    video,
    meta: {
      isSubscribed,
      availableQualities: video.variants.map((variant) => variant.quality),
    },
  });
});

const updateVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.videoId);
  if (!video) {
    throw new AppError('Video not found', 404);
  }
  if (video.owner.toString() !== req.user._id.toString()) {
    throw new AppError('Only the owner can update this video', 403);
  }

  for (const field of ['title', 'description', 'category', 'visibility']) {
    if (req.body[field] !== undefined) {
      video[field] = req.body[field];
    }
  }

  if (req.body.tags !== undefined) {
    video.tags = parseTags(req.body.tags);
  }

  await video.save();
  return sendResponse(res, { message: 'Video updated', video });
});

const deleteVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.videoId);
  if (!video) {
    throw new AppError('Video not found', 404);
  }
  if (video.owner.toString() !== req.user._id.toString()) {
    throw new AppError('Only the owner can delete this video', 403);
  }

  await video.deleteOne();
  return sendResponse(res, { message: 'Video deleted' });
});

const streamVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.videoId);
  if (!video) {
    throw new AppError('Video not found', 404);
  }
  if (!canReadVideo(video, req.user)) {
    throw new AppError('This video is private', 403);
  }

  const variant =
    video.variants.find((item) => item.quality === req.params.quality) ||
    video.variants[0];

  if (!variant || !fs.existsSync(variant.path)) {
    throw new AppError('Requested quality is not available', 404);
  }

  res.sendFile(variant.path);
});

const addView = asyncHandler(async (req, res) => {
  const video = await Video.findByIdAndUpdate(
    req.params.videoId,
    { $inc: { views: 1 } },
    { returnDocument: 'after' }
  );

  if (!video) {
    throw new AppError('Video not found', 404);
  }

  return sendResponse(res, { message: 'View recorded', views: video.views });
});

module.exports = {
  createVideo,
  listVideos,
  getVideo,
  updateVideo,
  deleteVideo,
  streamVideo,
  addView,
};
