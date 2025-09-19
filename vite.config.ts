import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath as nodeFileURLToPath } from 'url';

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const isDevelopment = mode === 'development';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: isDevelopment
      ? {
          proxy: {
            '/api': {
              target: 'http://localhost:3002',
              changeOrigin: true,
            },
          },
        }
      : undefined,
  };
});
function fileURLToPath(url: URL): string {
  return nodeFileURLToPath(url);
}

