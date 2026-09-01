const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const emailService = require('./email.service');
const User = require('../models/User');

// Interest Service ye function call karega jab bhi koi event ho
// (interest aayi, accept hui -> match, ya decline hui)
async function createNotification({ recipient, sender, type, message, relatedInterest }) {
    const notification = await Notification.create({ recipient, sender, type, message, relatedInterest });
    const recipientUser = await User.findById(recipient).select('email');
    if (recipientUser?.email) {
        emailService.sendEmail(recipientUser.email, 'Matrimony App Notification', message)
            .catch((err) => {
                // Don't let a broken SMTP config fail the whole request, but
                // do log it - silently swallowing this hides real problems
                // (wrong host/port/credentials) with no trace anywhere.
                console.error(`[notification:email] Failed to email ${recipientUser.email}:`, err.message);
            });
    }
    return notification;
}

// Bell dropdown ke liye - latest notifications, sender ka naam ke saath
async function getMyNotifications(userId, limit = 20) {
    return Notification.find({ recipient: userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('sender', 'name');
}

// Bell icon ke upar count badge ke liye
async function getUnreadCount(userId) {
    return Notification.countDocuments({ recipient: userId, isRead: false });
}

async function markAsRead(notificationId, userId) {
    const notification = await Notification.findOne({ _id: notificationId, recipient: userId });
    if (!notification) {
        throw new ApiError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
    }
    notification.isRead = true;
    await notification.save();
    return notification;
}

async function markAllAsRead(userId) {
    await Notification.updateMany({ recipient: userId, isRead: false }, { $set: { isRead: true } });
}

// Single notification delete karne ke liye - sirf apni hi notification delete kar sakta hai user
async function deleteNotification(notificationId, userId) {
    const notification = await Notification.findOneAndDelete({ _id: notificationId, recipient: userId });
    if (!notification) {
        throw new ApiError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
    }
    return notification;
}

// Saari notifications ek saath delete karne ke liye (clear all button)
async function deleteAllNotifications(userId) {
    await Notification.deleteMany({ recipient: userId });
}

module.exports = {
    createNotification,
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications
};