import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Everything (JS, CSS, fonts) is inlined into dist/index.html so a student can
// open the built app by double-clicking one file, with no server and no internet.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 5000 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
});
