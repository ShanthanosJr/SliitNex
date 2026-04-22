const Notification = require('../models/Notification');

/**
 * Creates a notification in the database and tries to emit via socket.io
 * @param {string} userId - ID of the user receiving the notification
 * @param {string} title - Title of the notification
 * @param {string} message - Content of the notification
 * @param {string} module - Module origin (General, Soul-Sync, etc.)
 * @param {Object} io - Socket.io instance (optional)
 * @returns {Promise<Object>} The created notification
 */
const createNotification = async (userId, title, message, module = 'General', io = null, targetUrl = null) => {
    try {
        const notification = await Notification.create({
            user: userId,
            title,
            message,
            module,
            targetUrl
        });

        if (io) {
            io.to(userId.toString()).emit('new_notification', notification);
        }

        return notification;
    } catch (error) {
        console.error('[NotificationUtil] Error creating notification:', error);
        return null;
    }
};

module.exports = { createNotification };
