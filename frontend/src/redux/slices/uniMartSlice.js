import { createSlice } from '@reduxjs/toolkit';

const uniMartSlice = createSlice({
    name: 'uniMart',
    initialState: {
        foodItems: [],
        stationeryItems: [],
        bookings: [],
        printRequests: [],
        cart: [], // Array of { itemId, itemName, price, quantity, category, image }
        complaints: [], // User's complaints
        allComplaints: [], // For admin/staff (all complaints)
        loading: false,
        error: null,
        selectedCategory: 'food' // food or stationery
    },
    reducers: {
        // Food items
        setFoodItems: (state, action) => {
            state.foodItems = action.payload;
        },
        // Stationery items
        setStationeryItems: (state, action) => {
            state.stationeryItems = action.payload;
        },
        // Bookings
        setBookings: (state, action) => {
            state.bookings = action.payload;
        },
        addBooking: (state, action) => {
            state.bookings.push(action.payload);
        },
        removeBooking: (state, action) => {
            state.bookings = state.bookings.filter(b => b.bookingId !== action.payload);
        },
        updateBookingTimer: (state, action) => {
            const booking = state.bookings.find(b => b.bookingId === action.payload.bookingId);
            if (booking) {
                booking.timeRemaining = action.payload.timeRemaining;
            }
        },
        // Print requests
        setPrintRequests: (state, action) => {
            state.printRequests = action.payload;
        },
        addPrintRequest: (state, action) => {
            state.printRequests.push(action.payload);
        },
        // Category
        setSelectedCategory: (state, action) => {
            state.selectedCategory = action.payload;
        },
        // Loading and error
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        // Cart operations
        addToCart: (state, action) => {
            const existingItem = state.cart.find(item => item.itemId === action.payload.itemId);
            if (existingItem) {
                existingItem.quantity += action.payload.quantity;
            } else {
                state.cart.push(action.payload);
            }
        },
        removeFromCart: (state, action) => {
            state.cart = state.cart.filter(item => item.itemId !== action.payload);
        },
        updateCartItemQuantity: (state, action) => {
            const cartItem = state.cart.find(item => item.itemId === action.payload.itemId);
            if (cartItem) {
                cartItem.quantity = action.payload.quantity;
            }
        },
        clearCart: (state) => {
            state.cart = [];
        },
        // Complaint operations
        setComplaints: (state, action) => {
            state.complaints = action.payload;
        },
        addComplaint: (state, action) => {
            state.complaints.push(action.payload);
        },
        removeComplaint: (state, action) => {
            state.complaints = state.complaints.filter(c => c._id !== action.payload);
        },
        setAllComplaints: (state, action) => {
            state.allComplaints = action.payload;
        },
        updateComplaint: (state, action) => {
            const index = state.allComplaints.findIndex(c => c._id === action.payload._id);
            if (index !== -1) {
                state.allComplaints[index] = action.payload;
            }
        }
    }
});

export const {
    setFoodItems,
    setStationeryItems,
    setBookings,
    addBooking,
    removeBooking,
    updateBookingTimer,
    setPrintRequests,
    addPrintRequest,
    setSelectedCategory,
    setLoading,
    setError,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    setComplaints,
    addComplaint,
    removeComplaint,
    setAllComplaints,
    updateComplaint
} = uniMartSlice.actions;

export default uniMartSlice.reducer;
