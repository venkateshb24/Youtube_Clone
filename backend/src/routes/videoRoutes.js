const express = require('express');
const { param } = require('express-validator');
const { protect, optionalAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { contentUpload } = require('../config/multer');
const videoController = require('../controllers/videoController');
const commentController = require('../controllers/commentController');
const reactionController = require('../controllers/reactionController');
const { createVideoValidator, updateVideoValidator } = require('../validators/videoValidators');

const router = express.Router();

router.post(
  '/',
  protect,
  contentUpload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  createVideoValidator,
  validate,
  videoController.createVideo
);
router.get('/', optionalAuth, videoController.listVideos);
router.get('/:videoId', optionalAuth, videoController.getVideo);
router.get('/:videoId/comments', [param('videoId').isMongoId()], validate, commentController.listComments);
router.patch('/:videoId', protect, updateVideoValidator, validate, videoController.updateVideo);
router.delete('/:videoId', protect, [param('videoId').isMongoId()], validate, videoController.deleteVideo);
router.get('/:videoId/stream/:quality', optionalAuth, videoController.streamVideo);
router.post('/:videoId/view', videoController.addView);
router.post(
  '/:videoId/reaction',
  protect,
  [param('videoId').isMongoId(), require('express-validator').body('type').isIn(['like', 'dislike'])],
  validate,
  reactionController.reactToVideo
);

module.exports = router;
