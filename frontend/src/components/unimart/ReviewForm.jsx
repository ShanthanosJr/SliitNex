import React, { useState } from 'react';
import { motion } from 'framer-motion';

const ReviewForm = ({ booking, itemName, itemId, cartItemIndex, onSubmit, loading = false, onClose }) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewText, setReviewText] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) {
            alert('Please select a rating');
            return;
        }

        try {
            const reviewData = {
                bookingId: booking.bookingId,
                itemId: itemId || booking.itemId,
                rating,
                reviewText,
                category: booking.type
            };
            
            // Add cartItemIndex if reviewing a cart item
            if (cartItemIndex !== undefined) {
                reviewData.cartItemIndex = cartItemIndex;
            }
            
            await onSubmit(reviewData);
            setSubmitted(true);
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (error) {
            console.error('Error submitting review:', error);
        }
    };

    const renderStars = (count) => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="text-3xl transition-transform hover:scale-110 focus:outline-none"
                    >
                        {star <= (hoverRating || rating) ? '⭐' : '☆'}
                    </button>
                ))}
            </div>
        );
    };

    if (submitted) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            >
                <div className="bg-surface border border-border rounded-xl p-8 w-96 shadow-strong text-center">
                    <p className="text-4xl mb-4">✓</p>
                    <h2 className="text-2xl font-bold text-text mb-2">Thank you!</h2>
                    <p className="text-text-secondary">Your review has been submitted successfully.</p>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-primary/20 bg-soft-surface rounded-lg p-6 mb-4"
        >
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-text">Rate your experience</h3>
                <button
                    onClick={onClose}
                    className="text-text-muted hover:text-text transition"
                >
                    ✕
                </button>
            </div>

            <p className="text-text-secondary text-sm mb-4">
                How would you rate <strong>{itemName}</strong>?
            </p>

            {/* Star Rating */}
            <div className="mb-6">
                {renderStars(5)}
                {rating > 0 && (
                    <p className="text-sm text-primary mt-2 font-semibold">
                        {rating} {rating === 1 ? 'star' : 'stars'}
                    </p>
                )}
            </div>

            {/* Review Text Area */}
            <div className="mb-6">
                <label className="block text-text-secondary text-sm mb-2">
                    Share your thoughts (optional)
                </label>
                <textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="What did you think? Was the quality good? Any suggestions?"
                    maxLength={300}
                    className="w-full bg-background border border-border rounded px-3 py-2 text-text text-sm resize-none focus:outline-none focus:border-primary"
                    rows="4"
                />
                <p className="text-text-muted text-xs mt-1">
                    {reviewText.length}/300 characters
                </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
                <button
                    onClick={onClose}
                    className="flex-1 border border-border bg-background text-text py-2 rounded font-bold hover:bg-hover transition"
                    disabled={loading}
                >
                    Cancel
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={rating === 0 || loading}
                    className="flex-1 bg-primary text-background py-2 rounded font-bold hover:opacity-90 disabled:opacity-50 transition"
                >
                    {loading ? 'Submitting...' : 'Submit Review'}
                </button>
            </div>
        </motion.div>
    );
};

export default ReviewForm;
