
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  base: './',

  build: {
    rollupOptions: {
      input: resolve(projectRoot, 'anush-universe-2.html')
    }
  }
});
