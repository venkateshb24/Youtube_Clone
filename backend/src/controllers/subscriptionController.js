const Subscription = require('../models/Subscription');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');

const subscribe = asyncHandler(async (req, res) => {
  if (req.user._id.toString() === req.params.channelId) {
    throw new AppError('You cannot subscribe to your own channel', 400);
  }

  const channel = await User.findById(req.params.channelId);
  if (!channel) {
    throw new AppError('Channel not found', 404);
  }

  const existing = await Subscription.findOne({
    subscriber: req.user._id,
    channel: req.params.channelId,
  });

  if (!existing) {
    await Subscription.create({
      subscriber: req.user._id,
      channel: req.params.channelId,
    });
    channel.subscribersCount += 1;
    await channel.save();
  }

  return sendResponse(res, { message: 'Subscribed successfully' }, 201);
});

const unsubscribe = asyncHandler(async (req, res) => {
  const deleted = await Subscription.findOneAndDelete({
    subscriber: req.user._id,
    channel: req.params.channelId,
  });

  if (deleted) {
    await User.findByIdAndUpdate(req.params.channelId, { $inc: { subscribersCount: -1 } });
  }

  return sendResponse(res, { message: 'Unsubscribed successfully' });
});

module.exports = { subscribe, unsubscribe };
