import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.webmanifest'), 'utf8'));
const errors = [];
const coreMatch = sw.match(/const CORE_ASSETS = \[([\s\S]*?)\];/);
if (!coreMatch) errors.push('CORE_ASSETS declaration not found');
else {
  const assets = [...coreMatch[1].matchAll(/[\"']([^\"']+)[\"']/g)].map((m) => m[1]);
  for (const asset of assets) if (!fs.existsSync(path.join(root, 'public', asset))) errors.push(`Missing precache asset: ${asset}`);
}
for (const icon of manifest.icons ?? []) {
  if (!fs.existsSync(path.join(root, 'public', icon.src))) errors.push(`Missing manifest icon: ${icon.src}`);
}
for (const file of ['index.html', 'manifest.webmanifest', 'sw.js', 'aethon-splash.js', 'aethon-auth.js']) {
  if (!fs.existsSync(path.join(root, 'public', file))) errors.push(`Missing public entry: ${file}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`PRISM release validation passed: ${manifest.icons.length} manifest icons; all core precache assets exist.`);
