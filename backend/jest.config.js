module.exports = {
    testEnvironment: 'node',
    coveragePathIgnorePatterns: ['/node_modules/'],
    testMatch: ['**/tests/unimart.spec.js'],
    collectCoverageFrom: [
        'routes/**/*.js',
        'models/**/*.js',
        'controllers/**/*.js'
    ],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1'
    },
    testTimeout: 30000,
    forceExit: true,
    detectOpenHandles: true
};
