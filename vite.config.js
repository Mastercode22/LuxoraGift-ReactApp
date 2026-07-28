import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/luxoraGift/',
  server: {
    host: true, 
    port: 5173,
    strictPort: true, 
    cors: true,
  },
})