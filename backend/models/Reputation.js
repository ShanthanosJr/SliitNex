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

// Middleware to update User reputation and trust score when a Reputation log is added
ReputationSchema.post('save', async function (doc, next) {
    try {
        const User = mongoose.model('User');
        
        const update = {
            $inc: { reputationScore: doc.pointChange }
        };

        // If it's a positive reputation gain, also boost Trust Score
        if (doc.pointChange > 0) {
            // Trust build: +1 for small gains, more for larger ones. 
            // Capped by the findByIdAndUpdate's target field validation if any, 
            // but we'll use Math.min in the logic.
            const trustBoost = Math.max(1, Math.floor(doc.pointChange / 10));
            
            // We need to fetch and then update to handle the 100 cap properly if we want precision,
            // or we can use $inc and then a $min filter in Mongoose.
            // For simplicity and to avoid multiple DB calls, we'll increment and then user must have a max 100 validation.
            // Wait, we can use the $min operator in MongoDB to cap it during the update!
            // Actually, MongoDB doesn't have a cap for $inc easily. 
            // We'll just update it and it will naturally cap at 100 if we add a pre-save check on User or just handle it here.
            
            await User.findByIdAndUpdate(doc.user, {
                $inc: { 
                    reputationScore: doc.pointChange,
                    trustScore: trustBoost
                }
            }, { new: true });
            
            // Post-update cap enforcement
            await User.updateOne(
                { _id: doc.user, trustScore: { $gt: 100 } },
                { $set: { trustScore: 100 } }
            );
        } else {
            // Only update reputation for negative points
            await User.findByIdAndUpdate(doc.user, update);
        }
        
        next();
    } catch (err) {
        next(err);
    }
});

module.exports = mongoose.model('Reputation', ReputationSchema);
