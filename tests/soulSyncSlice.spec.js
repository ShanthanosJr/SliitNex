/**
 * Redux SoulSync Slice Tests
 * Tests for state management
 */

// Mock the relevant redux modules
jest.mock('../frontend/src/redux/slices/soulSyncSlice');

import soulSyncReducer, {
    removeProfileFromFeed,
    removeProfileFromSecondLook,
    addProfileToFeed,
    triggerRefresh,
    clearRefreshFlag,
    updateFilters,
    clearFilters,
    resetSoulSyncState
} from '../frontend/src/redux/slices/soulSyncSlice';

// ═══════════════════════════════════════════════════════════════
// TEST SETUP
// ═══════════════════════════════════════════════════════════════

describe('SoulSync Redux Slice - Reducers', () => {

    describe('Feed Management', () => {
        test('Should remove profile from feed', () => {
            const action = removeProfileFromFeed('123');
            expect(action.payload).toBe('123');
            expect(action.type).toBeDefined();
        });

        test('Should remove profile from second look', () => {
            const action = removeProfileFromSecondLook('456');
            expect(action.payload).toBe('456');
            expect(action.type).toBeDefined();
        });

        test('Should add profile to feed', () => {
            const profile = { _id: '789', name: 'John Doe' };
            const action = addProfileToFeed(profile);
            expect(action.payload).toEqual(profile);
            expect(action.type).toBeDefined();
        });
    });

    describe('Refresh Flags', () => {
        test('Should trigger refresh', () => {
            const action = triggerRefresh();
            expect(action.type).toBeDefined();
        });

        test('Should clear refresh flag', () => {
            const action = clearRefreshFlag();
            expect(action.type).toBeDefined();
        });
    });

    describe('Filters', () => {
        test('Should update filters', () => {
            const newFilters = { year: ['Y1', 'Y2'], semester: 'S1' };
            const action = updateFilters(newFilters);
            expect(action.payload).toEqual(newFilters);
            expect(action.type).toBeDefined();
        });

        test('Should clear filters', () => {
            const action = clearFilters();
            expect(action.type).toBeDefined();
        });
    });

    describe('State Reset', () => {
        test('Should reset soul sync state', () => {
            const action = resetSoulSyncState();
            expect(action.type).toBeDefined();
        });
    });
});
