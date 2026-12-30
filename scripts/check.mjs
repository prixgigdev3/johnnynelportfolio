#!/usr/bin/env node
// Checks dist/ after a build: every link and image on the site points to a
// file that exists, nothing is left unfilled, open questions are out of the
// public build, structured data parses, and the copy has no em or en dashes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : files.push(f); } })(DIST);
const review = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').includes('class="review"');
const problems = [];
const titles = new Map(); // page title and heading -> the page that has it
for (const f of files.filter((x) => x.endsWith('.html'))) {
  const rel = '/' + path.relative(DIST, f);
  const html = fs.readFileSync(f, 'utf8');
  if (/\{\{\w+\}\}|<!--#(include|block)/.test(html)) problems.push(`${rel}: unfilled template text`);
  if (!review && /data-open=/.test(html)) problems.push(`${rel}: an open question is in the public build`);
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');
  if (/[–—]/.test(text)) problems.push(`${rel}: has an em or en dash in the copy`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { problems.push(`${rel}: structured data does not parse`); } }
  // The community is an invitation, never "free" (Johnny, Dec 30).
  const free = html.replace(/<[^>]+>/g, ' ').match(/[^.]{0,30}(?:free to join|join(?:ing)?(?: \w+){0,3} (?:for )?free\b|scale autonomously(?: community)?(?: is| for)? free\b|free (?:scale autonomously|community|skool))/i);
  if (free) problems.push(`${rel}: says the community is free ("${free[0].trim()}")`);
  // No two pages share a title or a main heading.
  for (const k of [html.match(/<title>([^<]*)/)?.[1], html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '')]) {
    const key = (k || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (key && titles.has(key) && titles.get(key) !== rel) problems.push(`${rel}: has the same title as ${titles.get(key)}`);
    titles.set(key, rel);
  }
  // srcset holds several files, each followed by its width.
  const refs = [...html.matchAll(/\s(?:href|src)="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) for (const part of m[1].split(',')) { const u = part.trim().split(/\s+/)[0]; if (u.startsWith('/')) refs.push(u.split(/[?#]/)[0]); }
  for (const ref of refs) {
    let target = path.join(DIST, ref);
    if (ref.endsWith('/')) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) problems.push(`${rel}: ${ref} does not exist`);
  }
  // A page's own files carry a version, so a changed file is never shown from an old copy.
  for (const m of html.matchAll(/\s(?:src|href|poster)="(\/(?:assets|css|js|vendor)\/[^"]*)"/g)) if (!/\?v=[0-9a-f]{10}$/.test(m[1])) problems.push(`${rel}: ${m[1]} has no version`);
  if (!/<title>[^<]{10,}<\/title>/.test(html)) problems.push(`${rel}: missing a title`);
  if (!/<meta name="description" content="[^"]{40,}"/.test(html)) problems.push(`${rel}: missing a description`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${rel}: should have exactly one h1`);
  for (const m of html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)) problems.push(`${rel}: an image has no alt text`);
  // An article's own pictures say what they show, and wide ones have a copy for phones.
  for (const [, f] of html.matchAll(/<figure class="post-fig(?! post-fig--missing)[^>]*>([\s\S]*?)<\/figure>/g)) {
    const img = f.match(/<img\b[^>]*>/)[0], at = (k) => (img.match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1] || '', src = at('src').split('?')[0];
    if (at('alt').trim().length < 12 || /\.(webp|png|jpe?g|svg|avif)$/i.test(at('alt').trim())) problems.push(`${rel}: the picture ${src} needs alt text that says what it shows`);
    if (!at('width') || !at('height')) problems.push(`${rel}: the picture ${src} has no size, so the page would jump`);
    if (+at('width') > 800 && !src.endsWith('.svg') && !at('srcset') && !/<source\b/.test(f)) problems.push(`${rel}: the picture ${src} has no phone copy (${src.replace(/(\.\w+)$/, '-800$1')})`);
  }
  // Every video that plays on a page has its data for search engines.
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
  for (const [, id, f] of html.matchAll(/<figure class="post-video" data-video="([^"]+)">([\s\S]*?)<\/figure>/g)) if (/<button\b/.test(f) && !ld.includes(`#video-${id}`)) problems.push(`${rel}: the video ${id} has no video data (add its publishedAt to data/videos.json)`);
}
for (const f of files.filter((x) => x.endsWith('.css'))) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/url\("?(\/[^")]+)"?\)/g)) if (!fs.existsSync(path.join(DIST, m[1].split('?')[0]))) problems.push(`${path.relative(DIST, f)}: ${m[1]} does not exist`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Checked ${files.length} files in the ${review ? 'review' : 'public'} build: no problems.`);
