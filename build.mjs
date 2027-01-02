#!/usr/bin/env node
// Builds johnnynel.com from src/, posts/ and data/ into dist/.
// No dependencies: Node 18 or newer is all it needs.
//
//   node build.mjs            the public site
//   node build.mjs --review   the same site with the open copy questions shown
//
// Open questions are marked in the HTML with data-open="...". The public build
// removes every element that carries it, so nothing unconfirmed reaches Google.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist');
const REVIEW = process.argv.includes('--review');

const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const channel = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/channel.json'), 'utf8'));
const videoData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/videos.json'), 'utf8'));
const videos = videoData.videos;

const TOPICS = {
  'ai-for-beginners': { name: 'AI for beginners', blurb: 'How to use AI, how far to trust it and what it means for your work, in plain English.',
    inviteTitle: "New to all of this?",
    invite: "So was everybody in the Scale Autonomously community once. Tell us what you'd like AI to help you with, and we'll show you where to begin." },
  'ai-native-business': { name: 'AI native business', blurb: 'What an AI-native business is and how a business becomes one.',
    inviteTitle: "What would your business hand over first?",
    invite: "Bring one piece of work to the Scale Autonomously community and ask how other founders handed over theirs." },
  'ai-agents-for-business': { name: 'AI agents for business', blurb: 'Which AI agents are worth paying for, from tools I run in my own business.',
    inviteTitle: "Thinking of paying for another agent?",
    invite: "Tell us the job it's for first. Someone in the Scale Autonomously community may already do it with a tool you've got." },
  'autonomous-business': { name: 'Autonomous business', blurb: 'Running parts of a business with AI agents.',
    inviteTitle: "One human, a lot of agents",
    invite: "That's how I run my business, and you can ask me how any part of it works inside the Scale Autonomously community." },
  'ai-employees-and-automation': { name: 'AI employees and automation', blurb: 'Handing tasks and roles to AI agents and automation.',
    inviteTitle: "The handover is where it goes wrong",
    invite: "Write down how you do the job, post it in the Scale Autonomously community, and let another founder tell you which step you skipped." },
  'open-source-ai': { name: 'Open source AI', blurb: 'AI models you can download and run yourself, what your computer can handle, and when a paid plan is still better.',
    inviteTitle: "Thinking of running AI on your own computer?",
    invite: "Post your computer and the job you'd give it in the Scale Autonomously community, and ask what other owners are running on the same machine." },
  'ai-tools-and-updates': { name: 'AI tools and updates', blurb: 'What changed in the AI tools founders use, and whether it matters for your business.',
    inviteTitle: "Does this change anything for you?",
    invite: "Ask the founders in the Scale Autonomously community what they changed because of it, if anything." },
};

// ---------------------------------------------------------------- helpers --
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const short = (n) => {
  if (n >= 1e6) return { n: +(n / 1e6).toPrecision(3), u: 'M' };
  if (n >= 1e3) return { n: +(n / 1e3).toPrecision(3), u: 'K' };
  return { n, u: '' };
};
const shortText = (n) => { const s = short(n); return s.n + s.u; };
const fmtDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const write = (rel, content) => {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
};
const copyDir = (from, to, skip = () => false) => {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (skip(a, e)) continue;
    if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); copyDir(a, b, skip); }
    else fs.copyFileSync(a, b);
  }
};

// Removes every element that has a data-open attribute, with its contents.
function stripOpen(html) {
  const re = /<([a-zA-Z][\w-]*)\b[^>]*\sdata-open=("[^"]*"|'[^']*')[^>]*>/;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[1].toLowerCase();
    const start = m.index;
    let i = start + m[0].length, depth = 1;
    const open = new RegExp(`<${tag}\\b[^>]*>`, 'ig'), close = new RegExp(`</${tag}\\s*>`, 'ig');
    while (depth > 0) {
      open.lastIndex = i; close.lastIndex = i;
      const o = open.exec(html), c = close.exec(html);
      if (!c) throw new Error(`Unclosed <${tag} data-open> element`);
      if (o && o.index < c.index) { depth++; i = o.index + o[0].length; }
      else { depth--; i = c.index + c[0].length; }
    }
    html = html.slice(0, start) + html.slice(i);
  }
  return html;
}

