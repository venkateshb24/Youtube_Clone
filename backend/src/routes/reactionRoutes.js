const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const reactionController = require('../controllers/reactionController');

const router = express.Router();

router.post(
  '/videos/:videoId',
  protect,
  [param('videoId').isMongoId(), body('type').isIn(['like', 'dislike'])],
  validate,
  reactionController.reactToVideo
);

module.exports = router;
