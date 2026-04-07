const History = require('../models/History');
const Video = require('../models/Video');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');

const saveHistory = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.videoId);
  if (!video) {
    throw new AppError('Video not found', 404);
  }

  const history = await History.findOneAndUpdate(
    { user: req.user._id, video: video._id },
    {
      watchedAt: new Date(),
      progress: Number(req.body.progress || 0),
    },
    { upsert: true, returnDocument: 'after' }
  );

  return sendResponse(res, { message: 'History saved', history }, 201);
});

const getHistory = asyncHandler(async (req, res) => {
  const history = await History.find({ user: req.user._id })
    .sort({ watchedAt: -1 })
    .populate({
      path: 'video',
      populate: { path: 'owner', select: 'channelName avatar' },
    });

  return sendResponse(res, { history });
});

const deleteHistoryItem = asyncHandler(async (req, res) => {
  await History.findOneAndDelete({ user: req.user._id, video: req.params.videoId });
  return sendResponse(res, { message: 'History item removed' });
});

module.exports = { saveHistory, getHistory, deleteHistoryItem };