// ------------------------------------------------------------ image size --
// Reads width and height from a PNG, JPEG, WebP or SVG under src/, so every image
// in a post has its size set and the page doesn't jump while it loads.
function imgSize(src) {
  if (!src.startsWith('/')) return null;
  const f = path.join(SRC, src.split('?')[0]);
  if (!fs.existsSync(f)) return null;
  const b = fs.readFileSync(f);
  if (f.endsWith('.svg')) {
    const t = (b.toString('utf8').match(/<svg\b[^>]*>/) || [''])[0], n = (k) => parseFloat((t.match(new RegExp(`\\s${k}="([\\d.]+)(?:px)?"`)) || [])[1]);
    const box = ((t.match(/\sviewBox="([^"]+)"/) || [])[1] || '').trim().split(/[\s,]+/).map(Number);
    const w = n('width') || box[2], h = n('height') || box[3];
    return w && h ? { w: Math.round(w), h: Math.round(h) } : null;
  }
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const t = b.toString('ascii', 12, 16);
    if (t === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (t === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (t === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 }; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  return null;
}
function figure(alt, src, caption, file, { hero = false } = {}) {
  if (!alt.trim()) throw new Error(`${file}: the image ${src} needs alt text that says what it shows`);
  const size = imgSize(src);
  if (!size && src.startsWith('/')) {
    if (!REVIEW) throw new Error(`${file}: the image ${src} isn't in src${src}`);
    return `<figure class="post-fig post-fig--missing"><div><b>Image to add</b>${esc(src)}<br>${esc(alt)}</div>${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}</figure>`;
  }
  const dims = size ? ` width="${size.w}" height="${size.h}"` : '';
  // A phone-sized copy next to the file (name-800.webp) is offered to small screens. A wide chart
  // can have a phone version of its own shape too (name-phone.webp), drawn with bigger words.
  const small = src.replace(/(\.\w+)$/, '-800$1'), phone = src.replace(/(\.\w+)$/, '-phone$1'), ps = src.startsWith('/') && imgSize(phone);
  const set = size && size.w > 800 && imgSize(small) ? ` srcset="${esc(small)} 800w, ${esc(src)} ${size.w}w" sizes="(max-width: 760px) 92vw, 40rem"` : '';
  const load = hero ? ' fetchpriority="high"' : ' loading="lazy"';
  const tag = `<img src="${esc(src)}"${set} alt="${esc(alt)}"${dims}${load} decoding="async">`;
  const img = ps ? `<picture><source media="(max-width: 760px)" srcset="${esc(phone)}" width="${ps.w}" height="${ps.h}">${tag}</picture>` : tag;
  // A picture taller than it is wide stands in the middle of its frame, no taller than a screen.
  const tall = size && size.h > size.w * 1.15;
  // A tap opens the full-size picture, so its small text can be read on a phone.
  return `<figure class="post-fig${hero ? ' post-fig--hero' : ''}${tall ? ' post-fig--tall' : ''}${ps ? ' post-fig--phone' : ''}"${tall ? ` style="--ar:${(size.w / size.h).toFixed(4)}"` : ''}>${hero ? img : `<a class="post-fig__zoom" href="${esc(src)}" aria-label="Open the full-size image: ${esc(alt)}">${img}</a>`}${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}</figure>`;
}
// The pictures of an article as image data for search engines: address, size, alt text and caption.
const unesc = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function imagesOf(html) {
  return [...html.matchAll(/<figure class="post-fig(?! post-fig--missing)[^>]*>([\s\S]*?)<\/figure>/g)].map(([, f]) => {
    const t = f.match(/<img [^>]*>/)[0], at = (k) => unesc((t.match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1] || '');
    const cap = (f.match(/<figcaption>([\s\S]*?)<\/figcaption>/) || [])[1];
    return { src: at('src'), w: +at('width'), h: +at('height'), alt: at('alt'), caption: cap ? strip(cap) : '' };
  });
}

// ---------------------------------------------------------------- videos --
// A video plays on the page, unless YouTube's "Allow embedding" is off for it ("embeds": false
// in data/videos.json). Then the picture opens the video on YouTube instead of an error.
const playBox = (v, inside) => v.embeds === false
  ? `<a href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener" aria-label="Watch ${esc(v.title)} on YouTube">${inside}</a>`
  : `<button type="button" data-id="${esc(v.id)}" aria-label="Play ${esc(v.title)}">${inside}</button>`;
const playIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2.5v11l9-5.5z"/></svg>';
const byId = new Map(videos.map((v) => [v.id, v]));
// YouTube's large picture, or the smaller one that every video has ("thumb": "hqdefault").
const ytPic = (v) => `https://i.ytimg.com/vi/${v.id}/${v.thumb || 'maxresdefault'}.jpg`;
// One of Johnny's videos in an article. The title, date and length are YouTube's own, from
// data/videos.json. The picture loads as the reader gets near it, the player when it's pressed.
function videoFigure(id, note, file) {
  const v = byId.get(id);
  if (!v) { console.warn(`${file}: the video ${id} was left out, because it isn't in data/videos.json`); return ''; }
  if (!v.publishedAt) console.warn(`${file}: the video ${id} has no publishedAt in data/videos.json, so it has no video data for search engines`);
  const facts = [v.length, v.publishedAt && `published ${fmtDate(v.publishedAt.slice(0, 10))}`].filter(Boolean).join(', ');
  const set = v.thumb ? '' : ` srcset="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg 320w, ${esc(ytPic(v))} 1280w" sizes="(max-width: 760px) 100vw, 40rem"`;
  return `<figure class="post-video" data-video="${esc(v.id)}"><div class="yt">${playBox(v, `<img src="${esc(ytPic(v))}"${set} alt="${esc(v.title)}" width="1280" height="720" loading="lazy" decoding="async"><span class="yt__play glass">${playIcon}${v.embeds === false ? 'Watch on YouTube' : 'Play'}</span>`)}</div><figcaption><a href="https://www.youtube.com/watch?v=${esc(v.id)}" rel="noopener">${esc(v.title)}</a>${facts ? `<span>${facts}</span>` : ''}${note ? `<p>${note}</p>` : ''}</figcaption></figure>`;
}
// The same videos as data for search engines. A video that only opens on YouTube has none,
// because it can't be watched on the page.
const isoLength = (t) => { const p = String(t || '').split(':').map(Number), [s = 0, m = 0, h = 0] = p.reverse(); return `PT${h ? h + 'H' : ''}${m ? m + 'M' : ''}${s}S`; };
function videosOf(html, url) {
  return [...html.matchAll(/<figure class="post-video" data-video="([^"]+)">([\s\S]*?)<\/figure>/g)].map(([, id, f]) => {
    const v = byId.get(id), note = (f.match(/<p>([\s\S]*?)<\/p>/) || [])[1];
    if (v.embeds === false || !v.publishedAt) return null;
    return { '@type': 'VideoObject', '@id': `${url}#video-${v.id}`, name: v.title, description: note ? strip(note) : v.title,
      thumbnailUrl: [ytPic(v)], uploadDate: v.publishedAt, ...(v.length ? { duration: isoLength(v.length) } : {}),
      embedUrl: `https://www.youtube.com/embed/${v.id}`, url: `https://www.youtube.com/watch?v=${v.id}`, inLanguage: 'en' };
  }).filter(Boolean);
}
const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

// ---------------------------------------------------------------- markdown --
// A small Markdown converter for blog posts: headings, paragraphs, lists,
// quotes, code, images, links, bold and italics.
function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${src}" alt="${alt}" loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => {
    const ext = /^https?:\/\//.test(href) && !href.includes(new URL(site.url).host);
    return `<a href="${href}"${ext ? ' rel="noopener"' : ''}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return s;
}
function markdown(md, file = 'post') {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) {
      const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++; out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue;
    }
    // An image on a line of its own becomes a figure: ![alt text](/assets/blog/slug/file.webp "Caption")
    const fig = l.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (fig) { out.push(figure(fig[1], fig[2], fig[3], file)); i++; continue; }
    // A table: | head | head | then | --- | --- | then rows.
    if (l.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const head = cells(l); i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      out.push(`<div class="table-wrap table-wrap--c${Math.min(head.length, 5)}${rows.every((r) => strip(inline(r[0])).length <= 12) ? ' table-wrap--tight' : ''}" tabindex="0" role="region" aria-label="${esc(strip(inline(head.join(', '))))} table"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, k) => k === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    // Designed sections, written as real text (:::stats, :::timeline, :::steps, :::takeaway Title),
    // one of Johnny's videos (:::video its YouTube id) or a card for another post (:::read its slug).
    const dir = l.match(/^:::(stats|timeline|steps|takeaway|callout|cards|compare|bars|flow|checklist|video|read)\s*(.*)$/);
    if (dir) {
      const kind = dir[1], title = dir[2].trim(), buf = []; i++;
      while (i < lines.length && lines[i].trim() !== ':::') buf.push(lines[i++]);
      if (i >= lines.length) throw new Error(`${file}: the :::${kind} section needs a closing ::: line`);
      i++;
      if (kind === 'video') {
        const id = (title.match(/^(?:https:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=))?([\w-]{11})\b/) || [])[1];
        if (!id) throw new Error(`${file}: :::video needs a YouTube video id, like :::video 0hWIgxEdehQ`);
        out.push(videoFigure(id, inline(buf.join(' ').trim()), file)); continue;
      }
      if (kind === 'read') { out.push(`<!--read:${title.replace(/^\/?(?:blog\/)?|\/$/g, '')}-->`); continue; } // filled in once every post is known
      const items = buf.filter((x) => /^\s*([-*]|\d+\.)\s+/.test(x)).map((x) => x.replace(/^\s*([-*]|\d+\.)\s+/, '')).map((x) => {
        // An item is "left | right", "**Left:** right", "**Left.** right" or plain text.
        const k = x.indexOf(' | ');
        if (k >= 0) return [x.slice(0, k), x.slice(k + 3)];
        const b = x.match(/^\*\*(.+?)[:.]?\*\*[:.]?\s*(.*)$/);
        return b ? [b[1], b[2]] : [x, ''];
      });
      const head = title ? `<p class="post-block__title">${inline(title)}</p>` : '';
      if (kind === 'stats') out.push(`<div class="post-block post-stats">${head}<ul>${items.map(([a, b]) => `<li><strong>${inline(a)}</strong><span>${inline(b)}</span></li>`).join('')}</ul></div>`);
      if (kind === 'timeline') out.push(`<div class="post-block post-timeline">${head}<ol>${items.map(([a, b]) => `<li><span class="post-timeline__when">${inline(a)}</span><span>${inline(b)}</span></li>`).join('')}</ol></div>`);
      if (kind === 'steps') out.push(`<div class="post-block post-steps">${head}<ol>${items.map(([a, b]) => `<li><strong>${inline(a)}</strong>${b ? `<span>${inline(b)}</span>` : ''}</li>`).join('')}</ol></div>`);
      if (kind === 'cards') out.push(`<div class="post-block post-cards">${head}<ul>${items.map(([a, b]) => `<li>${b ? `<strong>${inline(a)}</strong><span>${inline(b)}</span>` : `<span>${inline(a)}</span>`}</li>`).join('')}</ul></div>`);
      if (kind === 'compare') out.push(`<div class="post-block post-compare">${head}<ul>${items.map(([a, b]) => `<li><strong>${inline(a)}</strong>${b ? `<span>${inline(b)}</span>` : ''}</li>`).join('')}</ul></div>`);
      if (kind === 'flow') out.push(`<div class="post-block post-flow">${head}<ol>${items.map(([a, b]) => `<li><strong>${inline(a)}</strong>${b ? `<span>${inline(b)}</span>` : ''}</li>`).join('')}</ol></div>`);
      if (kind === 'checklist') out.push(`<div class="post-block post-checklist">${head}<ul>${items.map(([a, b]) => `<li>${b ? `<strong>${inline(a)}</strong> ${inline(b)}` : inline(a)}</li>`).join('')}</ul></div>`);
      if (kind === 'bars') {
        const nums = items.map(([, b]) => parseFloat(String(b).replace(/,/g, '')) || 0);
        const pct = items.every(([, b]) => /%\s*$/.test(b));
        const max = pct ? 100 : Math.max(...nums, 1);
        out.push(`<div class="post-block post-bars">${head}<ul>${items.map(([a, b], k) => `<li><span class="post-bars__label">${inline(a)}</span><span class="post-bars__track"><span class="post-bars__fill" style="width:${Math.max(2, Math.min(100, nums[k] / max * 100)).toFixed(1)}%"></span></span><span class="post-bars__value">${inline(b)}</span></li>`).join('')}</ul></div>`);
      }
      if (kind === 'callout') out.push(`<div class="post-block post-callout" role="note">${head}${markdown(buf.join('\n'), file)}</div>`);
      if (kind === 'takeaway') out.push(`<div class="post-block post-takeaway" role="note"><p class="post-block__title">${inline(title || 'The short answer')}</p>${markdown(buf.join('\n'), file)}</div>`);
      continue;
    }
    const h = l.match(/^(#{2,4})\s+(.*)$/);
    if (h) {
      const lvl = h[1].length, text = h[2].trim();
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      out.push(`<h${lvl} id="${id}">${inline(text)}</h${lvl}>`); i++; continue;
    }
    if (/^---+$/.test(l.trim())) { out.push('<hr>'); i++; continue; }
    if (l.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(buf.join(' '))}</p></blockquote>`); continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ordered = /^\s*\d+\./.test(l);
      const buf = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''));
      const t = ordered ? 'ol' : 'ul';
      out.push(`<${t}>${buf.map((x) => `<li>${inline(x)}</li>`).join('')}</${t}>`); continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4}\s|```|>|\s*([-*]|\d+\.)\s+|:::|\s*\||\s*!\[)/.test(lines[i])) buf.push(lines[i++]);
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('\n');
}
function frontMatter(raw, file) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: a post must start with front matter between --- lines`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  return { meta, body: m[2] };
}

// ------------------------------------------------------------------- posts --
// Posts live in posts/, one file each. A hub guide lives in hubs/<topic>.md and fills that topic's page.
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);
function readAll(dir, need) {
  const at = path.join(ROOT, dir);
  if (!fs.existsSync(at)) return [];
  return fs.readdirSync(at).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => {
    const { meta, body } = frontMatter(fs.readFileSync(path.join(at, f), 'utf8'), f), name = `${dir}/${f}`;
    if (dir === 'hubs') meta.topic = f.replace(/\.md$/, '');
    for (const k of need) if (!meta[k]) throw new Error(`${name}: missing "${k}"`);
    if (!TOPICS[meta.topic]) throw new Error(`${name}: ${dir === 'hubs' ? 'the file name' : 'topic'} must be one of ${Object.keys(TOPICS).join(', ')}`);
    if (!isDay(meta.date)) throw new Error(`${name}: date must look like 2026-12-16`);
    if (meta.updated && !isDay(meta.updated)) throw new Error(`${name}: updated must look like 2026-12-16`);
    if (meta.image && !meta.image_alt) throw new Error(`${name}: add image_alt to say what the main image shows`);
    if (meta.cover && !imgSize(meta.cover)) throw new Error(`${name}: the cover ${meta.cover} isn't in src${meta.cover}`);
    const words = body.replace(/^:::.*$/gm, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').split(/\s+/).filter(Boolean).length;
    const html = markdown(body, name), pictures = imagesOf(html), images = pictures.map((x) => x.src);
    return { ...meta, slug: dir === 'hubs' ? `topic/${meta.topic}` : meta.slug || f.replace(/\.md$/, ''), file: f, name, draft: meta.draft === 'true', html, words, pictures, images, shareImage: meta.cover || meta.image || images[0],
      shareAlt: esc((meta.cover ? pictures.find((x) => x.src === meta.cover)?.alt || meta.cover_alt : meta.image ? meta.image_alt : pictures[0]?.alt) || meta.title) };
  }).filter((p) => REVIEW || !p.draft);
}
const posts = readAll('posts', ['title', 'date', 'topic', 'description']).sort((a, b) => b.date.localeCompare(a.date));
const hubs = Object.fromEntries(readAll('hubs', ['title', 'date', 'description']).map((h) => [h.topic, h]));

