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

    async getStaffPrintRequests(token, status) {
        const query = new URLSearchParams();
        if (status && status !== 'all') query.set('status', status);

        const res = await fetch(`${API_BASE}/print/staff/all${query.toString() ? `?${query.toString()}` : ''}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch staff print requests');
        }
        return data;
    },

    async updateStaffPrintRequestStatus(printId, status, token) {
        const res = await fetch(`${API_BASE}/print/staff/${printId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to update print request status');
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
    },

    async getStaffReviews(filters, token) {
        const query = new URLSearchParams();
        if (filters.category && filters.category !== 'all') query.set('category', filters.category);
        if (filters.rating && filters.rating !== 'all') query.set('rating', filters.rating);
        if (filters.reply && filters.reply !== 'all') query.set('reply', filters.reply);

        const res = await fetch(`${API_BASE}/reviews/staff/all${query.toString() ? `?${query.toString()}` : ''}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch staff reviews');
        }
        return data;
    },

    async replyToReview(reviewId, message, token) {
        const res = await fetch(`${API_BASE}/reviews/staff/${reviewId}/reply`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to save review reply');
        }
        return data;
    },

    async getComplaints(token) {
        const res = await fetch(`${API_BASE}/complaints`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch complaints');
        }
        return data;
    },

    // ─── Staff Dashboard: Inventory & Complaints ───
    async getStaffInventory(token, filters = {}) {
        const query = new URLSearchParams();
        if (filters.category && filters.category !== 'all') query.set('category', filters.category);
        if (filters.availability && filters.availability !== 'all') query.set('availability', filters.availability);

        const res = await fetch(`${API_BASE}/staff/inventory${query.toString() ? `?${query.toString()}` : ''}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch staff inventory');
        }
        return data;
    },

    async createStaffInventoryItem(payload, token) {
        const res = await fetch(`${API_BASE}/staff/inventory`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to create inventory item');
        }
        return data;
    },

    async updateStaffInventoryItem(itemId, payload, token) {
        const res = await fetch(`${API_BASE}/staff/inventory/${itemId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to update inventory item');
        }
        return data;
    },

    async updateStaffInventoryAvailability(itemId, isAvailable, token) {
        const res = await fetch(`${API_BASE}/staff/inventory/${itemId}/availability`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ isAvailable })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to update availability');
        }
        return data;
    },

    async updateStaffInventoryStock(itemId, stock, token) {
        const res = await fetch(`${API_BASE}/staff/inventory/${itemId}/stock`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ stock })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to update stock');
        }
        return data;
    },

    async deleteStaffInventoryItem(itemId, token) {
        const res = await fetch(`${API_BASE}/staff/inventory/${itemId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to delete item');
        }
        return data;
    },

    async getStaffComplaints(filters, token) {
        const query = new URLSearchParams();
        if (filters.status && filters.status !== 'all') query.set('status', filters.status);
        if (filters.priority && filters.priority !== 'all') query.set('priority', filters.priority);
        if (filters.category && filters.category !== 'all') query.set('category', filters.category);

        const res = await fetch(`${API_BASE}/complaints/staff/all?${query.toString()}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to fetch complaints');
        }
        return data;
    },

    async addComplaintNote(complaintId, note, token) {
        const res = await fetch(`${API_BASE}/complaints/staff/${complaintId}/note`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ note })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to add note');
        }
        return data;
    },

    async replyToComplaint(complaintId, message, token) {
        const res = await fetch(`${API_BASE}/complaints/staff/${complaintId}/reply`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to save complaint reply');
        }
        return data;
    },

    async updateComplaintStatus(complaintId, status, priority, token) {
        const res = await fetch(`${API_BASE}/complaints/staff/${complaintId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status, priority })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to update complaint');
        }
        return data;
    },

    async resolveComplaint(complaintId, resolution, token) {
        const res = await fetch(`${API_BASE}/complaints/staff/${complaintId}/resolve`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ resolution, status: 'resolved' })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to resolve complaint');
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
        getStaffPrintRequests: (status) => unimartAPI.getStaffPrintRequests(token, status),
        updateStaffPrintRequestStatus: (printId, status) => unimartAPI.updateStaffPrintRequestStatus(printId, status, token),

        // Reviews
        submitReview: (bookingId, itemId, rating, reviewText, category, cartItemIndex) =>
            unimartAPI.submitReview(bookingId, itemId, rating, reviewText, category, cartItemIndex, token),
        getItemReviews: (itemId) => unimartAPI.getItemReviews(itemId),
        getItemSummary: (itemId) => unimartAPI.getItemSummary(itemId),
        getStaffReviews: (filters) => unimartAPI.getStaffReviews(filters, token),
        replyToReview: (reviewId, message) => unimartAPI.replyToReview(reviewId, message, token),
        getComplaints: () => unimartAPI.getComplaints(token),

        // Staff Dashboard
        getStaffInventory: (filters) => unimartAPI.getStaffInventory(token, filters),
        createStaffInventoryItem: (payload) => unimartAPI.createStaffInventoryItem(payload, token),
        updateStaffInventoryItem: (itemId, payload) => unimartAPI.updateStaffInventoryItem(itemId, payload, token),
        updateStaffInventoryAvailability: (itemId, isAvailable) => unimartAPI.updateStaffInventoryAvailability(itemId, isAvailable, token),
        updateStaffInventoryStock: (itemId, stock) => unimartAPI.updateStaffInventoryStock(itemId, stock, token),
        deleteStaffInventoryItem: (itemId) => unimartAPI.deleteStaffInventoryItem(itemId, token),
        getStaffComplaints: (filters) => unimartAPI.getStaffComplaints(filters, token),
        addComplaintNote: (complaintId, note) => unimartAPI.addComplaintNote(complaintId, note, token),
        replyToComplaint: (complaintId, message) => unimartAPI.replyToComplaint(complaintId, message, token),
        updateComplaintStatus: (complaintId, status, priority) => unimartAPI.updateComplaintStatus(complaintId, status, priority, token),
        resolveComplaint: (complaintId, resolution) => unimartAPI.resolveComplaint(complaintId, resolution, token)
    }), [token]);
};
