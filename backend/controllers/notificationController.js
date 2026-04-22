const Notification = require('../models/Notification');
const { getUserFromRequest } = require('../config/testUser');

// Create notification
const createNotification = async (req, res) => {
    try {
        const { userId, title, message, module, type, relatedProject, relatedBounty, senderName } = req.body;
        const user = getUserFromRequest(req);

        const notification = await Notification.create({
            user: userId || user.id,
            title,
            message,
            module: module || 'Project Synergy',
            type: type || 'general',
            relatedProject,
            relatedBounty,
            senderName
        });

        res.status(201).json({ success: true, data: notification });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Get notifications for user
const getNotifications = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const userId = req.query.userId || user.id;

        let query = { user: userId };

        // Filter by module
        if (req.query.module) {
            query.module = req.query.module;
        }

        // Filter by read status
        if (req.query.read !== undefined) {
            query.read = req.query.read === 'true';
        }

        const notifications = await Notification.find(query)
            .populate('relatedProject', 'title')
            .populate('relatedBounty', 'title')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: notifications.length, data: notifications });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get unread count
const getUnreadCount = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const userId = req.query.userId || user.id;

        let query = { user: userId, read: false };

        // Filter by module
        if (req.query.module) {
            query.module = req.query.module;
        }

        const count = await Notification.countDocuments(query);

        res.status(200).json({ success: true, count });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { read: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        res.status(200).json({ success: true, data: notification });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const userId = req.body.userId || user.id;

        let query = { user: userId, read: false };

        // Filter by module
        if (req.body.module) {
            query.module = req.body.module;
        }

        await Notification.updateMany(query, { read: true });

        res.status(200).json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete notification
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(req.params.id);

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        res.status(200).json({ success: true, message: 'Notification deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete all notifications for user
const deleteAllNotifications = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const userId = req.body.userId || user.id;

        let query = { user: userId };

        // Filter by module
        if (req.body.module) {
            query.module = req.body.module;
        }

        await Notification.deleteMany(query);

        res.status(200).json({ success: true, message: 'All notifications deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications
};
