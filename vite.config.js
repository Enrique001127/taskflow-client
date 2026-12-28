import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `--mode single` genera un único HTML que se abre sin servidor.
export default defineConfig(({ mode }) => ({
  plugins: [vue(), tailwindcss(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  test: { environment: 'jsdom' },
}));
