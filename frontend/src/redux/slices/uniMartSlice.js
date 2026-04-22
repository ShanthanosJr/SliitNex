import { createSlice } from '@reduxjs/toolkit';

const uniMartSlice = createSlice({
    name: 'uniMart',
    initialState: {
        foodItems: [],
        stationeryItems: [],
        bookings: [],
        printRequests: [],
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
    setError
} = uniMartSlice.actions;

export default uniMartSlice.reducer;
