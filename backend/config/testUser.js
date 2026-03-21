/**
 * Centralized Test User Configuration
 *
 * This file provides a single source of truth for test user data.
 * Use this across all controllers and services to ensure consistency.
 *
 * IMPORTANT: This is for testing only. Replace with actual auth when ready.
 */

// Test users - synced with frontend authSlice.js
const TEST_USERS = [
    {
        ID: '64f7b2d9e1a1b1a1a1a1a1a1',
        NAME: 'New User',
        EMAIL: 'new.user@sliit.lk'
    },
    {
        ID: '64f7b2d9e1a1b1a1a1a1a1a2',
        NAME: 'Nadee Perera',
        EMAIL: 'nadee@sliit.lk'
    },
    {
        ID: '64f7b2d9e1a1b1a1a1a1a1a3',
        NAME: 'Kavin Dias',
        EMAIL: 'kavin@sliit.lk'
    }
];

// Default to same user as frontend (TEST_USERS[1] = Nadee Perera)
const TEST_USER = TEST_USERS[1];

const getHeaderValue = (req, key) => {
    const value = req.headers?.[key];
    if (Array.isArray(value)) return value[0];
    return value;
};

// Helper function to get user from request or fallback to test user
const getUserFromRequest = (req) => {
    if (req.user) {
        return {
            id: req.user._id,
            name: req.user.name || req.user.firstName + ' ' + req.user.lastName,
            email: req.user.email
        };
    }

    const headerUserId = getHeaderValue(req, 'x-test-user-id');
    if (headerUserId) {
        const headerUserName = getHeaderValue(req, 'x-test-user-name');
        const headerUserEmail = getHeaderValue(req, 'x-test-user-email');

        return {
            id: headerUserId,
            name: headerUserName || TEST_USER.NAME,
            email: headerUserEmail || TEST_USER.EMAIL
        };
    }

    return {
        id: TEST_USER.ID,
        name: TEST_USER.NAME,
        email: TEST_USER.EMAIL
    };
};

module.exports = {
    TEST_USER,
    TEST_USERS,
    getUserFromRequest
};
