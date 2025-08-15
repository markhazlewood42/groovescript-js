import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: './src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'esnext',
  },
  resolve: {
    alias: {
      '@groovescript/core': path.resolve(__dirname, '../core/src'),
      '@groovescript/renderer-svg': path.resolve(__dirname, '../renderer-svg/src'),
    },
  },
});
