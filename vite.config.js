import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  appType: 'mpa',
  build: { rollupOptions: { input: 'src/client.jsx' }, assetsDir: 'bundles' },
  plugins: [
    react(),
    {
      name: 'genx-pages',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const path = new URL(req.url, 'http://localhost').pathname
          if (!['GET', 'HEAD'].includes(req.method)) return next()
          try {
            if (['/routes.json', '/robots.txt', '/sitemap.xml'].includes(path)) {
              const { files } = await server.ssrLoadModule('/tools/routeFiles.js')
              res.setHeader(
                'Content-Type',
                path.endsWith('json')
                  ? 'application/json'
                  : path.endsWith('xml')
                    ? 'application/xml'
                    : 'text/plain',
              )
              return res.end(files[path])
            }
            if (path.includes('.') && !path.endsWith('/index.html')) return next()
            const { findPage } = await server.ssrLoadModule('/src/content/site.js')
            const page = findPage(path.replace(/index\.html$/, ''))
            if (!page) return next()
            const { render } = await server.ssrLoadModule('/tools/render.jsx')
            const html = await server.transformIndexHtml(path, render(page))
            res.setHeader('Content-Type', 'text/html')
            res.end(html)
          } catch (error) {
            next(error)
          }
        })
      },
    },
  ],
})
