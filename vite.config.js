import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// La build produce un solo file, dist/index.html, che si apre anche con un doppio clic e senza Internet.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { target: 'es2022', chunkSizeWarningLimit: 4000, assetsInlineLimit: 1e8 },
});
