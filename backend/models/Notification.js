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
    type: {
        type: String,
        enum: ['project_application', 'application_accepted', 'application_rejected', 'task_assigned', 'project_update', 'bounty_interest', 'general', 'info'],
        default: 'general'
    },
    relatedProject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
    },
    relatedApplication: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application'
    },
    relatedBounty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bounty'
    },
    senderName: {
        type: String
    },
    read: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
