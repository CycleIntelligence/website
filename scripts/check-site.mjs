#!/usr/bin/env node
// Pre-publish guard, run locally and in CI after the build, before the upload. Five jobs:
//   1. The address: public/CNAME agrees with SITE in site.config.mjs (none on github.io).
//   2. Isolation: no internal identifier reaches a repo whose output is public.
//   3. The privacy policy's claims about this website stay true of what is built
//      (no cookies, no analytics, no forms, no request to a third party).
//   4. Every internal link and asset resolves inside the build, under BASE: a missing
//      base prefix is the classic project-page bug (everything 404s once deployed).
//   5. A page still holding a [[placeholder]] carries the draft banner.
// src/ and public/ are always scanned, dist/ when it exists. scripts/ is never scanned:
// this file necessarily contains the deny-list itself.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { SITE, BASE } from '../site.config.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const SITE_HOST = new URL(SITE).host;
const PREFIX = BASE.replace(/\/+$/, ''); // '' for a root deploy, '/website' today
const failures = [];
const fail = (m) => failures.push(m);

function walk (dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === '.astro') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// Lowercased on lookup ('x.HTML'); '' covers extensionless files like CNAME.
const TEXT = new Set(['.astro', '.md', '.mdx', '.html', '.htm', '.css', '.js', '.mjs', '.cjs',
  '.ts', '.json', '.yml', '.yaml', '.txt', '.svg', '.xml', '.webmanifest', '.map', '']);
const readable = (f) => TEXT.has(extname(f).toLowerCase());

// ---------- 1. The address ----------
const onGithubIo = SITE_HOST.endsWith('.github.io');
for (const [label, dir] of [['public', join(ROOT, 'public')], ['build', join(ROOT, 'dist')]]) {
  if (!existsSync(dir)) continue;
  const path = join(dir, 'CNAME');
  if (onGithubIo) {
    if (existsSync(path)) fail(`${label}/CNAME exists but SITE is a github.io address (${SITE}). Remove it, or set SITE to the custom domain.`);
    continue;
  }
  if (!existsSync(path)) { fail(`${label}/CNAME is missing for the custom domain ${SITE_HOST}.`); continue; }
  const got = readFileSync(path, 'utf8').trim();
  if (got !== SITE_HOST) fail(`${label}/CNAME is "${got}", expected "${SITE_HOST}" (SITE in site.config.mjs).`);
}
if (!onGithubIo && PREFIX) fail(`SITE is a custom domain but BASE is "${BASE}"; a custom domain serves from the root, set BASE = '/'.`);

// ---------- 2. Isolation ----------
// Internal names that must never appear on the public site. Assembled from fragments
// so this file never itself contains a searchable internal identifier.
const DENY = [
  'dev-' + 'macro', 'back' + 'loop.dev', '_temp-' + 'cmd', 'test-' + 'accounts',
  'drbouchard-' + 'test', 'tbouchard-' + 'cycle-intelligence', 'claude-' + 'memory',
  'demo-' + 'session', 'app-web-' + 'dev', 'compliance-' + 'internal',
];
// Separators are stripped before matching, so "dev macro" and "dev_macro" are caught too.
const normalise = (t) => t.toLowerCase().replace(/[-_–—\s]+/g, '');
const ACCOUNT_ID = /\b\d{12}\b/; // a bare AWS account id
for (const root of [join(ROOT, 'src'), join(ROOT, 'public'), join(ROOT, 'dist')]) {
  for (const f of walk(root)) {
    if (!readable(f)) continue;
    const body = readFileSync(f, 'utf8');
    const flat = normalise(body);
    for (const needle of DENY) {
      if (flat.includes(normalise(needle))) fail(`isolation: "${needle}" found in ${relative(ROOT, f)}`);
    }
    if (ACCOUNT_ID.test(body)) fail(`isolation: a bare 12-digit number (possible AWS account id) in ${relative(ROOT, f)}`);
  }
}

