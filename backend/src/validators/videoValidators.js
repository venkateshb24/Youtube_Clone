const { body, param } = require('express-validator');
const { VIDEO_CATEGORIES, VIDEO_VISIBILITY } = require('../config/constants');

const createVideoValidator = [
  body('title').trim().notEmpty(),
  body('description').optional().trim(),
  body('category').optional().isIn(VIDEO_CATEGORIES),
  body('visibility').optional().isIn(VIDEO_VISIBILITY),
];

const updateVideoValidator = [
  param('videoId').isMongoId(),
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim(),
  body('category').optional().isIn(VIDEO_CATEGORIES),
  body('visibility').optional().isIn(VIDEO_VISIBILITY),
];

module.exports = { createVideoValidator, updateVideoValidator };