// A link to a blog post that isn't live yet keeps its words and loses the link,
// so a batch of posts can go live without dead links.
{
  const live = new Set(posts.map((p) => p.slug));
  for (const p of [...posts, ...Object.values(hubs)]) p.html = p.html.replace(/<a href="\/blog\/([a-z0-9-]+)\/(#[^"]*)?">([\s\S]*?)<\/a>/g, (m, slug, hash, text) => {
    if (live.has(slug)) return m;
    console.warn(`${p.name}: the link to /blog/${slug}/ was left as plain text, because that post isn't live`);
    return text;
  });
}

// ------------------------------------------------------------------ blocks --
const vars = {
  ...Object.fromEntries(Object.entries(site.legal).map(([k, url]) => ['legal_' + k, url])),
  site_url: site.url, email: site.email, skool_url: site.skoolUrl, call_url: site.callUrl,
  youtube_url: site.youtubeUrl, year: String(new Date().getFullYear()),
};

function videoCard(v, { lazy = true, cls = 'vcard' } = {}) {
  const views = shortText(v.views);
  return `<article class="${cls}">
  <div class="yt">${playBox(v, `
    <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" width="480" height="360"${lazy ? ' loading="lazy"' : ''}>
    <span class="yt__play glass">${playIcon}Play</span><span class="yt__views glass">${views} views</span>
  `)}</div>
  <h3><a class="text-link" href="https://www.youtube.com/watch?v=${esc(v.id)}" rel="noopener" style="text-decoration:none">${esc(v.title)}</a></h3>
  <p>${v.views.toLocaleString('en-US')} views${v.length ? ` · ${esc(v.length)}` : ''}</p>
</article>`;
}
const byNewest = [...videos].sort((a, b) => (b.publishedAt && a.publishedAt) ? b.publishedAt.localeCompare(a.publishedAt) : (a.ageDays ?? 1e9) - (b.ageDays ?? 1e9));
const brandVideos = videos.filter((v) => v.views >= site.brandKitMinViews).sort((a, b) => b.views - a.views);
const topVideo = [...videos].sort((a, b) => b.views - a.views)[0];

function postList(list) {
  if (!list.length) return `<p class="empty-note">The first posts are on their way.</p>`;
  return `<ul class="posts">${list.map((p) => `<li class="post-row"><a href="/blog/${p.slug}/">
    <time datetime="${p.date}">${fmtDate(p.date)}</time>
    <span class="h3">${esc(p.title)}${p.draft ? ' <small data-open="Draft, not on the public site">(draft)</small>' : ''}</span>
    <span class="topic">${esc(TOPICS[p.topic].name)}</span></a></li>`).join('')}</ul>`;
}

const statTiles = (items, cls) => items.map(([n, label, count]) => {
  const s = short(n);
  const num = count ? `<b><span data-sc-count="0 ${s.n}">${s.n}</span>${s.u}</b>` : `<b>${s.n}${s.u}</b>`;
  return `<li class="${cls} glass">${num}<span>${label}</span></li>`;
}).join('');

const personLd = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Person', name: 'Johnny Nel', url: site.url + '/',
  image: site.url + '/assets/og.jpg', jobTitle: 'Founder',
  description: 'Johnny Nel runs his business on AI agents and tells founders which ones are worth the money.',
  sameAs: [site.youtubeUrl, site.skoolUrl],
  memberOf: { '@type': 'Organization', name: 'Scale Autonomously', url: site.skoolUrl },
});


