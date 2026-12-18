import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/maison-delice/',
  plugins: [
    tailwindcss(),
  ],
})