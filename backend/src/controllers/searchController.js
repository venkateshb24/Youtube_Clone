const User = require('../models/User');
const Video = require('../models/Video');
const Playlist = require('../models/Playlist');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');

const search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  const type = req.query.type;

  if (!q) {
    return sendResponse(res, { videos: [], channels: [], playlists: [] });
  }

  const regex = new RegExp(q, 'i');
  const result = {
    videos: [],
    channels: [],
    playlists: [],
  };

  if (!type || type === 'video') {
    const videoQuery = {
      visibility: { $in: ['public', 'unlisted'] },
      $or: [{ title: regex }, { description: regex }, { tags: regex }],
    };

    if (req.query.category) {
      videoQuery.category = req.query.category;
    }
    if (req.query.uploadDays) {
      videoQuery.createdAt = {
        $gte: new Date(Date.now() - Number(req.query.uploadDays) * 24 * 60 * 60 * 1000),
      };
    }

    result.videos = await Video.find(videoQuery)
      .limit(20)
      .populate('owner', 'channelName avatar');
  }

  if (!type || type === 'channel') {
    result.channels = await User.find({
      $or: [{ channelName: regex }, { name: regex }, { channelDescription: regex }],
    }).limit(20);
  }

  if (!type || type === 'playlist') {
    result.playlists = await Playlist.find({
      visibility: 'public',
      title: regex,
    })
      .limit(20)
      .populate('owner', 'channelName avatar');
  }

  return sendResponse(res, result);
});

const suggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return sendResponse(res, { suggestions: [] });
  }

  const regex = new RegExp(`^${q}`, 'i');
  const [videos, channels, playlists] = await Promise.all([
    Video.find({ title: regex, visibility: { $in: ['public', 'unlisted'] } }).select('title').limit(5),
    User.find({ channelName: regex }).select('channelName').limit(5),
    Playlist.find({ title: regex, visibility: 'public' }).select('title').limit(5),
  ]);

  const values = [
    ...videos.map((item) => item.title),
    ...channels.map((item) => item.channelName),
    ...playlists.map((item) => item.title),
  ];

  return sendResponse(res, { suggestions: [...new Set(values)].slice(0, 10) });
});

module.exports = { search, suggestions };
