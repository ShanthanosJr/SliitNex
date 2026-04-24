const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Project title is required'],
        minlength: [3, 'Project title must be at least 3 characters long']
    },
    description: {
        type: String,
        required: [true, 'Project description cannot be empty']
    },
    requiredSkills: {
        type: [String],
        required: [true, 'At least one skill is required']
    },
    teamSize: {
        type: Number,
        required: [true, 'Team size is required'],
        min: [1, 'Team size must be at least 1']
    },
    deadline: {
        type: Date
    },
    status: {
        type: String,
        enum: ['open', 'in-progress', 'completed', 'cancelled'],
        default: 'open'
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    creatorName: {
        type: String
    },
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
