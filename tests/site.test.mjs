import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { test } from 'node:test';
import { routes } from '../src/pages.mjs';
import { site } from '../src/site.mjs';

test('all 18 pages have distinct metadata, landmarks and resolvable local links', async () => {
  const titles = new Set();
  const headings = new Set();
  assert.equal(routes.length, 18);
  for (const route of routes) {
    const file = resolve('dist', route, 'index.html');
    const html = await readFile(file, 'utf8');
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const h1 = [...html.matchAll(/<h1>(.*?)<\/h1>/gs)];
    assert.equal(h1.length, 1, route);
    assert.match(html, /<html lang="en-AU">/);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    assert.match(html, /<main id="main">/);
    assert.match(html, /Want a website like this\?/);
    titles.add(title);
    headings.add(h1[0][1]);
    for (const [, value] of html.matchAll(/(?:href|src)="(\.\.?\/[^"]*)"/g)) {
      const local = value.split('#')[0];
      await access(resolve(dirname(file), local), 4);
    }
  }
  assert.equal(titles.size, routes.length);
  assert.equal(headings.size, routes.length);
});

test('site uses local imagery and the demo does not publish contact details', async () => {
  for (const { file } of Object.values(site.images)) {
    assert.match(file, /^[\w-]+\.webp$/);
    await access(resolve('dist/assets', file), 4);
  }
  const contact = await readFile('dist/contact/index.html', 'utf8');
  assert.doesNotMatch(contact, /mailto:|tel:/);
  assert.match(contact, /Enquiries and appointments are simulated/);
  assert.match(contact, /https:\/\/pavanp\.me/);
});

test('GitHub Pages build uses the same domain for routing and search metadata', async () => {
  const origin = new URL(site.url).origin;
  assert.equal((await readFile('dist/CNAME', 'utf8')).trim(), new URL(origin).hostname);
  await access('dist/.nojekyll', 4);
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const robots = await readFile('dist/robots.txt', 'utf8');
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  for (const route of routes) {
    const canonical = new URL(route ? `${route}/` : '/', origin).href;
    const html = await readFile(resolve('dist', route, 'index.html'), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
  }
});
