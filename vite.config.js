import { defineConfig } from 'vite';

// React only writes the HTML. The browser gets plain HTML, one styles.css and one motion.js,
// which is exactly what the WordPress theme will need later.
function skyPages() {
  return {
    name: 'sky-pages',
    configureServer(server) {
      return () => {
        server.middlewares.use(async (req, res, next) => {
          const path = decodeURI((req.originalUrl || '/').split('?')[0]);
          if (/\.\w+$/.test(path)) return next();
          try {
            const { renderPath } = await server.ssrLoadModule('/src/render.jsx');
            const page = renderPath(path, { css: '/src/styles.css', js: '/src/motion.js' });
            res.statusCode = page.status;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(await server.transformIndexHtml(req.originalUrl, page.html));
          } catch (error) {
            server.ssrFixStacktrace(error);
            next(error);
          }
        });
      };
    },
    handleHotUpdate({ file, server }) {
      if (/\.(jsx|json)$|site\.js$|motion\.js$/.test(file)) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig(({ command, isPreview }) => ({
  appType: command === 'serve' && !isPreview ? 'custom' : 'mpa',
  plugins: [skyPages()],
  build: {
    rollupOptions: {
      input: { motion: 'src/motion.js', styles: 'src/styles.css' },
      output: { entryFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' },
    },
  },
}));
