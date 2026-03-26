const mongoose = require('mongoose');

const CollaboratorSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    title: {
        type: String,
        default: 'Developer'
    },
    skills: [{
        type: String
    }],
    bio: {
        type: String,
        default: ''
    },
    availability: {
        type: String,
        enum: ['Available', 'Limited', 'Busy'],
        default: 'Available'
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    projectsCompleted: {
        type: Number,
        default: 0
    },
    contactEmail: {
        type: String
    },
    contactPhone: {
        type: String
    },
    avatar: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Collaborator', CollaboratorSchema);
