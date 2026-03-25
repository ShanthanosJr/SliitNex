/**
 * UniMart Service Unit Tests
 * Tests for frontend API service layer
 */

// Mock fetch API
global.fetch = jest.fn();

const {
    unimartAPI
} = require('../frontend/src/services/unimartService');

// ═══════════════════════════════════════════════════════════════
// TEST SETUP
// ═══════════════════════════════════════════════════════════════

beforeEach(() => {
    fetch.mockClear();
});

afterEach(() => {
    jest.clearAllMocks();
});

// ═══════════════════════════════════════════════════════════════
// UNIT TESTS - FOOD ITEMS
// ═══════════════════════════════════════════════════════════════

describe('Unimart Service - Food Items', () => {

    test('Should fetch food items successfully', async () => {
        const mockFoodItems = {
            success: true,
            items: [
                { _id: '1', name: 'Biryani', price: 250, category: 'food' },
                { _id: '2', name: 'Pizza', price: 300, category: 'food' }
            ]
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockFoodItems
        });

        const result = await unimartAPI.getFoodItems();

        expect(fetch).toHaveBeenCalledWith('/api/unimart/food');
        expect(result.success).toBe(true);
        expect(result.items).toHaveLength(2);
        expect(result.items[0].name).toBe('Biryani');
    });

    test('Should throw error when food items fetch fails', async () => {
        const mockError = {
            success: false,
            message: 'Server error'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockError
        });

        await expect(unimartAPI.getFoodItems())
            .rejects
            .toThrow('Server error');
    });

    test('Should handle network error when fetching food items', async () => {
        fetch.mockRejectedValueOnce(new Error('Network error'));

        await expect(unimartAPI.getFoodItems())
            .rejects
            .toThrow('Network error');
    });

    test('Should return empty items array', async () => {
        const mockResponse = {
            success: true,
            items: []
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.getFoodItems();

        expect(result.items).toHaveLength(0);
    });
});

// ═══════════════════════════════════════════════════════════════
// UNIT TESTS - STATIONERY ITEMS
// ═══════════════════════════════════════════════════════════════

describe('Unimart Service - Stationery Items', () => {

    test('Should fetch stationery items successfully', async () => {
        const mockStationeryItems = {
            success: true,
            items: [
                { _id: '1', name: 'Notebook', price: 50, category: 'stationery' },
                { _id: '2', name: 'Pen Set', price: 30, category: 'stationery' }
            ]
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockStationeryItems
        });

        const result = await unimartAPI.getStationeryItems();

        expect(fetch).toHaveBeenCalledWith('/api/unimart/stationery');
        expect(result.success).toBe(true);
        expect(result.items).toHaveLength(2);
        expect(result.items[0].name).toBe('Notebook');
    });

    test('Should throw error when stationery items fetch fails', async () => {
        const mockError = {
            success: false,
            message: 'Not found'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockError
        });

        await expect(unimartAPI.getStationeryItems())
            .rejects
            .toThrow('Not found');
    });
});

// ═══════════════════════════════════════════════════════════════
// UNIT TESTS - BOOKINGS
// ═══════════════════════════════════════════════════════════════

