const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const notificationService = require('../services/notification.service');

const getMyNotifications = asyncHandler(async (req, res) => {
  const notifications =
    await notificationService.getMyNotifications(req.user._id);

  return sendSuccess(
    res,
    200,
    'Notifications fetched.',
    { notifications }
  );
});

const getUnreadCount = asyncHandler(async (req, res) => {
  const count =
    await notificationService.getUnreadCount(req.user._id);

  return sendSuccess(
    res,
    200,
    'Unread count fetched.',
    { count }
  );
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification =
    await notificationService.markAsRead(
      req.params.id,
      req.user._id
    );

  return sendSuccess(
    res,
    200,
    'Marked as read.',
    { notification }
  );
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user._id);

  return sendSuccess(
    res,
    200,
    'All marked as read.',
    {}
  );
});

const deleteNotification = asyncHandler(async (req, res) => {
  await notificationService.deleteNotification(
    req.params.id,
    req.user._id
  );

  return sendSuccess(
    res,
    200,
    'Notification deleted.',
    {}
  );
});

const deleteAllNotifications = asyncHandler(async (req, res) => {
  await notificationService.deleteAllNotifications(
    req.user._id
  );

  return sendSuccess(
    res,
    200,
    'All notifications deleted.',
    {}
  );
});

module.exports = {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications
};