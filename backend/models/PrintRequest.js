const mongoose = require('mongoose');

const PrintRequestSchema = new mongoose.Schema({
    printId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    copies: { type: Number, required: true, min: 1 },
    printType: { type: String, enum: ['bw', 'color'], required: true }, // black & white or color
    pages: { type: Number, required: true, min: 1 },
    total: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'ready', 'completed', 'cancelled'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('PrintRequest', PrintRequestSchema);
