import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { removeFromCart, updateCartItemQuantity, clearCart } from '../../redux/slices/uniMartSlice';

const CartPreview = ({ onCheckout, checkoutLoading = false }) => {
    const dispatch = useDispatch();
    const cart = useSelector((state) => state.uniMart.cart);
    const [isOpen, setIsOpen] = useState(false);

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    const handleRemoveItem = (itemId) => {
        dispatch(removeFromCart(itemId));
    };

    const handleUpdateQuantity = (itemId, newQuantity) => {
        if (newQuantity <= 0) {
            handleRemoveItem(itemId);
        } else {
            dispatch(updateCartItemQuantity({ itemId, quantity: newQuantity }));
        }
    };

    const handleCheckout = () => {
        if (cart.length > 0 && onCheckout) {
            onCheckout();
            setIsOpen(false);
        }
    };

    return (
        <div className="fixed top-25 right-6 z-40">
            {/* Cart Icon Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="relative bg-primary text-background rounded-full p-4 shadow-strong hover:shadow-xl transition-all"
            >
                <span className="text-2xl">🛒</span>
                {totalItems > 0 && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center"
                    >
                        {totalItems}
                    </motion.div>
                )}
            </motion.button>

            {/* Cart Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        className="absolute right-0 top-20 bg-surface border border-border rounded-xl shadow-strong w-96 max-h-96 overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="bg-soft-surface border-b border-border p-4 flex justify-between items-center">
                            <h3 className="font-bold text-text text-lg">Your Cart</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-text-secondary hover:text-text transition"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Cart Items */}
                        {cart.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-text-muted">Your cart is empty</p>
                                <p className="text-text-secondary text-sm mt-2">Add items to get started</p>
                            </div>
                        ) : (
                            <div className="overflow-y-auto flex-1 p-4 space-y-3">
                                {cart.map((item) => (
                                    <motion.div
                                        key={item.itemId}
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        className="border border-border rounded-lg p-3 bg-soft-surface hover:shadow-soft transition"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-semibold text-text text-sm flex-1">{item.itemName}</h4>
                                            <button
                                                onClick={() => handleRemoveItem(item.itemId)}
                                                className="text-text-secondary hover:text-red-500 transition text-xs"
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        <div className="flex justify-between items-center mb-2">
                                            <p className="text-text-secondary text-xs">
                                                {item.category === 'food' ? '🍔' : '📚'} {item.category}
                                            </p>
                                            <p className="text-primary font-bold text-sm">
                                                Rs. {(item.price * item.quantity).toFixed(2)}
                                            </p>
                                        </div>

                                        {/* Quantity Control */}
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleUpdateQuantity(item.itemId, item.quantity - 1)}
                                                className="bg-hover text-text w-6 h-6 rounded text-xs font-bold hover:opacity-80 transition"
                                            >
                                                −
                                            </button>
                                            <span className="flex-1 text-center text-text text-sm font-semibold">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => handleUpdateQuantity(item.itemId, item.quantity + 1)}
                                                className="bg-hover text-text w-6 h-6 rounded text-xs font-bold hover:opacity-80 transition"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}

                        {/* Footer */}
                        {cart.length > 0 && (
                            <div className="bg-soft-surface border-t border-border p-4 space-y-3">
                                {/* Total */}
                                <div className="flex justify-between items-center pb-3 border-b border-border">
                                    <span className="text-text font-semibold">Total:</span>
                                    <span className="text-primary text-xl font-black">
                                        Rs. {totalPrice.toFixed(2)}
                                    </span>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            dispatch(clearCart());
                                            setIsOpen(false);
                                        }}
                                        className="flex-1 py-2 px-3 bg-background border border-border text-text rounded font-semibold text-sm hover:bg-hover transition"
                                    >
                                        Clear
                                    </button>
                                    <button
                                        onClick={handleCheckout}
                                        disabled={cart.length === 0 || checkoutLoading}
                                        className="flex-1 py-2 px-3 bg-primary text-background rounded font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition"
                                    >
                                        {checkoutLoading ? 'Booking...' : `Book All (${totalItems})`}
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CartPreview;
