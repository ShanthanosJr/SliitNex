import React, { useState } from 'react';
import { motion } from 'framer-motion';
import StockBadge from './StockBadge';

const ItemCard = ({ item, onBook, loading = false }) => {
    const [quantity, setQuantity] = useState(1);
    const [showModal, setShowModal] = useState(false);

    const handleBook = () => {
        onBook(item._id, quantity);
        setShowModal(false);
        setQuantity(1);
    };

    const maxQuantity = item.stock;

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="border border-border bg-surface rounded-xl overflow-hidden hover:shadow-strong transition-shadow"
            >
                {/* Image */}
                <div className="h-40 bg-soft-surface overflow-hidden">
                    {item.image ? (
                        <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-muted font-bold">
                            📦
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-4">
                    <h3 className="font-bold text-text mb-2">{item.name}</h3>
                    {item.description && (
                        <p className="text-text-secondary text-sm mb-3">{item.description}</p>
                    )}

                    {/* Stock Badge */}
                    <div className="mb-4">
                        <StockBadge stock={item.stock} />
                    </div>

                    {/* Price */}
                    <div className="mb-4">
                        <p className="text-primary font-black text-xl">₹{item.price}</p>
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
                            <p className="text-2xl font-black text-primary">₹{item.price * quantity}</p>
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
                                onClick={handleBook}
                                disabled={loading}
                                className="flex-1 bg-primary text-background py-2 rounded font-bold hover:opacity-90 disabled:opacity-50 transition"
                            >
                                {loading ? 'Booking...' : 'Confirm'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </>
    );
};

export default ItemCard;
