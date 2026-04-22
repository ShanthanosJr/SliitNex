import React, { useState } from 'react';
import { motion } from 'framer-motion';
import StockBadge from './StockBadge';
import RatingBadge from './RatingBadge';

const ItemCard = ({ item, onBook, onAddToCart, loading = false }) => {
    const [quantity, setQuantity] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    const handleBook = () => {
        onBook(item._id, quantity);
        setShowModal(false);
        setQuantity(1);
    };

    const handleAddToCart = () => {
        onAddToCart(item._id, item.name, item.price, quantity, item.image);
        setShowModal(false);
        setQuantity(1);
    };

    const maxQuantity = item.stock;

    // Generate a color based on product name (deterministic)
    const getPlaceholderColor = () => {
        const colors = [
            'bg-gradient-to-br from-orange-400 to-orange-600',
            'bg-gradient-to-br from-blue-400 to-blue-600',
            'bg-gradient-to-br from-green-400 to-green-600',
            'bg-gradient-to-br from-purple-400 to-purple-600',
            'bg-gradient-to-br from-pink-400 to-pink-600',
            'bg-gradient-to-br from-indigo-400 to-indigo-600',
            'bg-gradient-to-br from-red-400 to-red-600',
            'bg-gradient-to-br from-teal-400 to-teal-600'
        ];
        
        // Use item name to consistently select same color
        const hash = item.name.charCodeAt(0) + item.name.charCodeAt(item.name.length - 1);
        return colors[hash % colors.length];
    };

    const handleImageLoad = () => {
        setImageLoaded(true);
    };

    const handleImageError = () => {
        setImageLoaded(false);
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="border border-border bg-surface rounded-xl overflow-hidden hover:shadow-strong transition-shadow"
            >
                {/* Image Container */}
                <div className={`h-40 overflow-hidden relative flex items-center justify-center ${getPlaceholderColor()}`}>
                    {/* Product Name Placeholder (Fast Initial Load) */}
                    <div 
                        className="absolute inset-0 w-full h-full flex items-center justify-center font-bold text-center p-4 transition-opacity duration-300"
                        style={{ 
                            opacity: imageLoaded ? 0 : 1,
                            pointerEvents: imageLoaded ? 'none' : 'auto'
                        }}
                    >
                        <span className="text-white text-xl font-semibold drop-shadow-lg">{item.name}</span>
                    </div>

                    {/* Actual Product Image (if image URL is valid) */}
                    {item.image && item.image.startsWith('http') ? (
                        <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-full h-full object-cover transition-opacity duration-300"
                            style={{ 
                                opacity: imageLoaded ? 1 : 0
                            }}
                            onLoad={handleImageLoad}
                            onError={handleImageError}
                        />
                    ) : null}
                </div>

                {/* Content */}
                <div className="p-4">
                    <h3 className="font-bold text-text mb-2">{item.name}</h3>
                    {item.description && (
                        <p className="text-text-secondary text-sm mb-3">{item.description}</p>
                    )}

                    {/* Rating Badge */}
                    <div className="mb-4">
                        <RatingBadge 
                            averageRating={item.averageRating || 0} 
                            reviewCount={item.reviewCount || 0}
                            showText={true}
                        />
                    </div>

                    {/* Stock Badge */}
                    <div className="mb-4">
                        <StockBadge stock={item.stock} />
                    </div>

                    {/* Price */}
                    <div className="mb-4">
                        <p className="text-primary font-black text-xl">Rs. {item.price}</p>
                    </div>

                    {/* Book Button */}
                    <button
                        onClick={() => setShowModal(true)}
                        disabled={item.stock === 0 || loading}
                        className="w-full bg-primary text-background py-2 rounded font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                    >
                        {item.stock === 0 ? 'Out of Stock' : 'Book (10min)'}
                    </button>
                </div>
            </motion.div>

            {/* Booking Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-surface border border-border rounded-xl p-6 w-96 shadow-strong"
                    >
                        <h2 className="text-xl font-bold text-text mb-4">{item.name}</h2>

                        {/* Quantity Selector */}
                        <div className="mb-6">
                            <label className="block text-text-secondary mb-2">Quantity</label>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="bg-hover text-text w-10 h-10 rounded font-bold hover:opacity-80"
                                >
                                    −
                                </button>
                                <input
                                    type="number"
                                    min="1"
                                    max={maxQuantity}
                                    value={quantity}
                                    onChange={(e) => setQuantity(Math.min(maxQuantity, Math.max(1, parseInt(e.target.value) || 1)))}
                                    className="flex-1 bg-background border border-border rounded px-3 py-2 text-text text-center"
                                />
                                <button
                                    onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                                    className="bg-hover text-text w-10 h-10 rounded font-bold hover:opacity-80"
                                >
                                    +
                                </button>
                            </div>
                            <p className="text-text-muted text-sm mt-2">Available: {maxQuantity}</p>
                        </div>

                        {/* Total Price */}
                        <div className="mb-6 p-4 bg-soft-surface rounded border border-border">
                            <p className="text-text-secondary mb-1">Total Price</p>
                            <p className="text-2xl font-black text-primary">Rs. {item.price * quantity}</p>
                        </div>

                    {/* Actions */}
                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 border border-border bg-background text-text py-2 rounded font-bold hover:bg-hover transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddToCart}
                                disabled={loading}
                                className="flex-1 border border-primary bg-primary/10 text-primary py-2 rounded font-bold hover:bg-primary/20 disabled:opacity-50 transition"
                            >
                                {loading ? '...' : '🛒 Add to Cart'}
                            </button>
                            <button
                                onClick={handleBook}
                                disabled={loading}
                                className="flex-1 bg-primary text-background py-2 rounded font-bold hover:opacity-90 disabled:opacity-50 transition"
                            >
                                {loading ? 'Booking...' : 'Book Now'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </>
    );
};

export default ItemCard;
