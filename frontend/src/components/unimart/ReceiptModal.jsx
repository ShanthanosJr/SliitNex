import React, { useState } from 'react';
import { motion } from 'framer-motion';
import CountdownTimer from './CountdownTimer';

const ReceiptModal = ({ booking, onClose, onCancel, loading = false }) => {
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-surface border border-border rounded-xl p-8 w-96 shadow-strong"
            >
                {/* Header */}
                <div className="text-center mb-6">
                    <p className="text-text-muted text-sm">BOOKING CONFIRMED</p>
                    <h2 className="text-3xl font-serif text-primary">✓</h2>
                </div>

                {/* Booking Details */}
                <div className="space-y-4 mb-6 p-4 bg-soft-surface rounded border border-border">
                    <div className="flex justify-between items-center">
                        <span className="text-text-secondary">Booking ID</span>
                        <span className="font-mono font-bold text-text">{booking.bookingId}</span>
                    </div>
                    
                    {/* Single Item Booking */}
                    {!booking.isCartOrder && (
                        <>
                            <div className="flex justify-between items-center">
                                <span className="text-text-secondary">Item</span>
                                <span className="font-bold text-text">{booking.itemName}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-text-secondary">Quantity</span>
                                <span className="font-bold text-text">{booking.quantity}</span>
                            </div>
                        </>
                    )}
                    
                    {/* Cart Order */}
                    {booking.isCartOrder && booking.items && (
                        <div>
                            <p className="text-text-secondary text-sm mb-3">Items in Order:</p>
                            <div className="space-y-2 mb-3">
                                {booking.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-sm">
                                        <span className="text-text">{item.itemName}</span>
                                        <span className="text-text-secondary">x{item.quantity}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    <div className="border-t border-border pt-4">
                        <div className="flex justify-between items-center">
                            <span className="text-text font-bold">Total</span>
                            <span className="text-2xl font-black text-primary">Rs. {booking.totalPrice}</span>
                        </div>
                    </div>
                </div>

                {/* Countdown Timer */}
                <div className="mb-6 p-4 bg-gold/10 rounded border border-gold text-center">
                    <p className="text-text-muted text-sm mb-2">Time Remaining</p>
                    <CountdownTimer expiresAt={booking.expiresAt} />
                    <p className="text-text-muted text-xs mt-2">Booking expires in 10 minutes</p>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 border border-border bg-background text-text py-2 rounded font-bold hover:bg-hover transition"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => setShowCancelConfirm(true)}
                        disabled={loading}
                        className="flex-1 border border-red-400 bg-red-400/10 text-red-600 py-2 rounded font-bold hover:opacity-80 disabled:opacity-50 transition"
                    >
                        Cancel Booking
                    </button>
                </div>

                {/* Cancel Confirmation */}
                {showCancelConfirm && (
                    <div className="mt-4 p-4 bg-red-400/10 border border-red-400 rounded">
                        <p className="text-red-600 text-sm font-bold mb-3">Cancel this booking?</p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setShowCancelConfirm(false)}
                                className="flex-1 border border-border bg-background text-text py-2 rounded text-sm font-bold hover:bg-hover"
                            >
                                No
                            </button>
                            <button
                                onClick={() => {
                                    onCancel(booking.bookingId);
                                    setShowCancelConfirm(false);
                                }}
                                disabled={loading}
                                className="flex-1 bg-red-600 text-white py-2 rounded text-sm font-bold hover:opacity-90 disabled:opacity-50"
                            >
                                Yes, Cancel
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default ReceiptModal;
