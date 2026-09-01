const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const profileRoutes = require('./profile.routes');
const dashboardRoutes = require('./dashboard.routes');
const searchRoutes = require('./search.routes');
const preferenceRoutes = require('./preference.routes');
const interestRoutes = require('./interest.routes');
const conversationRoutes = require('./conversation.routes');
const notificationRoutes = require('./notification.routes');
const adminRoutes = require('./admin.routes');
const reportRoutes = require('./report.routes');
const membershipRoutes = require('./membership.routes');
const successStoryRoutes = require('./successStory.routes');
const savedProfileRoutes = require('./savedProfile.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/search', searchRoutes);
router.use('/preferences', preferenceRoutes);
router.use('/interests', interestRoutes);
router.use('/chat', conversationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/membership', membershipRoutes);
router.use('/success-stories', successStoryRoutes);
router.use('/saved-profiles', savedProfileRoutes);

module.exports = router;