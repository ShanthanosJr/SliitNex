const mongoose = require('mongoose');

const CommunitySchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, default: '' },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    avatar: { type: String, default: '🏛️' },
    isPublic: { type: Boolean, default: true },
    subgroups: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group' }],
    rules: [{ type: String }],
    category: { type: String, default: 'General' },
    metadata: {
        work: { type: String, default: '' },
        tags: [{ type: String }],
        externalLinks: [{ label: String, url: String }]
    }
}, { timestamps: true });

module.exports = mongoose.model('Community', CommunitySchema);
