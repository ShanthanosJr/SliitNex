const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema({
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    ownerKey: { type: String, default: 'demo-rk' },
    sellerName: { type: String, default: 'Ravishan K.' },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
        type: String,
        enum: ['Books', 'Electronics', 'Stationery', 'Clothing', 'Bags', 'Gaming', 'Other'],
        default: 'Other'
    },
    condition: { type: String, enum: ['Brand New', 'Good', 'Fair'], default: 'Good' },
    price: { type: Number, required: true, min: 0 },
    negotiable: { type: Boolean, default: false },
    images: [{ type: String }],
    status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
    views: { type: Number, default: 0 },
    trustScoreRequired: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Listing', ListingSchema);
