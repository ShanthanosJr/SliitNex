const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
        type: String,
        enum: ['open', 'in-progress', 'completed', 'cancelled'],
        default: 'open'
    },
    requiredRoles: [{ type: String }],
    maxMembers: { type: Number, default: 5 },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    tags: [{ type: String }],
    deadline: { type: Date },
    githubUrl: { type: String, default: '' },
    isOpen: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('SynergyProject', ProjectSchema);
