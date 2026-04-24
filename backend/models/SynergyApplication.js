const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'SynergyProject', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, required: true },
    message: { type: String, default: '' },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    }
}, { timestamps: true });

// Prevent duplicate applications
ApplicationSchema.index({ project: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('SynergyApplication', ApplicationSchema);
