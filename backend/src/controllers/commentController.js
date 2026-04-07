const Comment = require('../models/Comment');
const Video = require('../models/Video');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/api');

const createComment = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.body.videoId);
  if (!video) {
    throw new AppError('Video not found', 404);
  }

  const comment = await Comment.create({
    video: video._id,
    user: req.user._id,
    content: req.body.content,
  });

  video.commentsCount += 1;
  await video.save();

  return sendResponse(res, { message: 'Comment created', comment }, 201);
});

const listComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({
    video: req.params.videoId,
    parentComment: null,
  })
    .sort({ createdAt: -1 })
    .populate('user', 'channelName avatar');

  const ids = comments.map((item) => item._id);
  const replies = await Comment.find({ parentComment: { $in: ids } })
    .sort({ createdAt: 1 })
    .populate('user', 'channelName avatar');

  const repliesByParent = replies.reduce((acc, reply) => {
    const key = reply.parentComment.toString();
    acc[key] = acc[key] || [];
    acc[key].push(reply);
    return acc;
  }, {});

  return sendResponse(res, {
    comments: comments.map((comment) => ({
      ...comment.toObject(),
      replies: repliesByParent[comment._id.toString()] || [],
    })),
  });
});

const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }
  if (comment.user.toString() !== req.user._id.toString()) {
    throw new AppError('Only the author can update this comment', 403);
  }

  comment.content = req.body.content;
  await comment.save();
  return sendResponse(res, { message: 'Comment updated', comment });
});

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) {
    throw new AppError('Comment not found', 404);
  }
  if (comment.user.toString() !== req.user._id.toString()) {
    throw new AppError('Only the author can delete this comment', 403);
  }

  const replyCount = await Comment.countDocuments({ parentComment: comment._id });
  await Comment.deleteMany({ $or: [{ _id: comment._id }, { parentComment: comment._id }] });
  await Video.findByIdAndUpdate(comment.video, { $inc: { commentsCount: -(replyCount + 1) } });
  return sendResponse(res, { message: 'Comment deleted' });
});

const replyToComment = asyncHandler(async (req, res) => {
  const parentComment = await Comment.findById(req.params.commentId);
  if (!parentComment) {
    throw new AppError('Comment not found', 404);
  }

  const reply = await Comment.create({
    video: parentComment.video,
    user: req.user._id,
    parentComment: parentComment._id,
    content: req.body.content,
  });

  parentComment.replyCount += 1;
  await parentComment.save();
  await Video.findByIdAndUpdate(parentComment.video, { $inc: { commentsCount: 1 } });

  return sendResponse(res, { message: 'Reply created', comment: reply }, 201);
});

module.exports = {
  createComment,
  listComments,
  updateComment,
  deleteComment,
  replyToComment,
};
