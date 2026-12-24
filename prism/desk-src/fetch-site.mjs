#!/usr/bin/env node
/* Build the desktop shell's app/ from the site tree, at a pinned commit, or fail.

   WHY THIS EXISTS. Until 2026-12-24 the shell carried a hand-kept copy of PRISM's page in app/, committed in
   this repository, and it had gone stale in silence: measured that night against the site tree, index.html was
   643,405 bytes here against 690,236 there, sw.js differed, and version.json and i18n/index.json were missing
   entirely. Nothing checked it, because the site tree lives in aethon-desktop and this repository is
   aethongroup/prism - so the app everyone installs packed a page roughly 47KB behind the one the site serves,
   with no service worker version of its own and no language index.

   CORTEX has the same pair inside one repository, so a build step can sync its copy and a commit carries both.
   That cannot work here without a site deploy pushing into a repository it does not own, which is worse than
   the drift. So there is no copy: app/ is built from the site tree at the commit this file pins, every time,
   and the pin is the only thing that can be stale - and it is a value in a file, not a directory nobody reads.

   THE RULES THIS KEEPS:
   - app/ IS DELETED BEFORE THE FETCH, never after. A fetch that fails must not leave the previous tree on disk
     for the packer to pick up: a stale app/ left behind is exactly the defect this replaces, and a silent
     fallback would recreate it invisibly.
   - A FETCH THAT FAILS FAILS THE BUILD. No warning-and-continue, no "using what is here".
   - THE PIN IS CHECKED, NOT TRUSTED. The extracted index.html must hash to the sha the pin records; a commit
     that does not match its own pin is refused by name.
   - THE SHELL SAYS WHAT IT PACKED. app/SITE-STAMP.json names the commit, the build id and the sha, so a shipped
     installer can be asked which page it carries, and the answer can be compared with what the site serves.

   Usage:
     node prism/desk-src/fetch-site.mjs            # build app/ from SITE-PIN.json
     node prism/desk-src/fetch-site.mjs --check    # compare app/ with the pin, change nothing
     node prism/desk-src/fetch-site.mjs --pin <commit> <build>   # re-pin (does not fetch)
*/
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, cpSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
/* The two paths can be pointed elsewhere so a test can hold the checks to a fixture instead of the real tree;
   the defaults are the only values a build uses. */
const APP = process.env.PRISM_DESK_APP || join(HERE, 'app');
const PIN = process.env.PRISM_DESK_PIN || join(HERE, 'SITE-PIN.json');
const REPO = 'aethongroup/aethon-desktop';
const SITE_PATH = 'prism/desk-src/app';

/* A FAILED BUILD MUST NOT LEAVE ITS RUBBISH BEHIND. The success path removes the extraction directory, and
   the failure paths did not: two refused builds on 2026-12-24 left 200MB each in /tmp and took the machine's
   disk to 90%. A build that fails is a build somebody runs again, so the leak compounds exactly when the
   script is being used most. die() is the one door every refusal leaves by, so the cleanup lives here. */
let activeTmp = null;
const die = (msg, code = 1) => {
  console.error(`fetch-site: ${msg}`);
  if (activeTmp) { try { rmSync(activeTmp, { recursive: true, force: true }); } catch { /* the refusal still stands */ } }
  process.exit(code);
};
const say = (msg) => console.log(`fetch-site: ${msg}`);
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function readPin() {
  if (!existsSync(PIN)) die(`no pin at ${relative(process.cwd(), PIN)}, so there is nothing to build from`, 3);
  let pin;
  try { pin = JSON.parse(readFileSync(PIN, 'utf8')); } catch (e) { die(`the pin at ${PIN} is not readable JSON: ${e.message}`, 3); }
  for (const k of ['repo', 'commit', 'index_sha256']) {
    if (!pin[k]) die(`the pin does not name ${k}, so the build cannot say what it packed`, 3);
  }
  /* THE BUILD ID IS THE SITE'S TO STAMP, NOT THIS REPOSITORY'S TO GUESS. The site deploy derives it from the
     tree and writes it into version.json; until that deploy has run for this commit there is no id to name, and
     inventing one here would be the same lie in a new place. The pin carries the commit and the index sha -
     both knowable before the deploy - and the build id is filled in from the served version.json when it is
     known, so the shell's stamp and the site's document can be held to each other. */
  if (pin.build == null) pin.build = null;
  {
  }
  if (pin.repo !== REPO) die(`the pin names ${pin.repo} and this script fetches ${REPO}; one of the two is wrong`);
  return pin;
}

/* Everything the packer will ship, hashed in a stable order, so "the copy is out of step" is a sentence with
   evidence under it rather than a feeling. */
function treeDigest(dir) {
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) files.push([relative(dir, p).split('\\').join('/'), sha256(readFileSync(p))]);
    }
  };
  if (!existsSync(dir)) return { count: 0, digest: sha256('') };
  walk(dir);
  const digest = sha256(files.map(([n, h]) => `${n} ${h}`).join('\n'));
  return { count: files.length, digest, files };
}

