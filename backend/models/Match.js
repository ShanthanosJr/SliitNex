const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
    user1: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    user2: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sharedInterests: [{ type: String }],
    status: { type: String, enum: ['pending', 'matched', 'rejected'], default: 'pending' },
    isIncognito: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Match', MatchSchema);
