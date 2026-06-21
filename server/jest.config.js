module.exports = {
  testEnvironment: 'node',
  setupFiles: ['./__tests__/loadTestEnv.js'],
  roots: ['__tests__'],
  testMatch: ['**/*.test.js'],
  testTimeout: 30000,
  verbose: true,
  forceExit: true,
  detectOpenHandles: true,
  maxWorkers: 1,
}
