import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
    // One React for every package (React Flow brings react-compiler-runtime, which must share React's dispatcher).
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    // Libraries used only by lazily loaded pages are pre-bundled at dev-server start. Otherwise Vite discovers them
    // on first visit and re-optimizes mid-session, which can leave a tab with two React instances
    // ("Invalid hook call" / "useMemoCache of null" in the Studio editor).
    include: ['@xyflow/react', 'react-compiler-runtime', 'cytoscape', 'minisearch', 'idb', 'zustand', 'zustand/middleware'],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
});