// Brands that reached out (Brand kit). The real list lives in data/brands-public.json,
// which is only added once Johnny has confirmed which brands may be shown. Until then
// the strip shows numbered stand-in tiles, so no brand name or logo goes public early.
const brandsFile = path.join(path.dirname(new URL(import.meta.url).pathname), 'data', 'brands-public.json');
const brandsPublic = fs.existsSync(brandsFile) ? JSON.parse(fs.readFileSync(brandsFile, 'utf8')) : null;
function brandTile(b) {
  if (!b.logo) return `<li class="brand-tile brand-tile--stand-in" aria-hidden="true"><span>Logo ${b.n}</span></li>`;
  // Even out how big each logo looks: wide wordmarks get less height, symbols more,
  // sized from the logo's own drawn area (empty margins in the file are cut off).
  const [x0, y0, x1, y1] = b.box || [0, 0, 1, 1];
  const ar = b.ar || 3;
  const A = ar * (x1 - x0) / (y1 - y0);
  let ch = Math.min(2.3, Math.max(1.05, 2.4 * Math.pow(A, -0.55)));
  let cw = ch * A;
  if (cw > 9.5) { cw = 9.5; ch = cw / A; }
  const iw = cw / (x1 - x0), ih = ch / (y1 - y0);
  const r = n => +n.toFixed(3);
  const st = `--cw:${r(cw)};--ch:${r(ch)};--iw:${r(iw)};--ih:${r(ih)};--ix:${r(-x0 * iw)};--iy:${r(-y0 * ih)}`;
  return `<li class="brand-logo" style="${st}"><span><img src="/assets/brands/${esc(b.logo)}" alt="${esc(b.name)}" loading="lazy" decoding="async"></span></li>`;
}
function brandStrip() {
  const list = brandsPublic || Array.from({ length: 24 }, (_, i) => ({ n: i + 1 }));
  const half = Math.ceil(list.length / 2);
  const rows = [list.slice(0, half), list.slice(half)];
  return rows.map((row, i) => {
    const tiles = row.map(brandTile).join('');
    const dup = row.map(brandTile).join('').replace(/<li class="(brand-[a-z-]+[^"]*)"/g, '<li class="$1" aria-hidden="true"').replace(/ alt="[^"]*"/g, ' alt=""');
    return `<div class="brand-row${i ? ' brand-row--back' : ''}"><ul class="brand-track">${tiles}${dup}</ul></div>`;
  }).join('\n');
}

// YouTube channel layout for the Brand kit page (Johnny, Dec 23: "make it almost a duplicate").
const ytAvatar = 'https://yt3.googleusercontent.com/Nwi0yZ5F7428_uqxyOnwUOdELE0iNbGoGm4ybEBnwjuXfkeyLFQj_WdsGpQsiHYEDIS3dVB7KzQ=s900-c-k-c0x00ffffff-no-rj';
// YouTube sends the same photo in any size: small ones for the round picture, sharp up to three dots per point.
const ytAvatarSet = [240, 480, 900].map((n) => `${ytAvatar.replace('=s900-', `=s${n}-`)} ${n}w`).join(', ');
// The strip YouTube shows (middle 424 rows of the 2560x1440 banner, full width). Phones get the 800 and 1280 wide copies; remake them if the banner changes. Full banner: portfolio/images/kit-banner-original.jpg.
const ytBanner = '/assets/kit-banner-strip.webp';
const icoSubs = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm8 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-4a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM9 13c-3.3 0-7 1.6-7 4.5V20h14v-2.5C16 14.6 12.3 13 9 13Zm5 5H4v-.5c0-1.3 2.6-2.5 5-2.5s5 1.2 5 2.5v.5Zm3-5c-.6 0-1.2.1-1.8.2.9.8 1.6 1.9 1.8 3.3H22v-.9c0-1.6-2.4-2.6-5-2.6Z"/></svg>';
const icoVids = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5v14h18V5H3Zm16 12H5V7h14v10Zm-9-8v6l5-3-5-3Z"/></svg>';
const icoLink = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 7.6 16 6a4 4 0 1 1 5.7 5.7l-3 3a4 4 0 0 1-5.6 0l1.4-1.4a2 2 0 0 0 2.8 0l3-3A2 2 0 1 0 17.4 7.5l-1.6 1.5-1.4-1.4Zm-4.8 8.8L8 18a2 2 0 1 1-2.8-2.8l3-3a2 2 0 0 1 2.8 0l1.4-1.4a4 4 0 0 0-5.6 0l-3 3A4 4 0 1 0 9.4 19.4l1.6-1.6-1.4-1.4Z"/><path d="m8.5 14.1 5.6-5.6 1.4 1.4-5.6 5.6z"/></svg>';
const icoMail = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5v14h18V5H3Zm16 2v.5l-7 4.4-7-4.4V7h14ZM5 17V9.9l7 4.4 7-4.4V17H5Z"/></svg>';
function ytShelfCard(v) {
  return `<li class="ytl-card"><div class="yt">${playBox(v, `
    <img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" width="320" height="180" loading="lazy">
    ${v.length ? `<span class="ytl-time">${esc(v.length)}</span>` : ''}`)}</div>
    <h3><a href="https://www.youtube.com/watch?v=${esc(v.id)}" rel="noopener">${esc(v.title)}</a></h3>
    <p><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>${shortText(v.views)}</p></li>`;
}

// Outline icons for the Brand kit: Google's Material Symbols (Apache 2.0, licence in src/icons/),
// the same family as the ones in YouTube Studio. YouTube's own icon files are not used.
const icon = (n) => fs.readFileSync(path.join(SRC, 'icons', n + '.svg'), 'utf8').trim().replace(/ width="48" height="48"/, '').replace('<svg ', '<svg aria-hidden="true" ');
// One of the glossy pieces in assets/kit (own 3D drawings).
const kitArt = (n, w, h, alt = '') => `<picture><source type="image/avif" srcset="/assets/kit/${n}.avif"><img src="/assets/kit/${n}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async"></picture>`;

const blocks = {
  'art-camera': kitArt('camera', 638, 493), 'art-advert': kitArt('advert', 611, 495), 'art-clapper': kitArt('clapper', 558, 692),
  'art-seasons': [1, 3, 6, 9, 12].map((n) => kitArt('cal' + n, 555, 605).replace('<picture>', `<picture data-cal="${n}"${n === 1 ? ' class="is-on"' : ''}>`)).join(''),
  'person-jsonld': `<script type="application/ld+json">${personLd}</script>`,
  'cover-stats': `<ul class="stats" data-sc-cue="0 2 0 0" aria-label="What I've built so far">${[
    ['29+', 'AI employees running my <span class="nb">one-person</span> business'],
    ['25B+', 'tokens of AI work spent building and testing my agents'],
    ['199+', 'founders helped through the Scale Autonomously community']]
    .map(([n, l]) => `<li class="stat"><b>${n}</b><span>${l}</span></li>`).join('')}</ul>`,
  'kit-stats': `<ul class="kit-stats" aria-label="YouTube channel">${statTiles([
    [channel.subscribers, 'YouTube subscribers', 1], [channel.views, 'total views', 1], [channel.videos, 'videos', 1],
    [topVideo.views, 'views on my top video', 1], [brandVideos.length, `videos past ${site.brandKitMinViews.toLocaleString('en-US')} views`, 1]], 'kit-stat')}</ul>
    <p class="kit-source">From YouTube's public counts, last updated ${fmtDate(channel.updated)}.</p>`,
  'latest-videos': byNewest.slice(0, 3).map((v) => videoCard(v)).join('\n'),
  'kit-channel': `<div class="yt-channel">
    <img class="yt-channel__avatar" src="/assets/footer/johnny.webp" alt="" width="624" height="1189">
    <div class="yt-channel__meta"><p class="yt-channel__name">Johnny Nel</p>
    <p class="yt-channel__line"><span>${esc(channel.handle)}</span><span>${shortText(channel.subscribers)} subscribers</span><span>${channel.videos} videos</span></p></div></div>`,
  'kit-brands': brandStrip(),
  'kit-yt-avatar': ytAvatar,
  'kit-yt-avatar-set': ytAvatarSet,
  'kit-yt-banner': ytBanner,
  'kit-yt-subs': `${icoSubs}<span>${shortText(channel.subscribers).replace('K','K')}</span>`,
  'kit-yt-vids': `${icoVids}<span>${channel.videos}</span>`,
  'kit-yt-handle': esc(channel.handle),
  'kit-ico-link': icoLink,
  'kit-ico-mail': icoMail,
  'kit-yt-top': `<div class="yt">${playBox(topVideo, `
    <img src="https://i.ytimg.com/vi/${esc(topVideo.id)}/maxresdefault.jpg" alt="" width="1280" height="720" fetchpriority="high">${topVideo.length ? `<span class="ytl-time">${esc(topVideo.length)}</span>` : ''}`)}</div>`,
  'kit-yt-top-title': `<a href="https://www.youtube.com/watch?v=${esc(topVideo.id)}" rel="noopener">${esc(topVideo.title)}</a>`,
  'kit-yt-top-meta': `${topVideo.views.toLocaleString('en-US')} views`,
  'kit-yt-shelf': `<ul class="ytl-shelf">${brandVideos.map(ytShelfCard).join('')}</ul>`,
  'kit-yt-stats': `${shortText(channel.subscribers)} subscribers · ${shortText(channel.views)} total views · ${channel.videos} videos · ${brandVideos.length} videos past ${site.brandKitMinViews.toLocaleString('en-US')} views`,
  'kit-brands-count': brandsPublic ? String(brandsPublic.length) : '',
  'brand-videos': `<div class="vgrid">${brandVideos.map((v) => videoCard(v)).join('\n')}</div>`,
  'latest-posts': postList(posts.slice(0, 3)),
};

