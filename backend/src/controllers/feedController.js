const Video = require('../models/Video');
const Subscription = require('../models/Subscription');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');

const homeFeed = asyncHandler(async (req, res) => {
  const category = req.query.category;
  const filter = { visibility: 'public' };
  if (category) {
    filter.category = category;
  }

  const videos = await Video.find(filter)
    .sort({ createdAt: -1, views: -1 })
    .limit(24)
    .populate('owner', 'channelName avatar');

  return sendResponse(res, { videos });
});

const subscriptionsFeed = asyncHandler(async (req, res) => {
  const subscriptions = await Subscription.find({ subscriber: req.user._id }).select('channel');
  const channelIds = subscriptions.map((item) => item.channel);
  const videos = await Video.find({
    owner: { $in: channelIds },
    visibility: { $in: ['public', 'unlisted'] },
  })
    .sort({ createdAt: -1 })
    .limit(24)
    .populate('owner', 'channelName avatar');

  return sendResponse(res, { videos });
});

const trendingFeed = asyncHandler(async (req, res) => {
  const videos = await Video.find({ visibility: 'public' })
    .sort({ views: -1, likesCount: -1, createdAt: -1 })
    .limit(24)
    .populate('owner', 'channelName avatar');

  return sendResponse(res, { videos });
});

module.exports = { homeFeed, subscriptionsFeed, trendingFeed };
