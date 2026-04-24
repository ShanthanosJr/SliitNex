import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import ItemCard from '../../../components/unimart/ItemCard';
import ReceiptModal from '../../../components/unimart/ReceiptModal';
import ReviewForm from '../../../components/unimart/ReviewForm';
import CartReviewBatch from '../../../components/unimart/CartReviewBatch';
import ComplaintForm from '../../../components/unimart/ComplaintForm';
import CartPreview from '../../../components/unimart/CartPreview';
import { setFoodItems, setBookings, addBooking, removeBooking, setError, setLoading, addToCart, clearCart } from '../../../redux/slices/uniMartSlice';
import { useUnimartAPI } from '../../../services/unimartService';
import { generateBookingPDF } from '../../../utils/pdfGenerator';

const FoodPage = () => {
    const dispatch = useDispatch();
    const api = useUnimartAPI();
    const { foodItems, bookings, cart, loading, error } = useSelector((state) => state.uniMart);
    
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [reviewingBookingId, setReviewingBookingId] = useState(null);
    const [reviewingCartBatch, setReviewingCartBatch] = useState(null); // bookingId for batch review
    const [reviewingCartItem, setReviewingCartItem] = useState(null); // { bookingId, itemIndex }
    const [reviewLoading, setReviewLoading] = useState(false);
    const [editingBookingId, setEditingBookingId] = useState(null);
    const [editingQuantity, setEditingQuantity] = useState(null);
    const [editingCartItem, setEditingCartItem] = useState(null); // { bookingId, itemIndex }
    const [editingCartItemQuantity, setEditingCartItemQuantity] = useState(null);
    const [cartCheckoutLoading, setCartCheckoutLoading] = useState(false);
    const [reviewedCartItems, setReviewedCartItems] = useState({}); // Track reviewed cart items
    const [complaintSuccess, setComplaintSuccess] = useState(null); // Track complaint success message
    const [myComplaints, setMyComplaints] = useState([]);
    const [filedComplaints, setFiledComplaints] = useState(() => {
        try {
            const saved = localStorage.getItem('filedComplaints_food');
            return saved ? JSON.parse(saved) : {};
        } catch (err) {
            console.error('Error loading filed complaints:', err);
            return {};
        }
    }); // Track filed complaints by booking ID

    // Fetch food items on mount
    useEffect(() => {
        const fetchFoodItems = async () => {
            try {
                dispatch(setLoading(true));
                const response = await api.getFoodItems();
                dispatch(setFoodItems(response.items));
            } catch (err) {
                dispatch(setError(err.message));
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchFoodItems();
    }, [dispatch, api]);

    // Load reviewed items from localStorage on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem('reviewedCartItems_food');
            if (saved) {
                setReviewedCartItems(JSON.parse(saved));
            }
        } catch (err) {
            console.error('Error loading reviewed items from localStorage:', err);
        }
    }, []);

    // Save filed complaints to localStorage whenever they change
    useEffect(() => {
        try {
            localStorage.setItem('filedComplaints_food', JSON.stringify(filedComplaints));
        } catch (err) {
            console.error('Error saving filed complaints to localStorage:', err);
        }
    }, [filedComplaints]);

    // Fetch user bookings on mount
    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await api.getBookings();
                dispatch(setBookings(response.bookings));
            } catch (err) {
                console.error('Error fetching bookings:', err);
            }
        };

        fetchBookings();
    }, [dispatch, api]);

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                const response = await api.getComplaints();
                setMyComplaints(response.complaints || []);
            } catch (err) {
                console.error('Error fetching complaints:', err);
            }
        };

        fetchComplaints();
    }, [api]);

    const handleBook = async (itemId, quantity) => {
        try {
            setBookingLoading(true);
            const response = await api.createBooking(itemId, quantity, 'food');
            dispatch(addBooking(response.booking));
            setSelectedBooking(response.booking);

            // Remove item from list and update stock
            dispatch(setFoodItems(
                foodItems.map(item =>
                    item._id === itemId
                        ? { ...item, stock: item.stock - quantity }
                        : item
                )
            ));
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setBookingLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        try {
            setBookingLoading(true);
            await api.cancelBooking(bookingId);
            dispatch(removeBooking(bookingId));
            setSelectedBooking(null);
            
            // Refresh bookings
            const response = await api.getBookings();
            dispatch(setBookings(response.bookings));
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setBookingLoading(false);
        }
    };

    const handleSubmitReview = async (reviewData) => {
        try {
            setReviewLoading(true);
            await api.submitReview(
                reviewData.bookingId,
                reviewData.itemId,
                reviewData.rating,
                reviewData.reviewText,
                reviewData.category,
                reviewData.cartItemIndex
            );
            
            // Track reviewed cart item
            if (reviewData.cartItemIndex !== undefined) {
                const key = `${reviewData.bookingId}-${reviewData.cartItemIndex}`;
                setReviewedCartItems(prev => ({ ...prev, [key]: true }));
                setReviewingCartItem(null);
            } else {
                setReviewingBookingId(null);
            }
            
            // Refresh bookings to update the reviewed status
            const response = await api.getBookings();
            dispatch(setBookings(response.bookings));
            
            // Also refresh food items to get updated ratings
            const foodResponse = await api.getFoodItems();
            dispatch(setFoodItems(foodResponse.items));
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setReviewLoading(false);
        }
    };

    const handleSubmitBatchReviews = async (reviewsArray) => {
        try {
            setReviewLoading(true);
            
            const updatedReviewed = { ...reviewedCartItems };
            
            // Submit all reviews in the batch
            for (const reviewData of reviewsArray) {
                await api.submitReview(
                    reviewData.bookingId,
                    reviewData.itemId,
                    reviewData.rating,
                    reviewData.reviewText,
                    reviewData.category,
                    reviewData.cartItemIndex
                );
                
                // Track reviewed item
                const key = `${reviewData.bookingId}-${reviewData.cartItemIndex}`;
                updatedReviewed[key] = true;
            }
            
            // Save to localStorage for persistence
            localStorage.setItem('reviewedCartItems_food', JSON.stringify(updatedReviewed));
            setReviewedCartItems(updatedReviewed);
            
            setReviewingCartBatch(null);
            
            // Refresh bookings to update the reviewed status
            const response = await api.getBookings();
            dispatch(setBookings(response.bookings));
            
            // Also refresh food items to get updated ratings
            const foodResponse = await api.getFoodItems();
            dispatch(setFoodItems(foodResponse.items));
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setReviewLoading(false);
        }
    };
    const handleUpdateQuant = async (bookingId, newQuantity, cartItemIndex = null) => {
        try {
            setBookingLoading(true);
            const response = await api.updateBooking(bookingId, newQuantity, cartItemIndex);
            
            // Update the booking in the list
            dispatch(setBookings(
                bookings.map(booking =>
                    booking.bookingId === bookingId
                        ? {
                            ...booking,
                            ...(cartItemIndex !== null 
                                ? { 
                                    items: response.booking.items,
                                    totalPrice: response.booking.totalPrice,
                                    expiresAt: response.booking.expiresAt
                                }
                                : { 
                                    quantity: response.booking.quantity,
                                    totalPrice: response.booking.totalPrice,
                                    expiresAt: response.booking.expiresAt
                                }
                            )
                        }
                        : booking
                )
            ));
            
            setEditingBookingId(null);
            setEditingQuantity(null);
            setEditingCartItem(null);
            setEditingCartItemQuantity(null);
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setBookingLoading(false);
        }
    };

    const handleAddToCart = (itemId, itemName, price, quantity, image) => {
        dispatch(addToCart({
            itemId,
            itemName,
            price,
            quantity,
            category: 'food',
            image
        }));
        dispatch(setError(null));
    };

    const handleBookCart = async () => {
        try {
            setCartCheckoutLoading(true);
            
            // Create single booking for all cart items
            const response = await api.bookCart(cart);
            
            // Add the booking to the list
            const bookingToAdd = {
                bookingId: response.booking.bookingId,
                items: response.booking.items,
                totalPrice: response.booking.totalPrice,
                expiresAt: response.booking.expiresAt,
                reviewed: response.booking.reviewed,
                type: response.booking.type,
                isCartOrder: true
            };
            
            dispatch(addBooking(bookingToAdd));
            
            // Show confirmation modal
            setSelectedBooking(bookingToAdd);
            
            // Update food items stock
            response.booking.items.forEach(item => {
                dispatch(setFoodItems(
                    foodItems.map(foodItem =>
                        foodItem._id === item.itemId.toString() || foodItem._id === item.itemId
                            ? { ...foodItem, stock: foodItem.stock - item.quantity }
                            : foodItem
                    )
                ));
            });
            
            // Clear cart after booking
            dispatch(clearCart());
            dispatch(setError(null));
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setCartCheckoutLoading(false);
        }
    };

    const handleSubmitComplaint = async (complaintData) => {
        try {
            setBookingLoading(true);
            const response = await fetch('/api/unimart/complaints', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(complaintData)
            });

            const data = await response.json();
            if (data.success) {
                dispatch(setError(null));
                setComplaintSuccess('Complaint submitted successfully!');
                // Mark this booking as having a complaint filed
                if (complaintData.bookingId) {
                    setFiledComplaints(prev => ({ ...prev, [complaintData.bookingId]: true }));
                }

                const complaintResponse = await api.getComplaints();
                setMyComplaints(complaintResponse.complaints || []);
            } else {
                dispatch(setError(data.message));
            }
        } catch (err) {
            dispatch(setError(err.message));
        } finally {
            setBookingLoading(false);
        }
    };

    const activeFoodBookings = bookings.filter((booking) => {
        if (booking.type === 'food') return true;
        if (booking.isCartOrder && Array.isArray(booking.items) && booking.items.length > 0) {
            return booking.items.every((item) => item.category === 'food');
        }
        return false;
    });

    const foodComplaints = myComplaints.filter((complaint) => complaint.category === 'food');

    return (
        <div className="min-h-screen bg-background text-text">
            {/* Cart Preview */}
            <CartPreview 
                onCheckout={handleBookCart} 
                checkoutLoading={cartCheckoutLoading}
            />

            {/* Header */}
            <div className="p-6 md:p-12 lg:p-24 border-b border-border">
                <Link 
                    to="/unimart" 
                    className="inline-flex items-center gap-2 text-primary hover:underline mb-6 font-bold"
                >
                    ← Back to Uni-Mart
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-4">
                        🍔 Canteen & Food
                    </h1>
                    <p className="text-text-secondary">Fresh food & beverages delivered to you</p>
                </motion.div>
            </div>

            {/* Content */}
            <div className="p-6 md:p-12 lg:p-24">
                {error && (
                    <div className="mb-6 p-4 bg-red-400/10 border border-red-400 text-red-600 rounded">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-12">
                        <p className="text-text-muted text-lg">Loading food items...</p>
                    </div>
                ) : foodItems.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-text-muted text-lg">No food items available</p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {foodItems.map((item) => (
                            <ItemCard
                                key={item._id}
                                item={item}
                                onBook={handleBook}
                                onAddToCart={handleAddToCart}
                                loading={bookingLoading}
                            />
                        ))}
                    </motion.div>
                )}

                {/* Active Bookings Section */}
                {activeFoodBookings.length > 0 && (
                    <div className="mt-16 pt-16 border-t border-border">
                        <h2 className="text-2xl font-bold text-text mb-6">Your Active Bookings</h2>
                        <div className="space-y-4">
                            {activeFoodBookings.map((booking) => (
                                <motion.div
                                    key={booking.bookingId}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="border border-border bg-soft-surface rounded-lg p-4 hover:shadow-soft transition"
                                >
                                    <div 
                                        className="cursor-pointer mb-3"
                                        onClick={() => setSelectedBooking(booking)}
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <p className="text-text-secondary text-xs">ID: {booking.bookingId}</p>
                                                {booking.isCartOrder ? (
                                                    <>
                                                        <h3 className="font-bold text-text">🛒 Cart Order</h3>
                                                        <p className="text-text-secondary text-xs mt-1">Items: {booking.items.length}</p>
                                                    </>
                                                ) : (
                                                    <h3 className="font-bold text-text">{booking.itemName}</h3>
                                                )}
                                            </div>
                                            <span className="text-primary font-bold">Rs. {booking.totalPrice}</span>
                                        </div>
                                        
                                        {/* Cart Order Items Display */}
                                        {booking.isCartOrder && booking.items && (
                                            <div className="mb-3 bg-background rounded p-3 space-y-2">
                                                {booking.items.map((item, idx) => (
                                                    <div key={idx} className="flex justify-between items-center text-xs">
                                                        {editingCartItem?.bookingId === booking.bookingId && editingCartItem?.itemIndex === idx ? (
                                                            <div className="w-full flex items-center gap-2">
                                                                <span className="text-text flex-1">{item.itemName}</span>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setEditingCartItemQuantity(Math.max(1, editingCartItemQuantity - 1));
                                                                    }}
                                                                    className="bg-hover text-text w-6 h-6 rounded font-bold hover:opacity-80 text-xs flex items-center justify-center"
                                                                >
                                                                    −
                                                                </button>
                                                                <input
                                                                    type="number"
                                                                    min="1"
                                                                    value={editingCartItemQuantity}
                                                                    onChange={(e) => {
                                                                        e.stopPropagation();
                                                                        setEditingCartItemQuantity(Math.max(1, parseInt(e.target.value) || 1));
                                                                    }}
                                                                    className="w-10 bg-surface border border-border rounded px-1 py-0 text-text text-center text-xs"
                                                                />
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setEditingCartItemQuantity(editingCartItemQuantity + 1);
                                                                    }}
                                                                    className="bg-hover text-text w-6 h-6 rounded font-bold hover:opacity-80 text-xs flex items-center justify-center"
                                                                >
                                                                    +
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleUpdateQuant(booking.bookingId, editingCartItemQuantity, idx);
                                                                    }}
                                                                    disabled={bookingLoading}
                                                                    className="bg-primary text-background px-2 py-0.5 rounded text-xs hover:opacity-90 disabled:opacity-50 font-semibold"
                                                                >
                                                                    ✓
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setEditingCartItem(null);
                                                                        setEditingCartItemQuantity(null);
                                                                    }}
                                                                    className="bg-text-muted/20 text-text-secondary px-2 py-0.5 rounded text-xs hover:bg-text-muted/40"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="flex-1">
                                                                    <span className="text-text cursor-pointer hover:text-primary transition" onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setEditingCartItem({ bookingId: booking.bookingId, itemIndex: idx });
                                                                        setEditingCartItemQuantity(item.quantity);
                                                                    }}>{item.itemName}</span>
                                                                    <span className="text-xs text-primary ml-2">(click to edit)</span>
                                                                    <span className="text-text-secondary ml-2">x{item.quantity}</span>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        
                                        {/* Quantity Section - Only for single item orders */}
                                        {!booking.isCartOrder && (
                                        <>
                                        {editingBookingId === booking.bookingId ? (
                                            <div className="bg-background rounded p-3 mb-2 border border-primary">
                                                <label className="block text-text-secondary text-xs mb-2">Update Quantity</label>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEditingQuantity(Math.max(1, editingQuantity - 1));
                                                        }}
                                                        className="bg-hover text-text w-8 h-8 rounded font-bold hover:opacity-80 text-sm"
                                                    >
                                                        −
                                                    </button>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={editingQuantity}
                                                        onChange={(e) => {
                                                            e.stopPropagation();
                                                            setEditingQuantity(Math.max(1, parseInt(e.target.value) || 1));
                                                        }}
                                                        className="flex-1 bg-surface border border-border rounded px-2 py-1 text-text text-center text-sm"
                                                    />
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEditingQuantity(editingQuantity + 1);
                                                        }}
                                                        className="bg-hover text-text w-8 h-8 rounded font-bold hover:opacity-80 text-sm"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <div className="flex gap-2 text-xs">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEditingBookingId(null);
                                                            setEditingQuantity(null);
                                                        }}
                                                        className="flex-1 bg-background border border-text-muted text-text-secondary rounded px-2 py-1 hover:bg-hover transition"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleUpdateQuant(booking.bookingId, editingQuantity);
                                                        }}
                                                        disabled={bookingLoading}
                                                        className="flex-1 bg-primary text-background rounded px-2 py-1 hover:opacity-90 disabled:opacity-50 transition font-semibold"
                                                    >
                                                        Save
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-text-secondary text-sm mb-2 cursor-pointer hover:text-primary transition" onClick={(e) => {
                                                e.stopPropagation();
                                                setEditingBookingId(booking.bookingId);
                                                setEditingQuantity(booking.quantity);
                                            }}>
                                                Qty: {booking.quantity} <span className="text-xs text-primary">(click to edit)</span>
                                            </p>
                                        )}
                                        </>
                                        )}
                                        
                                        <div className="text-sm font-bold text-gold">
                                            ⏱️ {Math.ceil((new Date(booking.expiresAt) - new Date()) / 1000 / 60)} mins left
                                        </div>
                                    </div>
                                    <div className="flex gap-2 pt-3 border-t border-border mb-3">
                                        <button
                                            onClick={() => setSelectedBooking(booking)}
                                            className="flex-1 py-2 px-3 bg-primary text-background rounded font-semibold text-sm hover:opacity-90 transition"
                                        >
                                            View Details
                                        </button>
                                        <button
                                            onClick={() => generateBookingPDF(booking, 'food')}
                                            className="flex-1 py-2 px-3 border border-primary text-primary rounded font-semibold text-sm hover:bg-primary/10 transition"
                                        >
                                            📥 Download PDF
                                        </button>
                                    </div>

                                    {/* Review Section - Single Items */}
                                    {!booking.isCartOrder && !booking.reviewed && (
                                        <>
                                            {reviewingBookingId === booking.bookingId ? (
                                                <ReviewForm
                                                    booking={booking}
                                                    itemName={booking.itemName}
                                                    itemId={booking.itemId}
                                                    onSubmit={handleSubmitReview}
                                                    loading={reviewLoading}
                                                    onClose={() => setReviewingBookingId(null)}
                                                />
                                            ) : (
                                                <button
                                                    onClick={() => setReviewingBookingId(booking.bookingId)}
                                                    className="w-full py-2 px-3 bg-gold/10 text-gold rounded font-semibold text-sm hover:bg-gold/20 transition mt-3 border border-gold"
                                                >
                                                    ⭐ Add Review
                                                </button>
                                            )}
                                        </>
                                    )}

                                    {/* Review Section - Cart Items */}
                                    {booking.isCartOrder && booking.items && (
                                        <div className="mt-3 border-t border-border pt-3">
                                            {reviewingCartBatch === booking.bookingId ? (
                                                <CartReviewBatch
                                                    booking={booking}
                                                    items={booking.items}
                                                    onSubmit={handleSubmitBatchReviews}
                                                    loading={reviewLoading}
                                                    onClose={() => setReviewingCartBatch(null)}
                                                />
                                            ) : (() => {
                                                // Count how many items in this cart booking have been reviewed
                                                const reviewedCount = booking.items.filter((_, idx) => {
                                                    const key = `${booking.bookingId}-${idx}`;
                                                    return reviewedCartItems[key];
                                                }).length;
                                                const allReviewed = reviewedCount === booking.items.length;

                                                return allReviewed ? (
                                                    <div className="p-3 bg-green-400/10 border border-green-400 text-green-600 rounded text-sm text-center font-semibold">
                                                        ✓ All items reviewed ({reviewedCount}/{booking.items.length})
                                                    </div>
                                                ) : (
                                                    <>
                                                        <p className="text-xs font-semibold text-text-secondary mb-2">Reviews for items: {reviewedCount}/{booking.items.length}</p>
                                                        <button
                                                            onClick={() => setReviewingCartBatch(booking.bookingId)}
                                                            className="w-full py-2 px-3 bg-primary/10 text-primary rounded font-semibold text-sm hover:bg-primary/20 transition border border-primary mb-3"
                                                        >
                                                            ⭐ Review All Items (Batch)
                                                        </button>
                                                        <div className="space-y-1">
                                                            {booking.items.map((item, idx) => {
                                                                const reviewKey = `${booking.bookingId}-${idx}`;
                                                                const isReviewed = reviewedCartItems[reviewKey];
                                                                return (
                                                                    <div key={idx} className="p-2 bg-background rounded text-xs">
                                                                        {isReviewed ? (
                                                                            <div className="flex items-center justify-between">
                                                                                <span className="text-text">{item.itemName}</span>
                                                                                <span className="text-green-600">✓ Reviewed</span>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="flex items-center justify-between">
                                                                                <span className="text-text">{item.itemName}</span>
                                                                                <span className="text-text-secondary">Not reviewed</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    )}

                                    {/* Reviewed Badge - Single Items */}
                                    {!booking.isCartOrder && booking.reviewed && (
                                        <div className="mt-3 p-2 bg-green-400/10 border border-green-400 text-green-600 rounded text-sm text-center">
                                            ✓ Review submitted
                                        </div>
                                    )}

                                    {/* Complaint Section */}
                                    <div className="mt-4 pt-4 border-t border-border">
                                        <ComplaintForm 
                                            bookingId={booking.bookingId}
                                            category="food"
                                            itemOptions={booking.isCartOrder
                                                ? (booking.items || [])
                                                    .map((item) => ({
                                                        id: item.itemId?.toString?.() || item.itemId,
                                                        name: item.itemName || 'Booked item'
                                                    }))
                                                    .filter((item) => item.id)
                                                : (booking.itemId
                                                    ? [{
                                                        id: booking.itemId?.toString?.() || booking.itemId,
                                                        name: booking.itemName || 'Booked item'
                                                    }]
                                                    : [])}
                                            onSubmit={handleSubmitComplaint}
                                            loading={bookingLoading}
                                            submitted={filedComplaints[booking.bookingId] || false}
                                        />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}

                {foodComplaints.length > 0 && (
                    <div className="mt-16 pt-16 border-t border-border">
                        <h2 className="text-2xl font-bold text-text mb-6">Complaint Updates</h2>
                        <div className="space-y-4">
                            {foodComplaints.map((complaint) => (
                                <div key={complaint._id} className="border border-border bg-soft-surface rounded-lg p-4 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="font-semibold text-text">{complaint.title}</p>
                                            <p className="text-xs text-text-secondary mt-1">
                                                Product: {complaint.itemId?.name || 'Product not linked'}
                                            </p>
                                        </div>
                                        <span className="px-2 py-1 rounded text-xs font-bold bg-primary/10 text-primary">
                                            {complaint.status.replace('_', ' ').toUpperCase()}
                                        </span>
                                    </div>

                                    <p className="text-sm text-text-secondary">{complaint.description}</p>

                                    {complaint.staffReply?.message && (
                                        <div className="border border-border rounded p-3 bg-background">
                                            <p className="text-xs uppercase tracking-widest text-text-secondary">Staff Reply</p>
                                            <p className="text-sm text-text mt-1">{complaint.staffReply.message}</p>
                                            <p className="text-xs text-text-muted mt-2">
                                                By {complaint.staffReply.repliedByName || 'Staff'}
                                            </p>
                                        </div>
                                    )}

                                    {complaint.resolution && (
                                        <div className="border border-green-500 rounded p-3 bg-green-500/10">
                                            <p className="text-xs uppercase tracking-widest text-green-700">Resolution</p>
                                            <p className="text-sm text-text mt-1">{complaint.resolution}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Receipt Modal */}
            {selectedBooking && (
                <ReceiptModal
                    booking={selectedBooking}
                    onClose={() => setSelectedBooking(null)}
                    onCancel={handleCancelBooking}
                    loading={bookingLoading}
                />
            )}

            {/* Complaint Success Modal */}
            {complaintSuccess && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-surface border border-border rounded-xl p-8 w-96 shadow-strong"
                    >
                        <div className="text-center">
                            <p className="text-2xl mb-4">✓</p>
                            <h2 className="text-xl font-bold text-text mb-2">Success</h2>
                            <p className="text-text-secondary mb-6">{complaintSuccess}</p>
                            <button
                                onClick={() => setComplaintSuccess(null)}
                                className="w-full py-2 px-4 bg-primary text-background rounded font-semibold hover:opacity-90 transition"
                            >
                                Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default FoodPage;