// ------------------------------------------------- pictures in the headings --
// Johnny, Dec 29: "When you actually talk about something, it shows it within the copy,
// especially with the heading." In any heading, {{pic:kind|words}} puts those words in a
// soft pill with their picture in front. One picture for one thing on every page:
// ai (the tools), agents (faces), work (job cards), me (Johnny), invite (an envelope).
// The words stay real text; the pictures are hidden from screen readers.
const picSvg = (box, inner) => `<svg viewBox="${box}">${inner}</svg>`;
const picFace = (n) => `<img src="/assets/agents/${n}.webp" width="128" height="128" alt="" decoding="async">`;
const picTick = (y, w, extra = '') => `<rect x="7.7" y="${y + .7}" width="6.6" height="6.6" rx="2" fill="none" stroke="#9fb0c9" stroke-width="1.4"/><g class="inpic__tick${extra}"><rect x="7" y="${y}" width="8" height="8" rx="2.6" fill="#0568c4"/><path d="m9 ${(y + 4.2).toFixed(1)} 1.5 1.5 2.7-3" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="18.5" y="${(y + 2.4).toFixed(1)}" width="${w}" height="3.2" rx="1.6" fill="#c3cfe2"/>`;
const PICS = {
  ai: ['tile', ['chatgpt', 'claude', 'gemini'].map((n) => fs.readFileSync(path.join(SRC, 'icons', `logo-${n}.svg`), 'utf8').trim())],
  agents: ['face', ['donna', 'herald', 'nova'].map(picFace)],
  work: ['card', [
    picSvg('0 0 40 52', '<rect width="40" height="52" fill="#ff8a1f"/><rect x="7" y="16" width="26" height="19" rx="3.4" fill="#fff"/><path d="m8.6 18.6 11.4 8.6 11.4-8.6" fill="none" stroke="#ff8a1f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
    picSvg('0 0 40 52', `<rect width="40" height="52" fill="#fff"/>${picTick(9, 14)}${picTick(22, 14)}${picTick(35, 10, ' inpic__tick--last')}`),
    picSvg('0 0 40 52', '<rect width="40" height="52" fill="#0b1428"/><rect class="inpic__bar" x="8" y="29" width="5.4" height="11" rx="1.8" fill="#3f8fe0"/><rect class="inpic__bar" x="17.3" y="21" width="5.4" height="19" rx="1.8" fill="#8cc0f5"/><rect class="inpic__bar" x="26.6" y="12" width="5.4" height="28" rx="1.8" fill="#ff8a1f"/>'),
  ]],
  me: ['face', ['<img src="/assets/pic/johnny.webp" width="192" height="192" alt="" decoding="async">']],
  invite: ['tile', ['<img src="/assets/pic/community.webp" width="144" height="144" alt="" decoding="async">',
    picSvg('0 0 55 40', '<rect width="55" height="40" fill="#fff"/><path d="M3 38 21 21M52 38 34 21" stroke="#c9d5e7" stroke-width="2" stroke-linecap="round"/><path d="M2 2.5 27.5 24 53 2.5" fill="#eef2f8" stroke="#8ea2c2" stroke-width="2.2" stroke-linejoin="round"/><circle cx="27.5" cy="22.5" r="5.8" fill="#ff8a1f"/>')]],
};
const pics = (html) => html.replace(/\{\{pic:(\w+)\|([^}]+)\}\}/g, (_, kind, words) => {
  if (!PICS[kind]) throw new Error(`Unknown picture ${kind}`);
  const [shape, set] = PICS[kind];
  return `<span class="inpic inpic--${shape} inpic--${kind}"><span class="inpic__set" aria-hidden="true">${set.map((x) => `<span class="inpic__p">${x}</span>`).join('')}</span>${words}</span>`;
});

// ------------------------------------------------------------------- pages --
const partial = (name) => fs.readFileSync(path.join(SRC, 'partials', name + '.html'), 'utf8').replace(/\n?<!--#include ([\w-]+)-->/g, (_, n) => '\n' + partial(n).trimEnd());
function render(html, page) {
  html = html.replace(/<!--#include ([\w-]+)-->/g, (_, n) => partial(n));
  html = html.replace(/<!--#block ([\w-]+)-->/g, (_, n) => {
    if (n.startsWith('ic-')) return icon(n.slice(3));
    if (!(n in blocks)) throw new Error(`Unknown block ${n}`);
    return blocks[n];
  });
  html = pics(html);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'Johnny Nel';
  const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const shareImage = page.og_image || '/assets/og.jpg';
  const size = imgSize(shareImage);
  const v = {
    ...vars, ...page, title, description,
    og_alt: page.og_image ? page.og_alt || title : 'Johnny Nel wearing orange glasses against a blue background',
    og_dimensions: size ? `<meta property="og:image:width" content="${size.w}">\n<meta property="og:image:height" content="${size.h}">` : '',
    canonical: site.url + page.path, og_type: page.og_type || 'website', og_image: shareImage,
    cur_home: page.nav === 'home' ? ' aria-current="page"' : '',
    cur_blog: page.nav === 'blog' ? ' aria-current="page"' : '',
    cur_kit: page.nav === 'kit' ? ' aria-current="page"' : '',
  };
  html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in v ? v[k] : m));
  html = html.replace('</head>', `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-61Y731WD2X"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-61Y731WD2X');
</script>
</head>`);
  const left = html.match(/\{\{\w+\}\}/);
  if (left) throw new Error(`Unfilled ${left[0]} on ${page.path}`);
  if (REVIEW) html = html.replace('<html lang="en">', '<html lang="en" class="review">');
  else html = stripOpen(html);
  // Leave out the scripts for parts a page doesn't have (the 3D ones pull in three.js).
  const only = { '/js/sunrise.js': 'class="cover"', '/js/wm-logo.js': 'id="work-with-me"', '/js/scenes.js': 'data-scene=', '/js/outcome.js': 'data-outcome', '/js/story.js': 'data-story', '/js/fan.js': 'data-fan', '/js/kit-pick.js': 'data-pick' };
  for (const [src, mark] of Object.entries(only)) if (!html.includes(mark)) html = html.replace(new RegExp(`<script[^>]*src="${src}"[^>]*></script>\\n?`), '');
  return html;
}

function shell({ title, description, body, nav, pathName, ogType, extraHead = '', close = 'close' }) {
  return `<!doctype html>
<html lang="en">
<head>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<!--#include head-->
${extraHead}
</head>
<body>
<span data-sc-progress></span>
<!--#include nav-->
<main id="main">
${body}
<!--#include ${close}-->
</main>
<!--#include scripts-->
</body>
</html>`;
}

const invite = (p) => `<aside class="invite" aria-label="Scale Autonomously">
  <h2 class="h2">${esc(p.invite_title || TOPICS[p.topic].inviteTitle)}</h2>
  <p>${esc(p.invite || TOPICS[p.topic].invite)}</p>
  <a class="button button--amber" href="${site.skoolUrl}" rel="noopener">Come and ask us</a>
</aside>`;

