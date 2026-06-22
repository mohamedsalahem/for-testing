module.exports = {
  testEnvironment: 'node',
  roots: ['tests'],
  testMatch: ['**/*.unit.test.js'],
  testTimeout: 10000,
  verbose: true,
  forceExit: true,
  clearMocks: true,
  resetMocks: false,
  restoreMocks: false,
}
