const mongoose = require('mongoose');

const CommunitySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'General' },
    rules: [{ type: String }],
    icon: { type: String, default: '' },
    banner: { type: String, default: '' },
    memberCount: { type: Number, default: 0 },
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation' },
    isPublic: { type: Boolean, default: true },
    tags: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Community', CommunitySchema);