function topicLinks(current) {
  return `<ul class="topics">
  <li><a href="/blog/"${current ? '' : ' aria-current="page"'}>All posts</a></li>
  ${Object.entries(TOPICS).map(([slug, t]) => `<li><a href="/blog/topic/${slug}/"${current === slug ? ' aria-current="page"' : ''}>${esc(t.name)}</a></li>`).join('\n  ')}
</ul>`;
}
// Blog index laid out like newsletter issues (Johnny, Dec 23): every post, and the page itself,
// sends readers to the Scale Autonomously community, which is the only destination.
function issueList(list) {
  if (!list.length) return `<p class="empty-note">The first posts are on their way.</p>`;
  const total = posts.length;
  return `<ol class="issues">${list.map((p) => `<li class="issue"><a href="/blog/${p.slug}/">
    <span class="issue__no">No. ${String(total - posts.indexOf(p)).padStart(2, '0')}</span>
    <span class="issue__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span>${esc(TOPICS[p.topic].name)}</span><span>${Math.max(1, Math.round(p.words / 230))} min read</span></span>
    <span class="issue__title">${esc(p.title)}${p.draft ? ' <small data-open="Draft, not on the public site">(draft)</small>' : ''}</span>
    <span class="issue__desc">${esc(p.description)}</span></a></li>`).join('')}</ol>`;
}
const joinBar = `<aside class="join-bar" aria-label="Scale Autonomously">
  <p>Every guide here comes from my own business, and the setups behind them live in Scale Autonomously.</p>
  <a class="button button--amber" href="${site.skoolUrl}" rel="noopener">Join Scale Autonomously</a>
</aside>`;
// Blog page, "The Rundown" layout (Johnny's pick, Dec 25): a hero where every post's cover
// circles the headline and drops into its place in the grid as you scroll, then topic
// filters, search and the grid of covers. Titles and links are real text; the moving
// covers are copies drawn by /js/rundown.js and hidden from screen readers.
// The hero words live here so they are easy to swap.
const BLOG_HERO = {
  eyebrow: 'Free guides for founders',
  title: 'Know which {{pic:ai|AI}} to pay for and what {{pic:work|work}} to give it', // {{pic:…}} puts a picture in front of those words
  lede: 'If you\'re paying for AI and still babysitting it, start with one of these guides. I run my business with 29+ AI employees, so you get real prices and setups you can copy. When you get stuck, ask inside [the Scale Autonomously community], where I build this stuff live alongside other founders.', // words in [ ] become the link to the community
  button: 'Find my guide',
  second: 'Build with us',
};
// Each post's cover on the blog page is its first picture, edge to edge, at the picture's own
// shape. `cover` in the post picks another one, and a post with no picture gets its title as a cover.
const coverOf = (p) => {
  const n = posts.length - posts.indexOf(p);
  const full = p.cover || p.images[0] || p.image || '', fs = full && imgSize(full);
  const small = full ? full.replace(/(\.\w+)$/, '-800$1') : '', ss = small && imgSize(small);
  const img = ss ? small : full, size = ss || fs || null;
  return { n, img: size ? img : '', w: size ? size.w : 0, h: size ? size.h : 0, full: ss && fs && fs.w > ss.w ? full : '', fw: fs ? fs.w : 0 };
};
function coverGrid(list, { fly = false } = {}) {
  if (!list.length) return `<p class="empty-note">The first posts are on their way.</p>`;
  return `<ol class="rd-grid">${list.map((p) => {
    const c = coverOf(p), mins = Math.max(1, Math.round(p.words / 230));
    const q = `${p.title} ${p.description} ${TOPICS[p.topic].name}`.toLowerCase();
    const art = c.img
      ? `<span class="rd-cov" style="aspect-ratio:${c.w} / ${c.h}"${fly ? ` data-fly="${c.n}"` : ''}><img src="${esc(c.img)}"${c.full ? ` srcset="${esc(c.img)} ${c.w}w, ${esc(c.full)} ${c.fw}w" sizes="(max-width: 760px) 92vw, 27vw"` : ''} alt="" width="${c.w}" height="${c.h}" loading="lazy" decoding="async"></span>`
      : `<span class="rd-cov rd-cov--plain"${fly ? ` data-fly="${c.n}"` : ''}><b>${esc(p.title)}</b></span>`;
    return `<li data-t="${p.topic}" data-q="${esc(q)}"><a href="/blog/${p.slug}/">
    ${art}
    <h3 class="rd-title">${esc(p.title)}${p.draft ? ' <small data-open="Draft, not on the public site">(draft)</small>' : ''}</h3>
    <p class="rd-desc">${esc(p.description)}</p>
    <p class="rd-meta"><span class="rd-no">No. ${String(c.n).padStart(2, '0')}</span> ${esc(TOPICS[p.topic].name)}, ${mins} min read</p></a></li>`;
  }).join('\n')}</ol>`;
}
function rdPills(current) {
  return `<nav class="rd-pills" aria-label="Topics"><a class="glass${current ? ' on-light' : ''}" href="/blog/" data-t=""${current ? '' : ' aria-current="page"'}>All posts</a>${Object.entries(TOPICS).filter(([slug]) => hubs[slug] || posts.some((p) => p.topic === slug)).map(([slug, t]) => `<a class="glass${current === slug ? '' : ' on-light'}" href="/blog/topic/${slug}/" data-t="${slug}"${current === slug ? ' aria-current="page"' : ''}>${esc(t.name)}</a>`).join('')}</nav>`;
}
const rdBand = `<section class="rd-band"><div class="wrap"><h2>Which {{pic:work|job}} would you hand over first?</h2><p>I've had several founders tell me they don't know yet. I'd start with a boring one you can check in a minute. If you can't see which one that is, come into the Scale Autonomously community, tell us what fills your week, and we'll work it out with you.</p><a class="button button--amber" href="${site.skoolUrl}" rel="noopener">Let's pick the first job</a><figure class="rd-said"><blockquote>&ldquo;Johnny helped a ton. He brought my OpenClaw back to life when it was down for 2+ days.&rdquo;</blockquote><figcaption>Kevin Carter</figcaption></figure></div></section>`;
function blogIndex({ topic } = {}) {
  const list = topic ? posts.filter((p) => p.topic === topic) : posts;
  const t = topic && TOPICS[topic];
  if (t) return `<section class="rd rd--topic"><div class="wrap rd-head"><h1 class="h2">${esc(t.name)}</h1><p class="lede">${esc(t.blurb)}</p></div>
<div class="wrap rd-body"><h2 class="visually-hidden">Posts</h2>${rdPills(topic)}${coverGrid(list)}</div></section>${rdBand}`;
  return `<section class="rd" data-rundown>
<div class="rd-pin"><div class="rd-stage">
<div class="rd-hero"><div class="rd-say"><p class="rd-eye">${esc(BLOG_HERO.eyebrow)}</p><h1>${esc(BLOG_HERO.title)}</h1><p class="lede">${esc(BLOG_HERO.lede).replace(/\[(.+?)\]/, `<a href="${site.skoolUrl}" rel="noopener">$1</a>`)}</p><div class="rd-two"><a class="button button--amber" href="#guides">${esc(BLOG_HERO.button)}</a><a class="button rd-ghost" href="${site.skoolUrl}" rel="noopener">${esc(BLOG_HERO.second)}</a></div></div></div>
<div class="wrap rd-first" id="guides"><h2 class="visually-hidden">All posts</h2>${rdPills()}<div class="rd-tools" hidden><p class="rd-count" aria-live="polite">${list.length} posts</p><label class="glass on-light"><span class="visually-hidden">Search posts</span><input type="search" placeholder="Search posts" autocomplete="off"></label></div><ol class="rd-grid rd-grid--top"></ol></div>
</div></div>
<div class="wrap rd-body">${coverGrid(list, { fly: true })}<p class="rd-none" hidden>No posts match that. Try another word or topic.</p></div></section>${rdBand}
<script src="/js/rundown.js" defer></script>`;
}
// A card for another post inside an article or a guide (:::read its slug).
const minutes = (p) => Math.max(1, Math.round(p.words / 230));
function readCard(slug, from) {
  const p = posts.find((x) => x.slug === slug);
  if (!p) { console.warn(`${from}: the card for /blog/${slug}/ was left out, because that post isn't live`); return ''; }
  const c = coverOf(p);
  return `<a class="post-read" href="/blog/${p.slug}/">${c.img ? `<img src="${esc(c.img)}" alt="" width="${c.w}" height="${c.h}" loading="lazy" decoding="async">` : ''}<span><b>${esc(p.title)}</b><small>${esc(TOPICS[p.topic].name)}, ${minutes(p)} min read</small></span></a>`;
}
for (const p of [...posts, ...Object.values(hubs)]) p.html = p.html.replace(/<!--read:([^>]*?)-->/g, (_, slug) => readCard(slug, p.name));