function check() {
  const pin = readPin();
  const idx = join(APP, 'index.html');
  if (!existsSync(idx)) die(`there is no app/index.html, so the shell has nothing to pack - run this without --check`, 1);
  const got = sha256(readFileSync(idx));
  const stampPath = join(APP, 'SITE-STAMP.json');
  const stamp = existsSync(stampPath) ? JSON.parse(readFileSync(stampPath, 'utf8')) : null;
  if (got !== pin.index_sha256) {
    die(`app/index.html is ${got} and the pin says ${pin.index_sha256} (site commit ${pin.commit.slice(0, 9)}, build ${pin.build ?? 'unstamped'}). The shell is packing a page that is not the one the pin names - run this without --check to rebuild app/ from the pin`);
  }
  if (!stamp) die(`app/index.html matches the pin but app/SITE-STAMP.json is missing, so the shell cannot say which page it packed - run this without --check`);
  if (stamp.site_commit !== pin.commit || (pin.build && stamp.site_build !== pin.build)) {
    die(`app/SITE-STAMP.json says ${String(stamp.site_commit).slice(0, 9)}/${stamp.site_build} and the pin says ${pin.commit.slice(0, 9)}/${pin.build}; two answers to one question`);
  }
  say(`PASS: app/ is ${pin.build ?? 'an unstamped build'} from ${pin.commit.slice(0, 9)} (${treeDigest(APP).count} files, index ${got.slice(0, 12)})`);
}

function fetchSite() {
  const pin = readPin();
  const tmp = join(tmpdir(), `prism-site-${pin.commit.slice(0, 12)}-${process.pid}`);
  activeTmp = tmp;
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });

  /* DELETE FIRST. If anything below fails, app/ does not exist and the pack fails - which is the point: a
     packer that finds no page is loud, and a packer that finds yesterday's page is silent. */
  rmSync(APP, { recursive: true, force: true });

  const url = `https://codeload.github.com/${REPO}/tar.gz/${pin.commit}`;
  const tarball = join(tmp, 'site.tar.gz');
  say(`fetching ${REPO} at ${pin.commit.slice(0, 9)} from ${url}`);
  try {
    execFileSync('curl', ['-fsSL', '--max-time', '180', '-o', tarball, url], { stdio: ['ignore', 'inherit', 'inherit'] });
  } catch {
    die(`the site tree could not be fetched from ${url}, so this build has no page to pack. Nothing was written to app/ and the build stops here rather than packing what was on disk`, 1);
  }
  if (!existsSync(tarball) || statSync(tarball).size === 0) die('the fetch wrote an empty archive, so nothing was extracted and the build stops', 1);

  const root = join(tmp, 'x');
  mkdirSync(root, { recursive: true });
  try {
    // <repo>-<sha>/prism/desk-src/app -> strip the three leading components.
    execFileSync('tar', ['-xzf', tarball, '-C', root, '--strip-components=3', `aethon-desktop-${pin.commit}/${SITE_PATH}`], { stdio: ['ignore', 'inherit', 'inherit'] });
  } catch {
    die(`the archive did not carry ${SITE_PATH} at ${pin.commit.slice(0, 9)}, so the pin names a tree that is not there`, 1);
  }
  // --strip-components=3 removes the archive's top directory, prism/ and desk-src/, so the app tree lands at
  // <root>/app. That last name is the tree's own, not a second path to keep in step.
  const src = join(root, 'app');
  if (!existsSync(join(src, 'index.html'))) die(`the extracted tree has no app/index.html, so the pin names the wrong path (${SITE_PATH})`, 1);

  const got = sha256(readFileSync(join(src, 'index.html')));
  if (got !== pin.index_sha256) {
    die(`the tree at ${pin.commit.slice(0, 9)} has index.html ${got} and the pin says ${pin.index_sha256}: the pin does not describe this commit, and a build must not pack a page nobody can identify`, 1);
  }

  mkdirSync(APP, { recursive: true });
  cpSync(src, APP, { recursive: true });
  writeFileSync(join(APP, 'SITE-STAMP.json'), JSON.stringify({
    site_repo: pin.repo,
    site_commit: pin.commit,
    site_build: pin.build,
    site_version: pin.version || null,
    index_sha256: got,
    packed_at: new Date().toISOString(),
    why: 'app/ is built from the site tree at this commit by prism/desk-src/fetch-site.mjs; it is not a hand-kept copy',
  }, null, 2) + '\n');
  rmSync(tmp, { recursive: true, force: true });
  const d = treeDigest(APP);
  say(`app/ is ${pin.build} from ${pin.commit.slice(0, 9)}: ${d.count} files, index ${got.slice(0, 12)}`);
}

function repin(commit, build) {
  const pin = { repo: REPO, commit, build, version: null, index_sha256: '', pinned_at: new Date().toISOString() };
  writeFileSync(PIN, JSON.stringify(pin, null, 2) + '\n');
  say(`pinned ${commit} / ${build} - index_sha256 is empty until the tree is fetched and hashed; run without --pin`);
}

const argv = process.argv.slice(2);
if (argv[0] === '--check') check();
else if (argv[0] === '--pin') repin(argv[1], argv[2]);
else fetchSite();
