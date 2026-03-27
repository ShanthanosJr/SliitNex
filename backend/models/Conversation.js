const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema({
    type: { type: String, enum: ['private', 'group', 'community'], default: 'private' },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    communityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Community' },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
    lastMessage: { type: String, default: '' },
    lastUpdated: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    pinnedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    favoriteBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    deletedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Conversation', ConversationSchema);
