module.exports = {
    testEnvironment: 'node',
    rootDir: '.',
    testMatch: ['<rootDir>/tests/unimart.spec.js', '<rootDir>/tests/soulsync_backend.spec.js'],
    moduleDirectories: ['node_modules', 'backend/node_modules'],
    coveragePathIgnorePatterns: ['/node_modules/'],
    collectCoverageFrom: [
        'backend/routes/**/*.js',
        'backend/models/**/*.js',
        'backend/controllers/**/*.js'
    ],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1'
    },
    testTimeout: 30000,
    forceExit: true,
    detectOpenHandles: true
};
