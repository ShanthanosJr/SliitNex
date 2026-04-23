import { useSelector } from 'react-redux';
import { useMemo } from 'react';

const API_BASE = '/api/unimart';

export const unimartAPI = {
    // ─── Food Items ───
    async getFoodItems() {
        const res = await fetch(`${API_BASE}/food`);
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch food items');
        }
        return data;
    },

    // ─── Stationery Items ───
    async getStationeryItems() {
        const res = await fetch(`${API_BASE}/stationery`);
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch stationery items');
        }
        return data;
    },

    // ─── Bookings ───
    async createBooking(itemId, quantity, type, token) {
        const res = await fetch(`${API_BASE}/book`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ itemId, quantity, type })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to create booking');
        }
        return data;
    },

    async bookCart(cartItems, token) {
        const res = await fetch(`${API_BASE}/book-cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ cartItems })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to book cart');
        }
        return data;
    },

    async getBookings(token) {
        const res = await fetch(`${API_BASE}/bookings`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch bookings');
        }
        return data;
    },

    async cancelBooking(bookingId, token) {
        const res = await fetch(`${API_BASE}/bookings/${bookingId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to cancel booking');
        }
        return data;
    },

    async updateBooking(bookingId, newQuantity, cartItemIndex, token) {
        const res = await fetch(`${API_BASE}/bookings/${bookingId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
                newQuantity,
                ...(cartItemIndex !== null && { itemIndex: cartItemIndex })
            })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to update booking');
        }
        return data;
    },

    // ─── Print Requests ───
    async uploadPrintFile(file, token) {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch(`${API_BASE}/print/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to upload file');
        }
        return data;
    },

    async calculatePrintCost(pages, type, copies) {
        const res = await fetch(`${API_BASE}/print/calculate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ pages, type, copies })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to calculate cost');
        }
        return data;
    },

    async confirmPrintRequest(fileUrl, copies, type, pages, fileName, total, token) {
        const res = await fetch(`${API_BASE}/print/confirm`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ fileUrl, copies, type, pages, fileName, total })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to confirm print request');
        }
        return data;
    },

    async getPrintRequests(token) {
        const res = await fetch(`${API_BASE}/print`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch print requests');
        }
        return data;
    },

    async cancelPrintRequest(printId, token) {
        const res = await fetch(`${API_BASE}/print/${printId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to cancel print request');
        }
        return data;
    },

    async updatePrintRequest(printId, copies, type, pages, total, token) {
        const res = await fetch(`${API_BASE}/print/${printId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ copies, type, pages, total })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to update print request');
        }
        return data;
    },

    // ─── Reviews ───
    async submitReview(bookingId, itemId, rating, reviewText, category, cartItemIndex, token) {
        const payload = { 
            bookingId, 
            itemId, 
            rating, 
            reviewText, 
            category,
            ...(cartItemIndex !== undefined && { cartItemIndex })
        };
        console.log('Submitting review with payload:', payload);
        
        const res = await fetch(`${API_BASE}/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        
        if (!res.ok || !data.success) {
            console.error('Review submission failed:', {
                status: res.status,
                statusText: res.statusText,
                errorMessage: data.message,
                response: data,
                payload
            });
            throw new Error(data.message || 'Failed to submit review');
        }
        return data;
    },

    async getItemReviews(itemId) {
        const res = await fetch(`${API_BASE}/items/${itemId}/reviews`);
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch reviews');
        }
        return data;
    },

    async getItemSummary(itemId) {
        const res = await fetch(`${API_BASE}/items/${itemId}/summary`);
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch item summary');
        }
        return data;
    }
};

// ─── Hook for API calls with token ───
export const useUnimartAPI = () => {
    const { token } = useSelector((state) => state.auth);

    return useMemo(() => ({
        // Food Items
        getFoodItems: () => unimartAPI.getFoodItems(),
        getStationeryItems: () => unimartAPI.getStationeryItems(),

        // Bookings
        createBooking: (itemId, quantity, type) =>
            unimartAPI.createBooking(itemId, quantity, type, token),
        bookCart: (cartItems) =>
            unimartAPI.bookCart(cartItems, token),
        getBookings: () => unimartAPI.getBookings(token),
        cancelBooking: (bookingId) => unimartAPI.cancelBooking(bookingId, token),
        updateBooking: (bookingId, newQuantity, cartItemIndex) => unimartAPI.updateBooking(bookingId, newQuantity, cartItemIndex, token),

        // Print
        uploadPrintFile: (file) => unimartAPI.uploadPrintFile(file, token),
        calculatePrintCost: (pages, type, copies) =>
            unimartAPI.calculatePrintCost(pages, type, copies),
        confirmPrintRequest: (fileUrl, copies, type, pages, fileName, total) =>
            unimartAPI.confirmPrintRequest(fileUrl, copies, type, pages, fileName, total, token),
        getPrintRequests: () => unimartAPI.getPrintRequests(token),
        cancelPrintRequest: (printId) => unimartAPI.cancelPrintRequest(printId, token),
        updatePrintRequest: (printId, copies, type, pages, total) => unimartAPI.updatePrintRequest(printId, copies, type, pages, total, token),

        // Reviews
        submitReview: (bookingId, itemId, rating, reviewText, category, cartItemIndex) =>
            unimartAPI.submitReview(bookingId, itemId, rating, reviewText, category, cartItemIndex, token),
        getItemReviews: (itemId) => unimartAPI.getItemReviews(itemId),
        getItemSummary: (itemId) => unimartAPI.getItemSummary(itemId)
    }), [token]);
};
