const mongoose = require('mongoose');

const BountySchema = new mongoose.Schema({
    poster: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    requiredSkills: [{ type: String }],
    rewardPoints: { type: Number, default: 0 },
    status: { type: String, enum: ['open', 'in-progress', 'completed'], default: 'open' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Bounty', BountySchema);
