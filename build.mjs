import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { site } from './src/site.mjs';
import { esc, renderPage, routes } from './src/pages.mjs';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const fonts = [
  ['cormorant-garamond', 'cormorant-garamond-latin-wght-normal', 'cormorant'],
  [
    'cormorant-garamond',
    'cormorant-garamond-latin-wght-italic',
    'cormorant-italic',
  ],
  ['manrope', 'manrope-latin-wght-normal', 'manrope'],
];

await mkdir(at('dist/assets'), { recursive: true });
await cp(at('public/assets'), at('dist/assets'), { recursive: true });
await build({
  entryPoints: {
    experience: at('src/browser/experience.js'),
    'garden-render': at('src/browser/scene.js'),
  },
  outdir: at('dist/assets'),
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  external: ['./garden-render.js'],
  legalComments: 'eof',
});
await cp(at('node_modules/three/LICENSE'), at('dist/assets/three-LICENSE.txt'));
for (const [family, file, name] of fonts) {
  const source = 'node_modules/@fontsource-variable/' + family;
  await cp(
    at(source + '/files/' + file + '.woff2'),
    at('dist/assets/' + name + '.woff2'),
  );
  await cp(at(source + '/LICENSE'), at('dist/assets/' + family + '-OFL.txt'));
}
const theme = Object.entries(site.theme)
  .map(
    ([key, value]) =>
      `--${key}:${key === 'body' || key === 'display' ? JSON.stringify(value) : value}`,
  )
  .join(';');
await writeFile(at('dist/assets/theme.css'), `:root{${theme}}\n`);
for (const route of routes) {
  const path = route ? 'dist/' + route + '/' : 'dist/';
  await mkdir(at(path), { recursive: true });
  await writeFile(at(path + 'index.html'), renderPage(route));
}
const publicRoot = site.url ? new URL(site.url.replace(/\/*$/, '/')) : null;
if (site.githubPages) {
  await writeFile(at('dist/.nojekyll'), '');
} else {
  await rm(at('dist/.nojekyll'), { force: true });
}
if (
  site.githubPages &&
  publicRoot?.pathname === '/' &&
  !publicRoot.hostname.endsWith('.github.io')
) {
  await writeFile(at('dist/CNAME'), `${publicRoot.hostname}\n`);
} else {
  await rm(at('dist/CNAME'), { force: true });
}
if (publicRoot) {
  const urls = routes
    .map(
      (route) =>
        `  <url><loc>${esc(new URL(route ? route + '/' : './', publicRoot).href)}</loc></url>`,
    )
    .join('\n');
  await writeFile(
    at('dist/sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
}
await writeFile(
  at('dist/robots.txt'),
  `User-agent: *\nAllow: /\n${publicRoot ? 'Sitemap: ' + new URL('sitemap.xml', publicRoot).href + '\n' : ''}`,
);
console.log(`Built ${routes.length} pages in dist/.`);
