const mongoose = require('mongoose');
const { encryptMessage, decryptMessage } = require('../utils/crypto');

const MessageSchema = new mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: function() { return this.type === 'text'; } },
    type: { type: String, enum: ['text', 'image', 'document', 'audio'], default: 'text' },
    mediaUrl: { type: String }, // For images, documents, audio files
    fileName: { type: String }, // For documents and audio
    fileSize: { type: Number }, // For documents and audio
    duration: { type: Number }, // For audio messages (in seconds)
    isRead: { type: Boolean, default: false },
    music: {
        title: String,
        artist: String,
        url: String,
        addedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    },
    reactions: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        emoji: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
    }],
    storyReply: {
        storyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Story' },
        mediaUrl: String,
        mediaType: { type: String, enum: ['image', 'video'] },
        caption: String
    }
}, { timestamps: true });

// Middleware to encrypt before save
MessageSchema.pre('save', function () {
    if (this.isModified('content') && this.content && this.type === 'text') {
        this.content = encryptMessage(this.content);
    }
});

// Middleware to decrypt when fetched
MessageSchema.post(['find', 'findOne'], function (docs) {
    if (Array.isArray(docs)) {
        docs.forEach(doc => {
            if (doc && doc.content && doc.type === 'text') {
                doc.content = decryptMessage(doc.content);
            }
        });
    } else if (docs && docs.content && docs.type === 'text') {
        docs.content = decryptMessage(docs.content);
    }
});

MessageSchema.index({ conversationId: 1, createdAt: -1 });
MessageSchema.index({ sender: 1 });

module.exports = mongoose.model('Message', MessageSchema);
