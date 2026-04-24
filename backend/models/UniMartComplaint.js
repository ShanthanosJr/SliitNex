const mongoose = require('mongoose');

const UniMartComplaintSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bookingId: {
        type: String,
        required: false
    },
    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Inventory',
        required: false
    },
    category: {
        type: String,
        enum: ['food', 'stationery', 'general'],
        required: true
    },
    complaintType: {
        type: String,
        enum: ['quality_issue', 'damaged_item', 'wrong_item', 'missing_item', 'expired_product', 'service_issue', 'other'],
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        required: true,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ['pending', 'under_investigation', 'resolved', 'rejected'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
    },
    attachments: [{
        fileName: String,
        fileUrl: String,
        uploadedAt: { type: Date, default: Date.now }
    }],
    internalNotes: [{
        staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: String,
        createdAt: { type: Date, default: Date.now }
    }],
    staffReply: {
        message: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ''
        },
        repliedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        repliedByName: {
            type: String,
            trim: true,
            default: ''
        },
        repliedAt: {
            type: Date,
            default: null
        },
        updatedAt: {
            type: Date,
            default: null
        }
    },
    resolution: {
        type: String,
        maxlength: 500,
        default: null
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    resolvedAt: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Indexes for efficient querying
UniMartComplaintSchema.index({ userId: 1, createdAt: -1 });
UniMartComplaintSchema.index({ status: 1 });
UniMartComplaintSchema.index({ priority: 1 });
UniMartComplaintSchema.index({ category: 1 });
UniMartComplaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('UniMartComplaint', UniMartComplaintSchema);
