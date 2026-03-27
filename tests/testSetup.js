const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env.test') });

// In-memory database storage for testing (no MongoDB needed)
let inMemoryDB = {
    inventories: [],
    bookings: [],
    printRequests: []
};

/**
 * Connect to test database (no-op for in-memory)
 */
async function connectDB() {
    console.log('Test database initialized (in-memory)');
}

/**
 * Disconnect from test database (no-op for in-memory)
 */
async function disconnectDB() {
    console.log('Test database disconnected');
}

/**
 * Clear all collections in test database
 */
async function clearDatabase() {
    inMemoryDB = {
        inventories: [],
        bookings: [],
        printRequests: []
    };
}

/**
 * Get in-memory database instance
 */
function getInMemoryDB() {
    return inMemoryDB;
}

/**
 * Generate mock JWT token for testing
 * Token format should match what authController uses: jwt.sign({ id }, ...)
 */
function generateMockToken(userId = '507f1f77bcf86cd799439011') {
    const jwt = require('jsonwebtoken');
    return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'test_secret_key_for_testing_only', {
        expiresIn: '24h'
    });
}

module.exports = {
    connectDB,
    disconnectDB,
    clearDatabase,
    generateMockToken,
    getInMemoryDB
};
