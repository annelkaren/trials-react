import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
    plugins: [react({ include: /\.(jsx|js)$/ })],
    envPrefix: 'REACT_APP_',
    server: {
        port: 3000,
    },
    preview: {
        port: 3000
    },
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
})
