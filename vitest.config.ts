import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: ['apps/*/{vite,vitest}.config.ts', 'packages/*/vitest.config.ts'],
  },
});
