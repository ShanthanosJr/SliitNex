const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema({
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    name: { type: String, default: '' }, // For groups and communities
    type: { type: String, enum: ['dm', 'group', 'community'], default: 'dm' },
    groupIcon: { type: String, default: '' },
    description: { type: String, default: '' },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // For groups
    lastMessage: { type: String, default: '' },
    lastUpdated: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    pinnedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    favoritedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    hiddenFor: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Conversation', ConversationSchema);
