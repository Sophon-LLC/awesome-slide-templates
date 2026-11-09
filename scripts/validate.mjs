#!/usr/bin/env node
// Checks that every open deck stays free of third-party images and brand names,
// keeps its attribution, and that the catalog and index agree. No dependencies.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED_HOSTS = new Set([
  'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com',
  'unpkg.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'www.w3.org',
]);
const issues = [];
const fail = (where, what) => issues.push(`${where}: ${what}`);

const { templates } = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'));
const folders = readdirSync(join(root, 'templates')).sort();
const indexed = templates.map((t) => t.id).sort();
if (JSON.stringify(folders) !== JSON.stringify(indexed)) fail('index.json', 'entries do not match templates/ folders');

for (const t of templates) {
  const dir = join(root, t.path);
  if (t.files.length !== t.slides) fail(t.id, `slides is ${t.slides}, files has ${t.files.length}`);
  if (!existsSync(join(root, t.preview))) fail(t.id, 'missing preview');
  for (const file of t.files) {
    const where = `${t.id}/${file}`;
    if (!existsSync(join(dir, file))) { fail(where, 'missing'); continue; }
    const html = readFileSync(join(dir, file), 'utf8');
    if (!html.includes('(c) 2026 Sophon LLC | CC BY 4.0')) fail(where, 'missing attribution notice');
    if (!html.includes(t.source_url)) fail(where, 'notice does not link to its source');
    if (/<img\b/i.test(html)) fail(where, 'contains an <img> tag');
    if (/url\(\s*["']?data:image\/(png|jpe?g|webp|gif)/i.test(html)) fail(where, 'embeds a raster image');
    if (/@latest\b/.test(html)) fail(where, 'loads an unpinned dependency');
    if (/canva(?!s)/i.test(html)) fail(where, 'mentions a third-party brand');
    if (/©/.test(html)) fail(where, 'carries a copyright line');
    const urls = html.matchAll(/(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)|url\(\s*["']?(https?:\/\/[^"')]+)|@import\s+["'](https?:\/\/[^"']+)/g);
    for (const match of urls) {
      const host = new URL(match[1] ?? match[2] ?? match[3]).hostname;
      if (!ALLOWED_HOSTS.has(host)) fail(where, `loads from ${host}`);
    }
  }
}

const catalog = JSON.parse(readFileSync(join(root, 'catalog/templates.json'), 'utf8'));
if (new Set(catalog.map((c) => c.id)).size !== catalog.length) fail('catalog', 'duplicate ids');
let rows = 0;
for (const c of catalog) {
  if (!c.url.startsWith('https://slides.heycue.io/templates/')) fail(c.id, 'catalog link is off-site');
  if (/canva(?!s)/i.test(JSON.stringify(c))) fail(c.id, 'catalog entry names a third-party brand');
}
for (const file of readdirSync(join(root, 'catalog')).filter((f) => f.endsWith('.md'))) {
  rows += readFileSync(join(root, 'catalog', file), 'utf8').split('\n').filter((l) => l.startsWith('| [')).length;
}
if (rows !== catalog.length) fail('catalog', `${rows} Markdown rows for ${catalog.length} JSON entries`);

if (issues.length) {
  console.error(`${issues.length} issue(s):\n- ${issues.join('\n- ')}`);
  process.exit(1);
}
console.log(`ok: ${templates.length} open decks, ${templates.reduce((n, t) => n + t.files.length, 0)} slides, ${catalog.length} catalog entries`);