const dist = join(ROOT, 'dist');
if (existsSync(dist)) {
  const files = walk(dist).filter(readable);
  const pages = files.filter((f) => /\.html?$/i.test(f));

  // ---------- 3. The privacy claims about this website ----------
  const TRACKERS = /googletagmanager|google-analytics|gtag\(|plausible\.io|matomo|segment\.(io|com)|hotjar|fathom|mixpanel|facebook\.net|posthog|sentry/i;
  for (const f of files) {
    const body = readFileSync(f, 'utf8');
    const where = relative(ROOT, f);
    if (TRACKERS.test(body)) fail(`privacy: analytics or tracker reference in ${where}`);
    if (/document\.cookie/.test(body)) fail(`privacy: document.cookie used in ${where}`);
    if (/<form[\s>]/i.test(body)) fail(`privacy: a <form> element in ${where}; the policy says there are none`);
    if (/http-equiv\s*=\s*["']?refresh/i.test(body)) fail(`privacy: a meta refresh in ${where}; it can hand the visitor to a third party`);
    // The site ships no JavaScript of its own; these reach the network without markup.
    for (const [re, what] of [
      [/\bfetch\s*\(/, 'fetch()'], [/XMLHttpRequest/, 'XMLHttpRequest'], [/new\s+WebSocket/, 'WebSocket'],
      [/navigator\.sendBeacon/, 'sendBeacon'], [/new\s+(?:Image|EventSource)\b/, 'Image()/EventSource'],
    ]) {
      if (re.test(body)) fail(`privacy: ${what} in ${where}; the policy says the site makes no requests`);
    }

    // What the browser actually fetches: CSS url()/@import, src-like attributes, and
    // <link href> (stylesheets, icons, preloads). An <a href> is a link the visitor may
    // follow, not a request, so links to the app or to Health Data Safe are fine.
    const fetched = [];
    for (const m of body.matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/gi)) fetched.push(m[1]);
    for (const m of body.matchAll(/@import\s+(?:url\()?\s*['"]([^'"]+)['"]/gi)) fetched.push(m[1]);
    for (const m of body.matchAll(/\b(?:src|srcset|action|poster|data)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
      fetched.push(m[1] ?? m[2] ?? m[3]);
    }
    for (const tag of body.matchAll(/<link\b[^>]*>/gi)) {
      const m = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(tag[0]);
      if (m) fetched.push(m[1] ?? m[2] ?? m[3]);
    }
    for (const m of body.matchAll(/xlink:href\s*=\s*["']([^"']+)["']/gi)) fetched.push(m[1]);
    for (const raw of fetched) {
      const m = /^(?:https?:)?\/\/([a-z0-9.-]+)/i.exec(raw.trim());
      if (m && m[1].toLowerCase() !== SITE_HOST) fail(`privacy: request to third-party host "${m[1]}" in ${where} (${raw.trim()})`);
    }
  }

  // ---------- 4. Internal links and assets resolve under BASE ----------
  const resolves = (p) => {
    const rel = decodeURIComponent(p.slice(PREFIX.length)).replace(/^\/+/, '').replace(/\/+$/, '');
    const target = join(dist, rel);
    return [target, join(target, 'index.html'), target + '.html'].some((t) => existsSync(t) && statSync(t).isFile());
  };
  for (const f of pages) {
    const body = readFileSync(f, 'utf8');
    for (const m of body.matchAll(/\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      let url = (m[1] ?? m[2]).trim();
      const abs = /^https?:\/\/([^/]+)(\/[^#?]*)?/i.exec(url);
      if (abs) {
        if (abs[1].toLowerCase() !== SITE_HOST) continue; // external link
        const p = abs[2] || '/';
        // Same host, outside BASE: another project page on github.io (the web app), external.
        if (PREFIX && p !== PREFIX && !p.startsWith(PREFIX + '/')) continue;
        url = p;
      }
      if (!url.startsWith('/') || url.startsWith('//')) continue; // anchors, mailto:, relative
      const path = url.split(/[?#]/)[0];
      if (PREFIX && path !== PREFIX && !path.startsWith(PREFIX + '/')) {
        fail(`links: ${relative(ROOT, f)} links to "${url}" without the base "${PREFIX}"; it would 404 once deployed`);
      } else if (!resolves(path)) {
        fail(`links: ${relative(ROOT, f)} links to "${url}", which is not in the build`);
      }
    }
  }

  // ---------- 5. Placeholders only on draft pages ----------
  for (const f of pages) {
    const body = readFileSync(f, 'utf8');
    const text = body.replace(/<p class="draft-banner"[\s\S]*?<\/p>/, '');
    if (/\[\[/.test(text) && !/class="draft-banner"/.test(body)) {
      fail(`drafts: ${relative(ROOT, f)} holds a [[placeholder]] but no draft banner (set \`draft: true\` in its frontmatter)`);
    }
  }
} else {
  console.log('note: dist/ absent, skipped the built-output checks (run after `npm run build`).');
}

if (failures.length) {
  console.error('\ncheck-site FAILED\n');
  for (const f of failures) console.error('  ✗ ' + f);
  console.error('');
  process.exit(1);
}
console.log('✓ check-site passed (address, isolation, privacy claims, links under base, drafts marked)');
