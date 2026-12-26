import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(await fs.readFile(path.join(root, 'data/site-destinations.json'), 'utf8'));
const check = process.argv.includes('--check');
const blockPattern = /[ \t]*<script type="application\/json" id="site-destinations">[\s\S]*?<\/script>\r?\n/g;
const footerPattern = /^[ \t]*<p data-site-destinations-link><a href="\/llm-semantic-site-map\.txt">Semantic Site Map \(LLM\)<\/a><\/p>\r?\n/gm;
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
const textMap = `${source.site} — Semantic Site Map\n\n${source.destinations.map(item => `${item.title}\n${item.url}\n${item.description}`).join('\n\n')}\n`;
const textPath = path.join(root, 'llm-semantic-site-map.txt');
const existingText = await fs.readFile(textPath, 'utf8').catch(error => {
  if (error.code === 'ENOENT') return null;
  throw error;
});
let textChanged = existingText !== textMap;
if (textChanged && check) console.error('Semantic text map missing or out of date');
if (textChanged && !check) await fs.writeFile(textPath, textMap, 'utf8');
let changed = 0;
for (const file of files) {
  const location = path.join(root, file);
  const original = await fs.readFile(location, 'utf8');
  const matches = [...original.matchAll(blockPattern)];
  if (matches.length > 1 || (original.includes('id="site-destinations"') && !matches.length)) throw new Error(`Malformed or duplicate block: ${file}`);
  if (!original.includes('</head>')) throw new Error(`Missing head: ${file}`);
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const rendered = block.replaceAll('\n', newline);
  let updated = matches.length ? original.replace(blockPattern, rendered) : original.replace('</head>', `${rendered}</head>`);
  const footerMatches = [...updated.matchAll(footerPattern)];
  if (footerMatches.length > 1 || (updated.includes('data-site-destinations-link') && !footerMatches.length)) throw new Error(`Malformed or duplicate footer link: ${file}`);
  const footerLink = `      <p data-site-destinations-link><a href="/llm-semantic-site-map.txt">Semantic Site Map (LLM)</a></p>${newline}`;
  if (footerMatches.length) {
    const position = footerMatches[0].index;
    const footerStart = updated.lastIndexOf('<footer', position);
    const footerEnd = updated.lastIndexOf('</footer>', position);
    if (footerStart < 0 || footerEnd > footerStart || updated.indexOf('</footer>', position) < 0) throw new Error(`Inventory link is outside a footer: ${file}`);
    updated = updated.replace(footerPattern, footerLink);
  } else if (updated.includes('</footer>')) {
    if ((updated.match(/<\/footer>/g) || []).length !== 1) throw new Error(`Ambiguous footer: ${file}`);
    updated = updated.replace(/^[ \t]*<\/footer>/m, `${footerLink}    </footer>`);
  } else {
    const endShell = `  </div>${newline}</body>`;
    if (!updated.includes(endShell)) throw new Error(`Missing page shell for footer: ${file}`);
    updated = updated.replace(endShell, `    <footer class="footer">${newline}${footerLink}    </footer>${newline}${endShell}`);
  }
  if (updated !== original) {
    changed++;
    if (!check) await fs.writeFile(location, updated, 'utf8');
    else console.error(`Inventory missing or out of date: ${file}`);
  }
}
console.log(`${check ? 'Checked' : 'Updated'} ${files.length} content pages; ${changed} ${check ? 'need updates' : 'changed'}. Text map ${textChanged ? (check ? 'needs an update' : 'updated') : 'is current'}.`);
if (check && (changed || textChanged)) process.exitCode = 1;