describe('Unimart Service - Bookings', () => {
    const mockToken = 'test_token_abc123';

    test('Should create booking successfully', async () => {
        const mockResponse = {
            success: true,
            message: 'Booking created successfully',
            booking: {
                bookingId: 'B1234567890ABCD',
                itemName: 'Biryani',
                quantity: 2,
                totalPrice: 500,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.createBooking('item123', 2, 'food', mockToken);

        expect(fetch).toHaveBeenCalledWith('/api/unimart/book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${mockToken}`
            },
            body: JSON.stringify({ itemId: 'item123', quantity: 2, type: 'food' })
        });
        expect(result.success).toBe(true);
        expect(result.booking.bookingId).toBeDefined();
    });

    test('Should throw error on insufficient stock', async () => {
        const mockError = {
            success: false,
            message: 'Insufficient stock. Available: 5'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockError
        });

        await expect(unimartAPI.createBooking('item123', 100, 'food', mockToken))
            .rejects
            .toThrow('Insufficient stock');
    });

    test('Should get bookings for authenticated user', async () => {
        const mockResponse = {
            success: true,
            bookings: [
                {
                    bookingId: 'B1234567890ABCD',
                    itemName: 'Biryani',
                    quantity: 2,
                    totalPrice: 500,
                    expiresAt: new Date(),
                    timeRemaining: 300
                }
            ]
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.getBookings(mockToken);

        expect(fetch).toHaveBeenCalledWith('/api/unimart/bookings', {
            headers: {
                'Authorization': `Bearer ${mockToken}`
            }
        });
        expect(result.success).toBe(true);
        expect(result.bookings).toHaveLength(1);
    });

    test('Should cancel booking successfully', async () => {
        const mockResponse = {
            success: true,
            message: 'Booking cancelled and stock restored'
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.cancelBooking('B1234567890ABCD', mockToken);

        expect(fetch).toHaveBeenCalledWith('/api/unimart/bookings/B1234567890ABCD', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${mockToken}`
            }
        });
        expect(result.success).toBe(true);
    });

    test('Should throw error when trying to cancel non-existent booking', async () => {
        const mockError = {
            success: false,
            message: 'Booking not found'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockError
        });

        await expect(unimartAPI.cancelBooking('invalid_id', mockToken))
            .rejects
            .toThrow('Booking not found');
    });
});

// ═══════════════════════════════════════════════════════════════
// UNIT TESTS - PRINT REQUESTS
// ═══════════════════════════════════════════════════════════════

describe('Unimart Service - Print Requests', () => {
    const mockToken = 'test_token_abc123';

    test('Should upload print file successfully', async () => {
        const mockFile = new File(['test'], 'test.pdf', { type: 'application/pdf' });
        const mockResponse = {
            success: true,
            message: 'File uploaded successfully',
            fileUrl: '/uploads/1234567890-test.pdf',
            fileName: 'test.pdf'
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.uploadPrintFile(mockFile, mockToken);

        expect(fetch).toHaveBeenCalled();
        expect(result.success).toBe(true);
        expect(result.fileUrl).toBeDefined();
    });

    test('Should calculate print cost for B&W', async () => {
        const mockResponse = {
            success: true,
            total: 50,
            breakdown: {
                pages: 10,
                copies: 1,
                pricePerPage: 5,
                type: 'bw'
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.calculatePrintCost(10, 'bw', 1);

        expect(fetch).toHaveBeenCalledWith('/api/unimart/print/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ pages: 10, type: 'bw', copies: 1 })
        });
        expect(result.success).toBe(true);
        expect(result.total).toBe(50);
    });

    test('Should calculate print cost for Color', async () => {
        const mockResponse = {
            success: true,
            total: 200,
            breakdown: {
                pages: 10,
                copies: 2,
                pricePerPage: 20,
                type: 'color'
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.calculatePrintCost(10, 'color', 2);

        expect(result.success).toBe(true);
        expect(result.total).toBe(200);
    });

    test('Should confirm print request successfully', async () => {
        const mockResponse = {
            success: true,
            message: 'Print request submitted successfully',
            printRequest: {
                printId: 'P1234567890DEF',
                fileName: 'document.pdf',
                copies: 2,
                type: 'bw',
                total: 20,
                status: 'pending'
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.confirmPrintRequest(
            '/uploads/document.pdf',
            2,
            'bw',
            5,
            'document.pdf',
            20,
            mockToken
        );

        expect(fetch).toHaveBeenCalledWith('/api/unimart/print/confirm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${mockToken}`
            },
            body: JSON.stringify({
                fileUrl: '/uploads/document.pdf',
                copies: 2,
                type: 'bw',
                pages: 5,
                fileName: 'document.pdf',
                total: 20
            })
        });
        expect(result.success).toBe(true);
        expect(result.printRequest.printId).toBeDefined();
    });

    test('Should get print requests for authenticated user', async () => {
        const mockResponse = {
            success: true,
            printRequests: [
                {
                    printId: 'P1234567890DEF',
                    fileName: 'document.pdf',
                    copies: 2,
                    printType: 'bw',
                    total: 20,
                    status: 'pending'
                }
            ]
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.getPrintRequests(mockToken);

        expect(fetch).toHaveBeenCalledWith('/api/unimart/print', {
            headers: {
                'Authorization': `Bearer ${mockToken}`
            }
        });
        expect(result.success).toBe(true);
        expect(result.printRequests).toHaveLength(1);
    });

    test('Should cancel print request successfully', async () => {
        const mockResponse = {
            success: true,
            message: 'Print request cancelled successfully'
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse
        });

        const result = await unimartAPI.cancelPrintRequest('P1234567890DEF', mockToken);

        expect(fetch).toHaveBeenCalledWith('/api/unimart/print/P1234567890DEF', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${mockToken}`
            }
        });
        expect(result.success).toBe(true);
    });
});

// ═══════════════════════════════════════════════════════════════
// ERROR HANDLING & EDGE CASES
// ═══════════════════════════════════════════════════════════════

describe('Unimart Service - Error Handling', () => {
    const mockToken = 'test_token_abc123';

    test('Should handle missing success flag in response', async () => {
        const mockResponse = {
            message: 'Unknown error'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockResponse
        });

        await expect(unimartAPI.getFoodItems())
            .rejects
            .toThrow('Unknown error');
    });

    test('Should handle API timeout', async () => {
        const timeoutError = new Error('The operation timed out');
        timeoutError.name = 'TimeoutError';

        fetch.mockRejectedValueOnce(timeoutError);

        await expect(unimartAPI.getFoodItems())
            .rejects
            .toThrow('The operation timed out');
    });

    test('Should require token for booking creation', async () => {
        const mockError = {
            success: false,
            message: 'Not authorized, no token'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockError
        });

        await expect(unimartAPI.createBooking('item123', 2, 'food', null))
            .rejects
            .toThrow('Not authorized');
    });

    test('Should require token for print operations', async () => {
        const mockError = {
            success: false,
            message: 'Not authorized, no token'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockError
        });

        await expect(unimartAPI.getPrintRequests(null))
            .rejects
            .toThrow('Not authorized');
    });

    test('Should handle malformed JSON response', async () => {
        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => { throw new SyntaxError('Unexpected token'); }
        });

        await expect(unimartAPI.getFoodItems())
            .rejects
            .toThrow();
    });

    test('Should handle 500 server error', async () => {
        const mockError = {
            success: false,
            message: 'Internal server error'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            status: 500,
            json: async () => mockError
        });

        await expect(unimartAPI.getFoodItems())
            .rejects
            .toThrow('Internal server error');
    });

    test('Should validate print calculate parameters', async () => {
        const mockError = {
            success: false,
            message: 'Missing required fields'
        };

        fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockError
        });

        await expect(unimartAPI.calculatePrintCost(null, 'bw', 1))
            .rejects
            .toThrow('Missing required fields');
    });
});

// ═══════════════════════════════════════════════════════════════
// INTEGRATION TESTS - SERVICE FLOWS
// ═══════════════════════════════════════════════════════════════

describe('Unimart Service - Integration Flows', () => {
    const mockToken = 'test_token_abc123';

    test('Complete booking flow: fetch items -> create booking -> get bookings ', async () => {
        // Step 1: Fetch items
        const mockFoodItems = {
            success: true,
            items: [
                { _id: '1', name: 'Biryani', price: 250, category: 'food', stock: 10 }
            ]
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockFoodItems
        });

        const itemsResult = await unimartAPI.getFoodItems();
        expect(itemsResult.success).toBe(true);
        expect(itemsResult.items[0]._id).toBe('1');

        // Step 2: Create booking
        const mockBookingResponse = {
            success: true,
            booking: {
                bookingId: 'B1234567890ABCD',
                itemName: 'Biryani',
                quantity: 2,
                totalPrice: 500,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockBookingResponse
        });

        const bookingResult = await unimartAPI.createBooking('1', 2, 'food', mockToken);
        expect(bookingResult.success).toBe(true);
        expect(bookingResult.booking.quantity).toBe(2);

        // Step 3: Get bookings
        const mockBookingsResponse = {
            success: true,
            bookings: [mockBookingResponse.booking]
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockBookingsResponse
        });

        const bookingsResult = await unimartAPI.getBookings(mockToken);
        expect(bookingsResult.success).toBe(true);
        expect(bookingsResult.bookings).toHaveLength(1);
    });

    test('Complete print workflow: calculate -> confirm -> retrieve', async () => {
        // Step 1: Calculate cost
        const mockCalcResponse = {
            success: true,
            total: 100,
            breakdown: { pages: 10, copies: 2, pricePerPage: 20, type: 'color' }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockCalcResponse
        });

        const calcResult = await unimartAPI.calculatePrintCost(10, 'color', 2);
        expect(calcResult.total).toBe(100);

        // Step 2: Confirm print request
        const mockConfirmResponse = {
            success: true,
            printRequest: {
                printId: 'P1234567890DEF',
                fileName: 'document.pdf',
                copies: 2,
                type: 'color',
                total: 100,
                status: 'pending'
            }
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockConfirmResponse
        });

        const confirmResult = await unimartAPI.confirmPrintRequest(
            '/uploads/doc.pdf',
            2,
            'color',
            10,
            'document.pdf',
            100,
            mockToken
        );
        expect(confirmResult.success).toBe(true);

        // Step 3: Retrieve print requests
        const mockGetResponse = {
            success: true,
            printRequests: [mockConfirmResponse.printRequest]
        };

        fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockGetResponse
        });

        const getResult = await unimartAPI.getPrintRequests(mockToken);
        expect(getResult.printRequests).toHaveLength(1);
        expect(getResult.printRequests[0].printId).toBe('P1234567890DEF');
    });
});
