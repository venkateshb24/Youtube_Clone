const express = require('express');

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const videoRoutes = require('./videoRoutes');
const feedRoutes = require('./feedRoutes');
const searchRoutes = require('./searchRoutes');
const commentRoutes = require('./commentRoutes');
const subscriptionRoutes = require('./subscriptionRoutes');
const playlistRoutes = require('./playlistRoutes');
const historyRoutes = require('./historyRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const reactionRoutes = require('./reactionRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/videos', videoRoutes);
router.use('/feed', feedRoutes);
router.use('/search', searchRoutes);
router.use('/comments', commentRoutes);
router.use('/channels', subscriptionRoutes);
router.use('/playlists', playlistRoutes);
router.use('/history', historyRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reactions', reactionRoutes);

module.exports = router;
