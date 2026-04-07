const { body, param } = require('express-validator');

const createCommentValidator = [
  body('videoId').isMongoId(),
  body('content').trim().notEmpty(),
];

const replyCommentValidator = [
  param('commentId').isMongoId(),
  body('content').trim().notEmpty(),
];

const updateCommentValidator = [
  param('commentId').isMongoId(),
  body('content').trim().notEmpty(),
];

module.exports = {
  createCommentValidator,
  replyCommentValidator,
  updateCommentValidator,
};
