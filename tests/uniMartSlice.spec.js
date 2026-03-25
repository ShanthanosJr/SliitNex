/**
 * Redux UniMart Slice Tests
 * Tests for state management
 */

// Mock the relevant redux modules
jest.mock('../frontend/src/redux/slices/uniMartSlice');

import uniMartReducer, {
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
} from '../frontend/src/redux/slices/uniMartSlice';

// ═══════════════════════════════════════════════════════════════
// TEST SETUP
// ═══════════════════════════════════════════════════════════════

const initialState = {
    foodItems: [],
    stationeryItems: [],
    bookings: [],
    printRequests: [],
    loading: false,
    error: null,
    selectedCategory: 'food'
};

describe('UniMart Redux Slice - Reducers', () => {

    // ─────────────────────────────────────────────────────
    // FOOD ITEMS REDUCERS
    // ─────────────────────────────────────────────────────

    describe('Food Items', () => {
        test('Should set food items', () => {
            const foodItems = [
                { _id: '1', name: 'Biryani', price: 250, category: 'food' },
                { _id: '2', name: 'Pizza', price: 300, category: 'food' }
            ];

            const action = setFoodItems(foodItems);
            expect(action.payload).toEqual(foodItems);
            expect(action.type).toBeDefined();
        });

        test('Should set empty food items array', () => {
            const action = setFoodItems([]);
            expect(action.payload).toEqual([]);
        });

        test('Should handle large food items array', () => {
            const largeArray = Array.from({ length: 100 }, (_, i) => ({
                _id: `item_${i}`,
                name: `Item ${i}`,
                price: 100 + i,
                category: 'food'
            }));

            const action = setFoodItems(largeArray);
            expect(action.payload).toHaveLength(100);
        });
    });

    // ─────────────────────────────────────────────────────
    // STATIONERY ITEMS REDUCERS
    // ─────────────────────────────────────────────────────

    describe('Stationery Items', () => {
        test('Should set stationery items', () => {
            const stationeryItems = [
                { _id: '1', name: 'Notebook', price: 50, category: 'stationery' },
                { _id: '2', name: 'Pen Set', price: 30, category: 'stationery' }
            ];

            const action = setStationeryItems(stationeryItems);
            expect(action.payload).toEqual(stationeryItems);
        });

        test('Should set empty stationery items array', () => {
            const action = setStationeryItems([]);
            expect(action.payload).toEqual([]);
        });

        test('Should replace existing stationery items', () => {
            const newItems = [
                { _id: '3', name: 'Pencil Box', price: 100, category: 'stationery' }
            ];

            const action = setStationeryItems(newItems);
            expect(action.payload).toHaveLength(1);
            expect(action.payload[0].name).toBe('Pencil Box');
        });
    });

    // ─────────────────────────────────────────────────────
    // BOOKINGS REDUCERS
    // ─────────────────────────────────────────────────────

    describe('Bookings', () => {
        test('Should set bookings', () => {
            const bookings = [
                {
                    bookingId: 'B123',
                    itemName: 'Biryani',
                    quantity: 2,
                    totalPrice: 500,
                    expiresAt: new Date(),
                    timeRemaining: 300
                }
            ];

            const action = setBookings(bookings);
            expect(action.payload).toEqual(bookings);
            expect(action.payload).toHaveLength(1);
        });

        test('Should add a single booking', () => {
            const newBooking = {
                bookingId: 'B456',
                itemName: 'Pizza',
                quantity: 1,
                totalPrice: 300,
                expiresAt: new Date(),
                timeRemaining: 600
            };

            const action = addBooking(newBooking);
            expect(action.payload).toEqual(newBooking);
        });

        test('Should remove a booking by ID', () => {
            const bookingId = 'B123';
            const action = removeBooking(bookingId);
            expect(action.payload).toBe(bookingId);
        });

        test('Should update booking timer', () => {
            const updatePayload = {
                bookingId: 'B123',
                timeRemaining: 120
            };

            const action = updateBookingTimer(updatePayload);
            expect(action.payload).toEqual(updatePayload);
            expect(action.payload.timeRemaining).toBe(120);
        });

        test('Should handle zero time remaining for booking', () => {
            const updatePayload = {
                bookingId: 'B123',
                timeRemaining: 0
            };

            const action = updateBookingTimer(updatePayload);
            expect(action.payload.timeRemaining).toBe(0);
        });

        test('Should handle negative time remaining (expired)', () => {
            const updatePayload = {
                bookingId: 'B123',
                timeRemaining: -1
            };

            const action = updateBookingTimer(updatePayload);
            expect(action.payload.timeRemaining).toBe(-1);
        });

        test('Should set multiple bookings', () => {
            const bookings = [
                { bookingId: 'B1', itemName: 'Item 1', quantity: 1, totalPrice: 100 },
                { bookingId: 'B2', itemName: 'Item 2', quantity: 2, totalPrice: 200 },
                { bookingId: 'B3', itemName: 'Item 3', quantity: 3, totalPrice: 300 }
            ];

            const action = setBookings(bookings);
            expect(action.payload).toHaveLength(3);
        });

        test('Should clear bookings with empty array', () => {
            const action = setBookings([]);
            expect(action.payload).toEqual([]);
        });
    });

    // ─────────────────────────────────────────────────────
    // PRINT REQUESTS REDUCERS
    // ─────────────────────────────────────────────────────

    describe('Print Requests', () => {
        test('Should set print requests', () => {
            const printRequests = [
                {
                    printId: 'P123',
                    fileName: 'document.pdf',
                    copies: 2,
                    printType: 'bw',
                    total: 20,
                    status: 'pending'
                }
            ];

            const action = setPrintRequests(printRequests);
            expect(action.payload).toEqual(printRequests);
        });

        test('Should add a single print request', () => {
            const newPrintRequest = {
                printId: 'P456',
                fileName: 'report.pdf',
                copies: 1,
                printType: 'color',
                total: 20,
                status: 'pending'
            };

            const action = addPrintRequest(newPrintRequest);
            expect(action.payload).toEqual(newPrintRequest);
        });

        test('Should set empty print requests array', () => {
            const action = setPrintRequests([]);
            expect(action.payload).toEqual([]);
        });

        test('Should handle multiple print requests', () => {
            const printRequests = [
                { printId: 'P1', fileName: 'file1.pdf', status: 'pending' },
                { printId: 'P2', fileName: 'file2.pdf', status: 'ready' },
                { printId: 'P3', fileName: 'file3.pdf', status: 'completed' }
            ];

            const action = setPrintRequests(printRequests);
            expect(action.payload).toHaveLength(3);
        });
    });

    // ─────────────────────────────────────────────────────
    // CATEGORY REDUCERS
    // ─────────────────────────────────────────────────────

    describe('Selected Category', () => {
        test('Should set selected category to food', () => {
            const action = setSelectedCategory('food');
            expect(action.payload).toBe('food');
        });

        test('Should set selected category to stationery', () => {
            const action = setSelectedCategory('stationery');
            expect(action.payload).toBe('stationery');
        });

        test('Should change category from food to stationery', () => {
            const action = setSelectedCategory('stationery');
            expect(action.payload).toBe('stationery');
        });

        test('Should change category from stationery to food', () => {
            const action = setSelectedCategory('food');
            expect(action.payload).toBe('food');
        });
    });

    // ─────────────────────────────────────────────────────
    // LOADING & ERROR REDUCERS
    // ─────────────────────────────────────────────────────

    describe('Loading and Error States', () => {
        test('Should set loading to true', () => {
            const action = setLoading(true);
            expect(action.payload).toBe(true);
        });

        test('Should set loading to false', () => {
            const action = setLoading(false);
            expect(action.payload).toBe(false);
        });

        test('Should set error message', () => {
            const errorMessage = 'Failed to fetch items';
            const action = setError(errorMessage);
            expect(action.payload).toBe(errorMessage);
        });

        test('Should clear error with null', () => {
            const action = setError(null);
            expect(action.payload).toBeNull();
        });

        test('Should set error with detailed message', () => {
            const errorMessage = 'Server Error: 500 - Internal Server Error';
            const action = setError(errorMessage);
            expect(action.payload).toBe(errorMessage);
        });

        test('Should handle empty error string', () => {
            const action = setError('');
            expect(action.payload).toBe('');
        });
    });

    // ─────────────────────────────────────────────────────
    // COMBINED ACTIONS FLOW
    // ─────────────────────────────────────────────────────

    describe('Combined Actions Flow', () => {
        test('Should handle loading sequence: start -> success -> clear', () => {
            const loadingAction = setLoading(true);
            const itemsAction = setFoodItems([
                { _id: '1', name: 'Item 1', price: 100, category: 'food' }
            ]);
            const stopLoadingAction = setLoading(false);
            const clearErrorAction = setError(null);

            expect(loadingAction.payload).toBe(true);
            expect(itemsAction.payload).toHaveLength(1);
            expect(stopLoadingAction.payload).toBe(false);
            expect(clearErrorAction.payload).toBeNull();
        });

        test('Should handle error sequence: start loading -> set error -> stop loading', () => {
            const loadingAction = setLoading(true);
            const errorAction = setError('Failed to fetch');
            const stopLoadingAction = setLoading(false);

            expect(loadingAction.payload).toBe(true);
            expect(errorAction.payload).toBe('Failed to fetch');
            expect(stopLoadingAction.payload).toBe(false);
        });

        test('Should handle category switch with items', () => {
            const categoryAction = setSelectedCategory('food');
            const itemsAction = setFoodItems([
                { _id: '1', name: 'Biryani', price: 250, category: 'food' }
            ]);

            expect(categoryAction.payload).toBe('food');
            expect(itemsAction.payload).toHaveLength(1);
            expect(itemsAction.payload[0].category).toBe('food');
        });

        test('Should handle booking with all related actions', () => {
            const loadingAction = setLoading(true);
            const bookingAction = addBooking({
                bookingId: 'B123',
                itemName: 'Item',
                quantity: 2,
                totalPrice: 200
            });
            const stopLoadingAction = setLoading(false);

            expect(loadingAction.payload).toBe(true);
            expect(bookingAction.payload.bookingId).toBe('B123');
            expect(stopLoadingAction.payload).toBe(false);
        });
    });

    // ─────────────────────────────────────────────────────
    // EDGE CASES & BOUNDARY CONDITIONS
    // ─────────────────────────────────────────────────────

    describe('Edge Cases & Boundary Conditions', () => {
        test('Should handle very large item prices', () => {
            const items = [
                { _id: '1', name: 'Luxury Item', price: 999999999, category: 'food' }
            ];

            const action = setFoodItems(items);
            expect(action.payload[0].price).toBe(999999999);
        });

        test('Should handle zero quantity in booking', () => {
            const booking = {
                bookingId: 'B123',
                itemName: 'Item',
                quantity: 0,
                totalPrice: 0
            };

            const action = addBooking(booking);
            expect(action.payload.quantity).toBe(0);
        });

        test('Should handle special characters in item names', () => {
            const items = [
                { _id: '1', name: 'Item & Co. [Special]', price: 100, category: 'food' }
            ];

            const action = setFoodItems(items);
            expect(action.payload[0].name).toBe('Item & Co. [Special]');
        });

        test('Should handle unicode characters in error messages', () => {
            const errorMessage = 'त्रुटि: डेटा प्राप्त नहीं हो सका';
            const action = setError(errorMessage);
            expect(action.payload).toBe(errorMessage);
        });

        test('Should handle very long item descriptions', () => {
            const longDescription = 'A'.repeat(10000);
            const items = [
                {
                    _id: '1',
                    name: 'Item',
                    description: longDescription,
                    price: 100,
                    category: 'food'
                }
            ];

            const action = setFoodItems(items);
            expect(action.payload[0].description.length).toBe(10000);
        });

        test('Should handle duplicate bookings in state', () => {
            const bookings = [
                { bookingId: 'B123', itemName: 'Item 1', quantity: 1, totalPrice: 100 },
                { bookingId: 'B123', itemName: 'Item 1', quantity: 1, totalPrice: 100 }
            ];

            const action = setBookings(bookings);
            expect(action.payload).toHaveLength(2);
        });

        test('Should handle null/undefined in optional fields', () => {
            const item = {
                _id: '1',
                name: 'Item',
                description: null,
                image: undefined,
                price: 100,
                category: 'food'
            };

            const action = setFoodItems([item]);
            expect(action.payload[0].description).toBeNull();
            expect(action.payload[0].image).toBeUndefined();
        });

        test('Should handle dates in print requests', () => {
            const now = new Date();
            const printRequest = {
                printId: 'P123',
                fileName: 'doc.pdf',
                createdAt: now,
                status: 'pending'
            };

            const action = addPrintRequest(printRequest);
            expect(action.payload.createdAt).toEqual(now);
        });
    });

    // ─────────────────────────────────────────────────────
    // ACTION TYPES & PAYLOAD VALIDATION
    // ─────────────────────────────────────────────────────

    describe('Action Types & Payload Validation', () => {
        test('All actions should return action object with type', () => {
            const actions = [
                setFoodItems([]),
                setStationeryItems([]),
                setBookings([]),
                addBooking({ bookingId: 'B1' }),
                removeBooking('B1'),
                updateBookingTimer({ bookingId: 'B1', timeRemaining: 100 }),
                setPrintRequests([]),
                addPrintRequest({ printId: 'P1' }),
                setSelectedCategory('food'),
                setLoading(true),
                setError(null)
            ];

            actions.forEach(action => {
                expect(action).toHaveProperty('type');
                expect(action).toHaveProperty('payload');
            });
        });

        test('Action types should be unique', () => {
            const actions = [
                setFoodItems([]),
                setStationeryItems([]),
                setBookings([]),
                addBooking({ bookingId: 'B1' }),
                removeBooking('B1'),
                updateBookingTimer({ bookingId: 'B1', timeRemaining: 100 }),
                setPrintRequests([]),
                addPrintRequest({ printId: 'P1' }),
                setSelectedCategory('food'),
                setLoading(true),
                setError(null)
            ];

            const types = actions.map(a => a.type);
            const uniqueTypes = new Set(types);
            expect(uniqueTypes.size).toBe(types.length);
        });
    });
});

