const mongoose = require('mongoose');

const BountyApplicationSchema = new mongoose.Schema({
    bounty: { type: mongoose.Schema.Types.ObjectId, ref: 'Bounty', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, default: '' },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    }
}, { timestamps: true });

// Prevent duplicate applications
BountyApplicationSchema.index({ bounty: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('BountyApplication', BountyApplicationSchema);
