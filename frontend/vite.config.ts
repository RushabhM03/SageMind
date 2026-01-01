import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
    hmr: {
      overlay: false,  // ✅ Disable HMR overlay lag
    }
  },
  optimizeDeps: {
    include: ['recharts'],  // ✅ Pre-bundle heavy deps
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          recharts: ['recharts'],  // ✅ Split heavy vendor
        },
      },
    },
  },
})
