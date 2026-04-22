const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    module: {
        type: String,
        enum: ['General', 'Uni-Mart', 'Marketplace', 'Project Synergy', 'Soul-Sync'],
        default: 'General'
    },
    read: {
        type: Boolean,
        default: false
    },
    targetUrl: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
