const mongoose = require('mongoose');

const StorySchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    media: {
        url: { type: String, required: true },
        type: { type: String, enum: ['image', 'video'], required: true }
    },
    caption: {
        type: String,
        maxlength: 200
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 } // TTL index: documents expire when Date.now() >= expiresAt
    }
}, { timestamps: true });

// Ensure we have an index on author for quick lookup of connection stories
StorySchema.index({ author: 1 });

module.exports = mongoose.model('Story', StorySchema);
