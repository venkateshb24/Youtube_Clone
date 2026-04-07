const Video = require('../models/Video');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');

const getOverview = asyncHandler(async (req, res) => {
  const [stats, recentUploads] = await Promise.all([
    Video.aggregate([
      { $match: { owner: req.user._id } },
      {
        $group: {
          _id: null,
          totalVideos: { $sum: 1 },
          totalViews: { $sum: '$views' },
          totalLikes: { $sum: '$likesCount' },
          totalComments: { $sum: '$commentsCount' },
        },
      },
    ]),
    Video.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(5),
  ]);

  const summary = stats[0] || {
    totalVideos: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
  };

  return sendResponse(res, {
    overview: {
      ...summary,
      subscriberCount: req.user.subscribersCount,
      recentUploads,
    },
  });
});

module.exports = { getOverview };
