import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      'froala-editor': path.resolve(__dirname, 'node_modules/froala-editor'),
      'font-awesome': path.resolve(__dirname, 'node_modules/font-awesome')
    }
  }
})