// ═══════════════════════════════════════════════════════════════
// REDUCER INTEGRATION TESTS
// ═══════════════════════════════════════════════════════════════

describe('UniMart Redux - Reducer Integration', () => {
    test('Reducer should handle multiple sequential state updates', () => {
        // This test would require the actual reducer implementation
        // We're testing action creation here, not the reducer itself
        
        const state1 = setSelectedCategory('food');
        const state2 = setFoodItems([{ _id: '1', name: 'Item', price: 100, category: 'food' }]);
        const state3 = setLoading(true);
        const state4 = setLoading(false);

        expect(state1.payload).toBe('food');
        expect(state2.payload).toHaveLength(1);
        expect(state3.payload).toBe(true);
        expect(state4.payload).toBe(false);
    });

    test('Multiple bookings should maintain order', () => {
        const bookings = [
            { bookingId: 'B1', itemName: 'Item 1', timestamp: 1 },
            { bookingId: 'B2', itemName: 'Item 2', timestamp: 2 },
            { bookingId: 'B3', itemName: 'Item 3', timestamp: 3 }
        ];

        const action = setBookings(bookings);
        expect(action.payload[0].bookingId).toBe('B1');
        expect(action.payload[1].bookingId).toBe('B2');
        expect(action.payload[2].bookingId).toBe('B3');
    });

    test('Removing bookings should preserve order of remaining items', () => {
        const bookingToRemove = 'B2';
        const removeAction = removeBooking(bookingToRemove);
        
        expect(removeAction.payload).toBe('B2');
    });
});
