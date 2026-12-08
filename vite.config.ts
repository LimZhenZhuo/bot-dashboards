import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { copyFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-public-files',
      closeBundle() {
        const publicDir = resolve(__dirname, 'public')
        const distDir = resolve(__dirname, 'dist')
        const filesToCopy = ['feed.xml', 'feed.atom', 'sitemap.xml', '404.html', 'favicon.svg']
        
        for (const file of filesToCopy) {
          const src = resolve(publicDir, file)
          const dest = resolve(distDir, file)
          if (existsSync(src)) {
            copyFileSync(src, dest)
            console.log(`Copied ${file} to dist/`)
          }
        }
      }
    }
  ],
  base: '/bot-dashboards/',
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('lucide-react')) {
              return 'vendor';
            }
            if (id.includes('date-fns') || id.includes('clsx') || id.includes('tailwind-merge')) {
              return 'utils';
            }
            return 'vendor';
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
})
