const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    reviewerKey: { type: String, required: true },
    reviewerName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 300 },
    createdAt: { type: Date, default: Date.now }
}, { _id: false });

const purchaseRequestSchema = new mongoose.Schema({
    buyerKey: { type: String, required: true },
    buyerName: { type: String, required: true },
    scheduledAt: { type: Date, required: true },
    place: { type: String, default: '', trim: true, maxlength: 120 },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    note: { type: String, default: '', trim: true, maxlength: 300 },
    respondedAt: { type: Date }
}, { timestamps: true });

const ListingSchema = new mongoose.Schema({
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    ownerKey: { type: String, default: 'demo-rk' },
    sellerName: { type: String, default: 'Ravishan K.' },
    sellerTrustScore: { type: Number, default: 90, min: 0, max: 100 },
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
    reservedByKey: { type: String, default: '' },
    reservedByName: { type: String, default: '' },
    soldToKey: { type: String, default: '' },
    soldToName: { type: String, default: '' },
    soldAt: { type: Date },
    purchaseRequests: { type: [purchaseRequestSchema], default: [] },
    views: { type: Number, default: 0 },
    trustScoreRequired: { type: Number, default: 0 },
    reviews: { type: [reviewSchema], default: [] },
    reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Listing', ListingSchema);
