import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(await fs.readFile(path.join(root, 'data/site-destinations.json'), 'utf8'));
const check = process.argv.includes('--check');
const blockPattern = /[ \t]*<script type="application\/json" id="site-destinations">[\s\S]*?<\/script>\r?\n/g;
const footerPattern = /^[ \t]*<p data-site-destinations-link><a href="\/llm-semantic-site-map\.txt">Semantic Site Map \(LLM\)<\/a><\/p>\r?\n/gm;
const excluded = new Set(['google4cf640de0ec328d9.html', 'semantic-site-map.html']); // Verification response and generated representation.
const headPattern = /^[ \t]*<link data-site-destinations-discovery[^>]*>\r?\n/gm;
const discoveryLinks = [
  '<link data-site-destinations-discovery rel="alternate" type="application/json" title="Site destination inventory" href="/data/site-destinations.json">',
  '<link data-site-destinations-discovery rel="alternate" type="text/plain" title="Semantic site map" href="/llm-semantic-site-map.txt">',
  '<link data-site-destinations-discovery rel="alternate" type="text/plain" title="LLM site information" href="/llms.txt">',
  '<link data-site-destinations-discovery rel="alternate" type="text/html" title="Semantic site directory" href="/semantic-site-map.html">',
  '<link data-site-destinations-discovery rel="sitemap" type="application/xml" title="XML sitemap" href="/sitemap.xml">',
];
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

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
const textMap = `${source.site} — Semantic Site Map\n\n${source.destinations.map(item => `${item.title}\n${item.url}\n${item.description}`).join('\n\n')}\n\nOther formats:\nhttps://instance001.github.io/semantic-site-map.html\nhttps://instance001.github.io/llms.txt\nhttps://instance001.github.io/data/site-destinations.json\nhttps://instance001.github.io/sitemap.xml\n`;
const llms = `# ${source.site}\n\n> Public destination inventory for Fractal Media Infrastructure.\n\n## Pages\n\n${source.destinations.map(item => `- [${item.title.replaceAll(']', '\\]')}](${item.url}): ${item.description}`).join('\n')}\n`;
const directory = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Semantic Site Map | ${escapeHtml(source.site)}</title>\n  <link rel="stylesheet" href="/styles.css">\n${discoveryLinks.map(link => `  ${link}`).join('\n')}\n</head>\n<body>\n  <div class="site-shell">\n    <main class="page">\n      <h1>Semantic Site Map</h1>\n      <p>Public pages from ${escapeHtml(source.site)}.</p>\n      <ul>\n${source.destinations.map(item => `        <li><a href="${escapeHtml(item.url)}">${escapeHtml(item.title)}</a> — ${escapeHtml(item.description)}</li>`).join('\n')}\n      </ul>\n      <p>Other formats: <a href="/llm-semantic-site-map.txt">text map</a> · <a href="/llms.txt">llms.txt</a> · <a href="/data/site-destinations.json">JSON</a> · <a href="/sitemap.xml">XML sitemap</a></p>\n    </main>\n  </div>\n</body>\n</html>\n`;
let changedArtifacts = 0;
async function syncArtifact(name, content) {
  const target = path.join(root, name);
  const current = await fs.readFile(target, 'utf8').catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (current !== content) {
    changedArtifacts++;
    if (check) console.error(`${name} missing or out of date`);
    else await fs.writeFile(target, content, 'utf8');
  }
}
await syncArtifact('llm-semantic-site-map.txt', textMap);
await syncArtifact('llms.txt', llms);
await syncArtifact('semantic-site-map.html', directory);
// Preserve existing sitemap metadata for unchanged destinations. New URLs have
// no lastmod until a trustworthy value is supplied by the publisher.
const xmlPath = path.join(root, 'sitemap.xml');
const oldXml = await fs.readFile(xmlPath, 'utf8').catch(error => {
  if (error.code === 'ENOENT') return '';
  throw error;
});
const oldEntries = new Map([...oldXml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)].map(match => [match[1], match[2]]));
if (oldXml && (!oldXml.includes('<urlset') || oldEntries.size !== (oldXml.match(/<url>/g) || []).length)) throw new Error('Unsupported sitemap.xml format; preserve and inspect it manually');
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${source.destinations.map(item => `  <url>\n    <loc>${escapeHtml(item.url)}</loc>${oldEntries.get(escapeHtml(item.url)) ?? '\n  '}</url>`).join('\n')}\n</urlset>\n`;
await syncArtifact('sitemap.xml', xml);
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
  const headMatches = [...updated.matchAll(headPattern)];
  if (updated.includes('data-site-destinations-discovery') && headMatches.length !== discoveryLinks.length) throw new Error(`Malformed or incomplete discovery links: ${file}`);
  if (headMatches.length && headMatches.some(match => match.index > updated.indexOf('</head>'))) throw new Error(`Discovery link outside head: ${file}`);
  updated = updated.replace(headPattern, '');
  updated = updated.replace('</head>', `${discoveryLinks.map(link => `  ${link}${newline}`).join('')}</head>`);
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
console.log(`${check ? 'Checked' : 'Updated'} ${files.length} content pages; ${changed} ${check ? 'need updates' : 'changed'}. ${changedArtifacts} generated artifacts ${check ? 'need updates' : 'changed'}.`);
if (check && (changed || changedArtifacts)) process.exitCode = 1;
