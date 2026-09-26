const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    testTimeout: 60000,
    hookTimeout: 120000,
    fileParallelism: false, // each test file spins its own Mongo — keep them sequential
    pool: 'forks'
  }
});
