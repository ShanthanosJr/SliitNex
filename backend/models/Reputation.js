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

// Middleware to update User trustScore and reputationScore when a Reputation log is added.
// trustScore is the primary badge-driving field — grows unbounded based on all activity.
// Positive points  → add to both trustScore and reputationScore (simple $inc, no pipeline).
// Negative points  → deduct from reputationScore only, floored at 0.
ReputationSchema.post('save', async function (doc, next) {
    try {
        const User = mongoose.model('User');

        if (doc.pointChange > 0) {
            // Simple increment — no aggregation pipeline needed, widely compatible.
            await User.updateOne(
                { _id: doc.user },
                { $inc: { trustScore: doc.pointChange, reputationScore: doc.pointChange } }
            );
        } else {
            // Negative change: floor reputationScore at 0.
            // Fetch current score, compute new value, then set.
            const user = await User.findById(doc.user).select('reputationScore');
            if (user) {
                const newScore = Math.max(0, (user.reputationScore || 0) + doc.pointChange);
                await User.updateOne({ _id: doc.user }, { $set: { reputationScore: newScore } });
            }
        }

        next();
    } catch (err) {
        console.error('[ReputationMiddleware] Error updating scores:', err);
        next(err);
    }
});

module.exports = mongoose.model('Reputation', ReputationSchema);
