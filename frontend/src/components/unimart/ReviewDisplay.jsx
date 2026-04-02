import React from 'react';
import { motion } from 'framer-motion';

const ReviewDisplay = ({ reviews = [] }) => {
    if (!reviews || reviews.length === 0) {
        return (
            <div className="text-center py-8 text-text-muted">
                <p className="text-sm">No reviews yet. Be the first to review!</p>
            </div>
        );
    }

    const renderStars = (rating) => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className="text-lg">
                        {star <= rating ? '⭐' : '☆'}
                    </span>
                ))}
            </div>
        );
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="space-y-3">
            {reviews.map((review, index) => (
                <motion.div
                    key={review.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-border/50 bg-background rounded-lg p-4"
                >
                    {/* Header */}
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                            {renderStars(review.rating)}
                            <span className="text-sm text-primary font-semibold">
                                {review.rating}
                            </span>
                        </div>
                        <span className="text-text-muted text-xs">
                            {formatDate(review.createdAt)}
                        </span>
                    </div>

                    {/* User and Review */}
                    <p className="text-sm font-semibold text-text mb-1">
                        {review.userName || 'Anonymous'}
                    </p>
                    {review.reviewText && (
                        <p className="text-sm text-text-secondary leading-relaxed">
                            {review.reviewText}
                        </p>
                    )}
                </motion.div>
            ))}
        </div>
    );
};

export default ReviewDisplay;
