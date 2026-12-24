import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // En desarrollo, todo lo que empiece con /api se reenvía al backend.
    // Así el navegador cree que frontend y backend son el mismo origen (sin problemas de CORS).
    proxy: {
      '/api': 'http://localhost:8082',
    },
  },
})
