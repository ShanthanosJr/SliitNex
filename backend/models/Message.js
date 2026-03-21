const mongoose = require('mongoose');
const { encryptMessage, decryptMessage } = require('../utils/crypto');

const MessageSchema = new mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false }
}, { timestamps: true });

// Middleware to encrypt before save
MessageSchema.pre('save', function () {
    if (this.isModified('content') && this.content) {
        this.content = encryptMessage(this.content);
    }
});

// Middleware to decrypt when fetched
MessageSchema.post(['find', 'findOne'], function (docs) {
    if (Array.isArray(docs)) {
        docs.forEach(doc => {
            if (doc && doc.content) {
                doc.content = decryptMessage(doc.content);
            }
        });
    } else if (docs && docs.content) {
        docs.content = decryptMessage(docs.content);
    }
});

module.exports = mongoose.model('Message', MessageSchema);
