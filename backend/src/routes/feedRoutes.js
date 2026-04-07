const express = require('express');
const { protect } = require('../middlewares/auth');
const feedController = require('../controllers/feedController');

const router = express.Router();

router.get('/home', feedController.homeFeed);
router.get('/subscriptions', protect, feedController.subscriptionsFeed);
router.get('/trending', feedController.trendingFeed);

module.exports = router;
