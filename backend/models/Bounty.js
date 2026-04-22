const mongoose = require('mongoose');

const BountySchema = new mongoose.Schema({
    poster: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    posterName: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    requiredSkills: [{ type: String }],
    budget: { type: String },
    deadline: { type: Date },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
    rewardPoints: { type: Number, default: 0 },
    status: { type: String, enum: ['open', 'in-progress', 'completed'], default: 'open' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    applicants: { type: Number, default: 0 },
    // Contact details for bounty
    contactInfo: {
        email: { type: String },
        phone: { type: String },
        whatsapp: { type: String },
        preferredContact: { type: String, enum: ['email', 'phone', 'whatsapp'], default: 'email' }
    }
}, { timestamps: true });

module.exports = mongoose.model('Bounty', BountySchema);
