const path = require('path');

const User = require('../models/User');
const Video = require('../models/Video');
const Subscription = require('../models/Subscription');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');

const getCurrentUser = asyncHandler(async (req, res) => {
  return sendResponse(res, { user: req.user });
});

const updateCurrentUser = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'channelName', 'channelDescription'];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      req.user[field] = req.body[field];
    }
  }

  await req.user.save();
  return sendResponse(res, { message: 'Profile updated', user: req.user });
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Avatar file is required', 400);
  }

  req.user.avatar = path.resolve(req.file.path);
  await req.user.save();
  return sendResponse(res, { message: 'Avatar updated', avatar: req.user.avatar });
});

const getChannel = asyncHandler(async (req, res) => {
  const channel = await User.findById(req.params.channelId).lean();
  if (!channel) {
    throw new AppError('Channel not found', 404);
  }

  const videosCount = await Video.countDocuments({ owner: channel._id });
  const isSubscribed = req.user
    ? Boolean(
        await Subscription.findOne({
          subscriber: req.user._id,
          channel: channel._id,
        })
      )
    : false;

  return sendResponse(res, {
    channel: {
      ...channel,
      videosCount,
      isSubscribed,
    },
  });
});

const getChannelVideos = asyncHandler(async (req, res) => {
  const filter = { owner: req.params.channelId };
  if (!req.user || req.user._id.toString() !== req.params.channelId) {
    filter.visibility = { $in: ['public', 'unlisted'] };
  }

  const videos = await Video.find(filter).sort({ createdAt: -1 }).lean();
  return sendResponse(res, { videos });
});

module.exports = {
  getCurrentUser,
  updateCurrentUser,
  updateAvatar,
  getChannel,
  getChannelVideos,
};