function strip(h) { return h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); }
// Questions under a "Quick answers" or "FAQ" heading become FAQ data for search and AI answers.
function faqs(html) {
  const m = html.match(/<h2 id="[^"]*">(?:Quick answers|FAQ|Frequently asked questions)[^<]*<\/h2>([\s\S]*?)(?=<h2 |$)/i);
  if (!m) return [];
  return m[1].split(/(?=<h3 )/).map((part) => part.match(/^<h3 id="[^"]*">([\s\S]*?)<\/h3>([\s\S]*)$/)).filter(Boolean)
    .map(([, q, a]) => ({ q: strip(q), a: strip(a) })).filter((x) => x.a);
}
function toc(html, label = 'In this post') {
  const hs = [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)];
  if (hs.length < 3) return '';
  return `<nav class="toc" aria-label="${label}"><p class="toc__title">${label}</p><ol>${hs.map(([, id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav>`;
}
// ---------------------------------------------------------- structured data --
// What each page is, for search engines and AI answers. Every fact in it is on the page too.
const johnny = { '@type': 'Person', '@id': `${site.url}/#johnny`, name: 'Johnny Nel', url: site.url + '/', sameAs: [site.youtubeUrl] };
const topicUrl = (t) => `${site.url}/blog/topic/${t}/`;
const ldTag = (graph) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
const crumbsLd = (...trail) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', site.url + '/'], ['Blog', `${site.url}/blog/`], ...trail]
  .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const imageLd = (x) => ({ '@type': 'ImageObject', url: site.url + x.src, contentUrl: site.url + x.src, ...(x.w ? { width: x.w, height: x.h } : {}), ...(x.alt ? { description: x.alt } : {}), ...(x.caption ? { caption: x.caption } : {}) });
