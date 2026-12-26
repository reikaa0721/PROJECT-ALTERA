import { defineConfig } from 'vite'
export default defineConfig({
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('atlasData.ts')) return 'geography'
          if (id.includes('/node_modules/')) return 'vendor'
        },
      },
    },
  },
})
