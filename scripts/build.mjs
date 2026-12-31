// Writes every page as a finished HTML file into dist/, next to assets/styles.css and assets/motion.js.
import { build, createServer } from 'vite';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const { routes, renderRoute } = await server.ssrLoadModule('/src/render.jsx');
const pages = routes.map((route) => ({ file: route.file, html: renderRoute(route, { css: '%CSS%', js: '%JS%' }) }));
await server.close();

await build();

const version = async (file) => `/assets/${file}?v=${createHash('md5').update(await readFile(`dist/assets/${file}`)).digest('hex').slice(0, 8)}`;
const [css, js] = await Promise.all([version('styles.css'), version('motion.js')]);

await Promise.all(pages.map(async ({ file, html }) => {
  const target = join('dist', file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html.replaceAll('%CSS%', css).replaceAll('%JS%', js));
}));
console.log(`${pages.length} pages written to dist/`);
