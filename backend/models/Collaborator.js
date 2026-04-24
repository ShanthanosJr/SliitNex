const mongoose = require('mongoose');

const CollaboratorSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    skills: [{ type: String }],
    bio: { type: String, default: '' },
    portfolioUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    availability: {
        type: String,
        enum: ['available', 'busy', 'open-to-offers'],
        default: 'available'
    },
    hourlyRate: { type: Number, default: 0 },
    completedProjects: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 }
}, { timestamps: true });

module.exports = mongoose.model('Collaborator', CollaboratorSchema);
