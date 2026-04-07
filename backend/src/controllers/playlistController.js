const Playlist = require('../models/Playlist');
const Video = require('../models/Video');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');
const { ensureSystemPlaylist } = require('../services/playlistService');

const createPlaylist = asyncHandler(async (req, res) => {
  const playlist = await Playlist.create({
    owner: req.user._id,
    title: req.body.title,
    description: req.body.description || '',
    visibility: req.body.visibility || 'public',
  });

  return sendResponse(res, { message: 'Playlist created', playlist }, 201);
});

const getPlaylist = asyncHandler(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId)
    .populate('owner', 'channelName avatar')
    .populate('videos');

  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }
  if (
    playlist.visibility === 'private' &&
    (!req.user || playlist.owner._id.toString() !== req.user._id.toString())
  ) {
    throw new AppError('This playlist is private', 403);
  }

  return sendResponse(res, { playlist });
});

const updatePlaylist = asyncHandler(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId);
  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }
  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new AppError('Only the owner can update this playlist', 403);
  }

  for (const field of ['title', 'description', 'visibility']) {
    if (req.body[field] !== undefined) {
      playlist[field] = req.body[field];
    }
  }

  await playlist.save();
  return sendResponse(res, { message: 'Playlist updated', playlist });
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId);
  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }
  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new AppError('Only the owner can delete this playlist', 403);
  }
  if (playlist.systemType) {
    throw new AppError('System playlists cannot be deleted', 400);
  }

  await playlist.deleteOne();
  return sendResponse(res, { message: 'Playlist deleted' });
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId);
  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }
  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new AppError('Only the owner can modify this playlist', 403);
  }

  const video = await Video.findById(req.body.videoId);
  if (!video) {
    throw new AppError('Video not found', 404);
  }

  if (!playlist.videos.some((id) => id.toString() === video._id.toString())) {
    playlist.videos.push(video._id);
    await playlist.save();
  }

  return sendResponse(res, { message: 'Video added to playlist', playlist });
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const playlist = await Playlist.findById(req.params.playlistId);
  if (!playlist) {
    throw new AppError('Playlist not found', 404);
  }
  if (playlist.owner.toString() !== req.user._id.toString()) {
    throw new AppError('Only the owner can modify this playlist', 403);
  }

  playlist.videos = playlist.videos.filter(
    (id) => id.toString() !== req.params.videoId
  );
  await playlist.save();

  return sendResponse(res, { message: 'Video removed from playlist', playlist });
});

const getLibrary = asyncHandler(async (req, res) => {
  const watchLater = await ensureSystemPlaylist(req.user._id, 'watch_later', 'Watch later');
  const likedVideos = await ensureSystemPlaylist(req.user._id, 'liked_videos', 'Liked videos');

  const playlists = await Playlist.find({
    owner: req.user._id,
    $or: [{ systemType: null }, { systemType: { $exists: false } }],
  });

  return sendResponse(res, {
    library: {
      watchLater,
      likedVideos,
      playlists,
    },
  });
});

module.exports = {
  createPlaylist,
  getPlaylist,
  updatePlaylist,
  deletePlaylist,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  getLibrary,
};