const listLd = (list) => ({ '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: `${site.url}/blog/${p.slug}/` })) });
function articleLd(p, type, url) {
  const vids = videosOf(p.html, url), qa = faqs(p.html), first = p.shareImage || '/assets/og.jpg', known = new Set(p.images);
  const size = imgSize(first), pics = [...(known.has(first) ? [] : [{ src: first, w: size?.w, h: size?.h, alt: first === p.image ? p.image_alt : '' }]), ...p.pictures];
  return [
    { '@type': type, '@id': `${url}#post`, headline: p.title, description: p.description,
      datePublished: p.date, dateModified: p.updated || p.date, mainEntityOfPage: url, inLanguage: 'en',
      author: johnny, publisher: johnny, image: pics.map(imageLd),
      wordCount: p.words, articleSection: TOPICS[p.topic].name, ...(p.keywords ? { keywords: p.keywords } : {}),
      ...(vids.length ? { video: vids.map((v) => ({ '@id': v['@id'] })) } : {}) },
    ...vids,
    ...(qa.length ? [{ '@type': 'FAQPage', mainEntity: qa.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }] : []),
  ];
}
function postPage(p) {
  const others = posts.filter((x) => x.slug !== p.slug);
  const related = [...others.filter((x) => x.topic === p.topic), ...others.filter((x) => x.topic !== p.topic)].slice(0, 3);
  const url = `${site.url}/blog/${p.slug}/`, topic = TOPICS[p.topic], hub = hubs[p.topic];
  const [post, ...rest] = articleLd(p, 'BlogPosting', url);
  if (hub) post.isPartOf = { '@type': 'Article', '@id': `${topicUrl(p.topic)}#post`, headline: hub.title, url: topicUrl(p.topic) };
  const ld = ldTag([post, crumbsLd([topic.name, topicUrl(p.topic)], [p.title, url]), ...rest]);
  const mins = minutes(p);
  // On a computer the contents list, the invite and the way to the topic's guide stand beside the
  // text and follow along (.post__side). On smaller screens the last two come after the text, so
  // both are in the page twice and the CSS shows one of each.
  const guide = hub ? `<a class="hub-link" href="/blog/topic/${p.topic}/"><span>The full guide</span><b>${esc(hub.title)}</b><span>${esc(hub.description)}</span></a>` : '';
  const hero = p.image ? figure(p.image_alt, p.image, '', `posts/${p.file}`, { hero: true }) : '';
  const body = `<article class="paper article post"><div class="wrap">
  <div class="hub__grid"><header class="post__head">
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blog/">Blog</a></li><li><a href="/blog/topic/${p.topic}/">${esc(topic.name)}</a></li></ol></nav>
  <h1>${esc(p.title)}</h1>
  <p class="article__meta"><span class="article__by">By <a href="/" rel="author">Johnny Nel</a></span><time datetime="${p.date}">${fmtDate(p.date)}</time>${p.updated && p.updated !== p.date ? `<span>Updated <time datetime="${p.updated}">${fmtDate(p.updated)}</time></span>` : ''}<a href="/blog/topic/${p.topic}/">${esc(topic.name)}</a><span>${mins} min read</span></p></header>
  ${hero}
  <div class="post__side">${toc(p.html)}${invite(p)}${guide}</div>
  <div class="hub__main"><div class="article__body">${p.html}</div>
  ${invite(p)}</div></div>
  ${guide}
  ${related.length ? `<nav class="related" aria-label="Related posts"><h2>Related posts</h2>${postList(related)}</nav>` : ''}
</div></article>`;
  return { body, ld };
}
// A topic's page once hubs/<topic>.md is live: a complete guide with its contents list beside
// it, then a card for every post on the topic. Each of those posts links back to it.
function hubPage(h) {
  const t = TOPICS[h.topic], url = topicUrl(h.topic), list = posts.filter((p) => p.topic === h.topic);
  const fan = h.image ? '' : list.map(coverOf).filter((c) => c.img).slice(0, 3);
  const [guide, ...rest] = articleLd(h, 'Article', url);
  if (list.length) guide.hasPart = list.map((p) => ({ '@id': `${site.url}/blog/${p.slug}/#post` }));
  const ld = ldTag([guide, crumbsLd([t.name, url]), ...(list.length ? [listLd(list)] : []), ...rest]);
  const body = `<article class="paper article hub"><div class="wrap">
  <header class="hub__head"><div>
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blog/">Blog</a></li></ol></nav>
  <h1>${esc(h.title)}</h1>
  ${h.intro ? `<p class="lede">${esc(h.intro)}</p>` : ''}
  <p class="article__meta"><span class="article__by">By <a href="/" rel="author">Johnny Nel</a></span><time datetime="${h.date}">${fmtDate(h.date)}</time>${h.updated && h.updated !== h.date ? `<span>Updated <time datetime="${h.updated}">${fmtDate(h.updated)}</time></span>` : ''}<span>${minutes(h)} min read</span></p>
  </div>${h.image ? figure(h.image_alt, h.image, '', h.name, { hero: true }) : fan.length ? `<div class="hub__fan" aria-hidden="true">${fan.map((c) => `<img src="${esc(c.img)}" alt="" width="${c.w}" height="${c.h}" decoding="async">`).join('')}</div>` : ''}</header>
  <div class="hub__grid">${toc(h.html, 'In this guide')}
  <div class="hub__main"><div class="article__body">${h.html}</div>
  ${invite(h)}</div></div>
</div></article>
${list.length ? `<section class="rd hub__posts"><div class="wrap rd-body"><h2 class="h2">More on ${esc(t.name)}</h2>${rdPills(h.topic)}${coverGrid(list)}</div></section>` : ''}`;
  return { body, ld };
}

// -------------------------------------------------------------------- build --
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(SRC, OUT, (a, e) => e.isDirectory() ? e.name === 'partials' || e.name === 'icons' : a.endsWith('.html'));

const pages = [
  { file: 'index.html', path: '/', nav: 'home' },
  { file: 'brand-kit/index.html', path: '/brand-kit/', nav: 'kit' },
];
const urls = [];
for (const p of pages) {
  write(p.file, render(fs.readFileSync(path.join(SRC, p.file), 'utf8'), p));
  urls.push({ loc: p.path, lastmod: channel.updated });
}

const BLOG = { title: 'Free AI guides for founders | Johnny Nel', description: 'Guides for founders on AI agents, AI-native businesses and automation, from a founder who runs his business on AI agents.' };
const blogLd = ldTag([{ '@type': 'Blog', '@id': `${site.url}/blog/#blog`, name: 'Johnny Nel blog', description: BLOG.description, url: `${site.url}/blog/`, inLanguage: 'en', author: johnny, publisher: johnny,
  blogPost: posts.filter((p) => !p.draft).map((p) => ({ '@type': 'BlogPosting', '@id': `${site.url}/blog/${p.slug}/#post`, headline: p.title, url: `${site.url}/blog/${p.slug}/`, datePublished: p.date, dateModified: p.updated || p.date, author: { '@id': johnny['@id'] }, ...(p.shareImage ? { image: site.url + p.shareImage } : {}) })) }, crumbsLd()]);
write('blog/index.html', render(shell({ ...BLOG, body: blogIndex(), close: 'close-blog', extraHead: blogLd }), { path: '/blog/', nav: 'blog' }));
urls.push({ loc: '/blog/', lastmod: posts[0]?.date || channel.updated });
const tabTitle = (p) => p.seo_title || (p.title.length > 47 ? p.title : `${p.title} | Johnny Nel`);
const articleHead = (p, ld) => `<meta property="article:published_time" content="${p.date}"><meta property="article:modified_time" content="${p.updated || p.date}"><meta property="article:author" content="Johnny Nel">${ld}`;
for (const [slug, t] of Object.entries(TOPICS)) {
  const h = hubs[slug], list = posts.filter((p) => p.topic === slug), at = { path: `/blog/topic/${slug}/`, nav: 'blog' }, file = `blog/topic/${slug}/index.html`;
  if (h) {
    const { body, ld } = hubPage(h);
    write(file, render(shell({ title: tabTitle(h), description: h.description, body, close: 'close-blog', extraHead: articleHead(h, ld) }), { ...at, og_type: 'article', og_image: h.shareImage || coverOf(list[0] || h).img, og_alt: h.shareImage && h.shareAlt }));
    if (!h.draft) urls.push({ loc: at.path, lastmod: h.updated || h.date, images: h.images });
    continue;
  }
  const ld = ldTag([{ '@type': 'CollectionPage', '@id': `${topicUrl(slug)}#page`, name: t.name, description: t.blurb, url: topicUrl(slug), inLanguage: 'en', isPartOf: { '@id': `${site.url}/blog/#blog` }, author: johnny, mainEntity: listLd(list) }, crumbsLd([t.name, topicUrl(slug)])]);
  // A topic with no posts and no guide has nothing to read yet, so search engines are asked to leave it out.
  write(file, render(shell({ title: `${t.name} | Johnny Nel`, description: t.blurb, body: blogIndex({ topic: slug }), close: 'close-blog', extraHead: list.length ? ld : '<meta name="robots" content="noindex">' }), at));
  if (list.length) urls.push({ loc: at.path, lastmod: list[0].date });
}
for (const p of posts) {
  const { body, ld } = postPage(p);
  const html = shell({ title: tabTitle(p), description: p.description, body, close: 'close-blog', extraHead: articleHead(p, ld) });
  write(`blog/${p.slug}/index.html`, render(html, { path: `/blog/${p.slug}/`, nav: 'blog', og_type: 'article', og_image: p.shareImage, og_alt: p.shareAlt }));
  if (!p.draft) urls.push({ loc: `/blog/${p.slug}/`, lastmod: p.updated || p.date, images: p.images });
}
write('404.html', render(shell({ title: 'Page not found | Johnny Nel', description: 'This page is not on johnnynel.com, so try the blog or the brand kit instead.', body: `<section class="paper blog-head" style="min-height:60svh"><div class="wrap"><h1 class="h2">That page isn't here</h1><p class="lede">It may have moved. The <a class="text-link" href="/blog/">blog</a> and the <a class="text-link" href="/brand-kit/">brand kit</a> are good places to start.</p></div></section>` }), { path: '/404.html' }).replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="canonical"'));

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map((u) => `  <url><loc>${site.url}${u.loc}</loc><lastmod>${u.lastmod}</lastmod>${(u.images || []).map((x) => `<image:image><image:loc>${site.url}${x}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', REVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
const pub = posts.filter((p) => !p.draft);
write('blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Johnny Nel</title><link>${site.url}/blog/</link><description>Guides for founders on AI agents and automation.</description>
${pub.map((p) => `<item><title>${esc(p.title)}</title><link>${site.url}/blog/${p.slug}/</link><guid>${site.url}/blog/${p.slug}/</guid><pubDate>${new Date(p.date + 'T08:00:00Z').toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>\n`);

// ---------------------------------------------------- versions and packing --
// Every file a page loads gets ?v= and a short code made from its contents, so
// a changed file has a new address and nobody is shown an old copy. The scripts
// and 3D models load one another by name, so they share one code.
// packed/ holds smaller copies of the text files and the list of codes, which
// server.mjs reads. It sits beside dist/, so it is never part of the site.
const PACKED = path.join(ROOT, 'packed');
const code = (...parts) => { const h = createHash('sha256'); for (const x of parts) h.update(x); return h.digest('hex').slice(0, 10); };
const all = fs.readdirSync(OUT, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => '/' + path.relative(OUT, path.join(e.parentPath ?? e.path, e.name)).split(path.sep).join('/')).sort();
const get = (u) => fs.readFileSync(path.join(OUT, u));
const v = {}, scripts = all.filter((u) => u.endsWith('.js') || u.startsWith('/assets/3d/'));
const shared = code(...scripts.flatMap((u) => [u, get(u)]));
const stamp = (u) => (v[u] ? `${u}?v=${v[u]}` : u);
for (const u of all) if (!/\.(html|css|xml|txt)$/.test(u)) v[u] = scripts.includes(u) ? shared : code(get(u));
for (const u of scripts.filter((x) => x.endsWith('.js'))) {
  const s = get(u).toString();
  // from './x.js' and import('./x.js'), but not import('./x.js' + V), which adds its own.
  const t = s.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.\.?\/[\w./-]+\.js)\2(?!\s*\+)/g, `$1$2$3?v=${shared}$2`);
  if (t !== s) write(u.slice(1), t);
}
for (const u of all.filter((x) => x.endsWith('.css'))) {
  write(u.slice(1), get(u).toString().replace(/url\((["']?)(\/[^)"'?#]+)\1\)/g, (_, q, x) => `url(${q}${stamp(x)}${q})`));
  v[u] = code(get(u));
}
for (const u of all.filter((x) => x.endsWith('.html'))) {
  write(u.slice(1), get(u).toString()
    .replace(/(\s(?:href|src|poster)=")(\/[^"?#]+)"/g, (_, a, x) => `${a}${stamp(x)}"`)
    .replace(/(\ssrcset=")([^"]*)"/g, (_, a, set) => `${a}${set.split(/,\s+/).map((x) => { const [f, ...w] = x.trim().split(/\s+/); return [stamp(f), ...w].join(' '); }).join(', ')}"`));
}
fs.rmSync(PACKED, { recursive: true, force: true });
fs.mkdirSync(PACKED);
fs.writeFileSync(path.join(PACKED, 'files.json'), JSON.stringify(Object.fromEntries(all.map((u) => [u, { tag: code(get(u)), v: v[u] }]))));
const gzip = promisify(zlib.gzip), brotli = promisify(zlib.brotliCompress);
await Promise.all(all.filter((u) => /\.(html|css|js|json|svg|xml|txt)$/.test(u)).map(async (u) => {
  const f = path.join(PACKED, u), body = get(u);
  if (body.length < 800) return;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const [g, b] = await Promise.all([gzip(body, { level: 9 }), brotli(body, { params: { [zlib.constants.BROTLI_PARAM_SIZE_HINT]: body.length } })]);
  fs.writeFileSync(f + '.gz', g); fs.writeFileSync(f + '.br', b);
}));

console.log(`Built ${REVIEW ? 'review' : 'public'} site: ${pages.length} pages, ${posts.length} posts${REVIEW ? ' (drafts included)' : ''}, ${brandVideos.length} brand kit videos.`);
