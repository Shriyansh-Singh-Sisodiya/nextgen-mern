import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.js'],
    setupFiles: ['./tests/setup.js'],
    pool: 'forks',
    fileParallelism: false, // both suites share one test database
    testTimeout: 30000,
    hookTimeout: 30000,
    server: { deps: { external: [/\/backend\/(?!tests\/)/] } }, // load app code with native Node require
  },
});
