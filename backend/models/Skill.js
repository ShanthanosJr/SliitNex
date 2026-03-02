const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skills: [{ type: String }],
    portfolioUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Skill', SkillSchema);
