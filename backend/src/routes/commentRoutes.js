const express = require('express');
const { param } = require('express-validator');
const { protect } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const commentController = require('../controllers/commentController');
const {
  createCommentValidator,
  replyCommentValidator,
  updateCommentValidator,
} = require('../validators/commentValidators');

const router = express.Router();

router.post('/', protect, createCommentValidator, validate, commentController.createComment);
router.get('/video/:videoId', [param('videoId').isMongoId()], validate, commentController.listComments);
router.patch('/:commentId', protect, updateCommentValidator, validate, commentController.updateComment);
router.delete('/:commentId', protect, [param('commentId').isMongoId()], validate, commentController.deleteComment);
router.post('/:commentId/reply', protect, replyCommentValidator, validate, commentController.replyToComment);

module.exports = router;
