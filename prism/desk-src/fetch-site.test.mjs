#!/usr/bin/env node
/* Hold the desk-copy checks to fixtures, so each way the copy can go wrong is proved without a network and
   without touching the real app/. Three cases: the copy matches the pin (pass), one byte of the page changed
   (fail, naming both shas), the stamp is gone (fail, because the shell could not say what it packed). */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, 'fetch-site.mjs');
const sha = (b) => createHash('sha256').update(b).digest('hex');
const PAGE = '<!doctype html><title>prism</title>\n';

let failures = 0;
function run(app, pin) {
  try {
    const out = execFileSync(process.execPath, [SCRIPT, '--check'], {
      env: { ...process.env, PRISM_DESK_APP: app, PRISM_DESK_PIN: pin },
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { code: 0, out };
  } catch (e) {
    return { code: e.status ?? 1, out: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
}
function case_(name, fn) {
  const root = mkdtempSync(join(tmpdir(), 'prism-desksrc-'));
  try {
    const ok = fn(root);
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
    if (!ok) failures++;
  } finally { rmSync(root, { recursive: true, force: true }); }
}
function fixture(root) {
  const app = join(root, 'app');
  mkdirSync(app, { recursive: true });
  writeFileSync(join(app, 'index.html'), PAGE);
  writeFileSync(join(app, 'SITE-STAMP.json'), JSON.stringify({
    site_repo: 'aethongroup/aethon-desktop', site_commit: 'a'.repeat(40), site_build: null,
    site_version: '1.0.156', index_sha256: sha(PAGE), packed_at: '2026-12-24T00:00:00Z',
  }, null, 2) + '\n');
  const pin = join(root, 'SITE-PIN.json');
  writeFileSync(pin, JSON.stringify({
    repo: 'aethongroup/aethon-desktop', commit: 'a'.repeat(40), build: null,
    version: '1.0.156', index_sha256: sha(PAGE),
  }, null, 2) + '\n');
  return { app, pin };
}

case_('a copy that matches the pin passes', (root) => {
  const { app, pin } = fixture(root);
  const r = run(app, pin);
  return r.code === 0 && /PASS/.test(r.out);
});

case_('one byte added to the page fails, and names both shas', (root) => {
  const { app, pin } = fixture(root);
  writeFileSync(join(app, 'index.html'), PAGE + '\n');
  const r = run(app, pin);
  return r.code !== 0 && r.out.includes(sha(PAGE)) && r.out.includes(sha(PAGE + '\n'));
});

case_('a copy with no stamp fails, because the shell cannot say what it packed', (root) => {
  const { app, pin } = fixture(root);
  rmSync(join(app, 'SITE-STAMP.json'));
  const r = run(app, pin);
  return r.code !== 0 && /SITE-STAMP/.test(r.out);
});

case_('a stamp naming another commit fails, even when the page hashes right', (root) => {
  const { app, pin } = fixture(root);
  const stamp = JSON.parse(execFileSync('cat', [join(app, 'SITE-STAMP.json')], { encoding: 'utf8' }));
  stamp.site_commit = 'b'.repeat(40);
  writeFileSync(join(app, 'SITE-STAMP.json'), JSON.stringify(stamp, null, 2) + '\n');
  const r = run(app, pin);
  return r.code !== 0 && /two answers to one question/.test(r.out);
});

console.log(failures === 0 ? '\n4/4 passed' : `\n${failures} failed`);
process.exit(failures === 0 ? 0 : 1);
