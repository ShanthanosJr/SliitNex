const mongoose = require('mongoose');

const ContractSchema = new mongoose.Schema({
    type: { 
        type: String, 
        enum: ['project', 'bounty'], 
        required: true 
    },
    project: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'SynergyProject',
        required: function() { return this.type === 'project'; }
    },
    bounty: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Bounty',
        required: function() { return this.type === 'bounty'; }
    },
    owner: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    helper: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    title: { type: String, required: true },
    description: { type: String },
    status: { 
        type: String, 
        enum: ['active', 'completed', 'cancelled'], 
        default: 'active' 
    },
    agreedAt: { type: Date, default: Date.now },
    completedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Contract', ContractSchema);
