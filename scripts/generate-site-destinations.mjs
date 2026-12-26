import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(await fs.readFile(path.join(root, 'data/site-destinations.json'), 'utf8'));
const check = process.argv.includes('--check');
const blockPattern = /[ \t]*<script type="application\/json" id="site-destinations">[\s\S]*?<\/script>\r?\n/g;
const excluded = new Set(['google4cf640de0ec328d9.html']); // Exact Google verification response.

async function htmlFiles(dir = root) {
  const files = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(path.relative(root, full).replaceAll('\\', '/'));
  }
  return files;
}

if (!source.site || !Array.isArray(source.destinations)) throw new Error('Invalid inventory');
const urls = new Set();
for (const item of source.destinations) {
  if (![item.title, item.url, item.description].every(value => typeof value === 'string' && value.trim())) throw new Error('Every destination needs a title, URL and description');
  const url = new URL(item.url);
  if (url.origin !== 'https://instance001.github.io' || url.hash || url.search || urls.has(url.href)) throw new Error(`Invalid or duplicate destination: ${item.url}`);
  urls.add(url.href);
}
const files = (await htmlFiles()).filter(file => !excluded.has(file)).sort();
const expected = files.map(file => `https://instance001.github.io/${file === 'index.html' ? '' : file}`).sort();
if (JSON.stringify([...urls].sort()) !== JSON.stringify(expected)) throw new Error('Inventory URLs do not match the public HTML files');
const json = JSON.stringify(source, null, 2).replaceAll('<', '\\u003c');
const block = `  <script type="application/json" id="site-destinations">\n${json}\n  </script>\n`;
let changed = 0;
for (const file of files) {
  const location = path.join(root, file);
  const original = await fs.readFile(location, 'utf8');
  const matches = [...original.matchAll(blockPattern)];
  if (matches.length > 1 || (original.includes('id="site-destinations"') && !matches.length)) throw new Error(`Malformed or duplicate block: ${file}`);
  if (!original.includes('</head>')) throw new Error(`Missing head: ${file}`);
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const rendered = block.replaceAll('\n', newline);
  const updated = matches.length ? original.replace(blockPattern, rendered) : original.replace('</head>', `${rendered}</head>`);
  if (updated !== original) {
    changed++;
    if (!check) await fs.writeFile(location, updated, 'utf8');
    else console.error(`Inventory missing or out of date: ${file}`);
  }
}
console.log(`${check ? 'Checked' : 'Updated'} ${files.length} content pages; ${changed} ${check ? 'need updates' : 'changed'}.`);
if (check && changed) process.exitCode = 1;
