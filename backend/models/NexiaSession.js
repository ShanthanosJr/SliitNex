const mongoose = require('mongoose');

const NexiaSessionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'New Chat' },
    isPinned: { type: Boolean, default: false },
    lastMessage: { type: String, default: '' },
    messages: [{
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        isFallback: { type: Boolean, default: false },
        isError: { type: Boolean, default: false }
    }],
    status: { type: String, enum: ['active', 'archived'], default: 'active' }
}, { timestamps: true });

// Ensure user only sees their own sessions
NexiaSessionSchema.index({ userId: 1, isPinned: -1, updatedAt: -1 });

module.exports = mongoose.model('NexiaSession', NexiaSessionSchema);
