const mongoose = require('mongoose');

const ReputationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    pointChange: {
        type: Number,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    module: {
        type: String,
        enum: ['Uni-Mart', 'Marketplace', 'Project Synergy', 'Soul-Sync'],
        required: true
    }
}, { timestamps: true });

// Middleware to update User reputation score when a Reputation log is added
ReputationSchema.post('save', async function (doc, next) {
    try {
        const User = mongoose.model('User');
        await User.findByIdAndUpdate(doc.user, {
            $inc: { reputationScore: doc.pointChange }
        });
        next();
    } catch (err) {
        next(err);
    }
});

module.exports = mongoose.model('Reputation', ReputationSchema);
