import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'aime-standalone-html',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return (
            html.split('</title>')[0] +
            '</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n'
          )
        },
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: { leaflet: ['leaflet'], react: ['react', 'react-dom'] },
      },
    },
  },
  envPrefix: 'AIME_PUBLIC_',
})
