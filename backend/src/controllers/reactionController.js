const Reaction = require('../models/Reaction');
const Video = require('../models/Video');
const Comment = require('../models/Comment');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sendResponse } = require('../utils/api');
const { ensureSystemPlaylist } = require('../services/playlistService');

async function updateVideoCounters(videoId) {
  const [likesCount, dislikesCount] = await Promise.all([
    Reaction.countDocuments({ targetType: 'video', video: videoId, type: 'like' }),
    Reaction.countDocuments({ targetType: 'video', video: videoId, type: 'dislike' }),
  ]);

  await Video.findByIdAndUpdate(videoId, { likesCount, dislikesCount });
}

const reactToVideo = asyncHandler(async (req, res) => {
  const { type } = req.body;
  if (!['like', 'dislike'].includes(type)) {
    throw new AppError('Reaction type must be like or dislike', 400);
  }

  const video = await Video.findById(req.params.videoId);
  if (!video) {
    throw new AppError('Video not found', 404);
  }

  const existing = await Reaction.findOne({
    user: req.user._id,
    targetType: 'video',
    video: video._id,
  });

  let currentState = type;

  if (!existing) {
    await Reaction.create({
      user: req.user._id,
      targetType: 'video',
      video: video._id,
      type,
    });
  } else if (existing.type === type) {
    await existing.deleteOne();
    currentState = null;
  } else {
    existing.type = type;
    await existing.save();
  }

  await updateVideoCounters(video._id);

  const likedPlaylist = await ensureSystemPlaylist(req.user._id, 'liked_videos', 'Liked videos');
  if (currentState === 'like') {
    if (!likedPlaylist.videos.some((id) => id.toString() === video._id.toString())) {
      likedPlaylist.videos.push(video._id);
      await likedPlaylist.save();
    }
  } else if (likedPlaylist.videos.some((id) => id.toString() === video._id.toString())) {
    likedPlaylist.videos = likedPlaylist.videos.filter(
      (id) => id.toString() !== video._id.toString()
    );
    await likedPlaylist.save();
  }

  return sendResponse(res, { message: 'Reaction updated' });
});

module.exports = { reactToVideo };
