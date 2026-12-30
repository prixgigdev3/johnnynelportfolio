#!/usr/bin/env node
// Refreshes data/channel.json and data/videos.json from YouTube's public data.
//
// Needs a free YouTube Data API key in the YOUTUBE_API_KEY environment variable
// (in Replit: Tools > Secrets). It reads public counts only: no sign-in, and no
// private YouTube Studio data. If YouTube can't be reached, the last saved
// numbers stay in place, so the site never shows a blank.
//
//   YOUTUBE_API_KEY=... node scripts/refresh-youtube.mjs && node build.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const KEY = process.env.YOUTUBE_API_KEY;
const API = 'https://www.googleapis.com/youtube/v3/';

if (!KEY) {
  console.log('No YOUTUBE_API_KEY set, so the saved numbers stay as they are.');
  process.exit(0);
}

async function get(endpoint, params) {
  const url = new URL(API + endpoint);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, v);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${endpoint}: HTTP ${res.status}`);
  return res.json();
}
const duration = (iso) => {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
  const h = +(m[1] || 0), min = +(m[2] || 0), s = +(m[3] || 0);
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(min)}:${pad(s)}` : `${min}:${pad(s)}`;
};

try {
  const ch = await get('channels', { part: 'statistics,contentDetails', id: site.channelId });
  const c = ch.items?.[0];
  if (!c) throw new Error('channel not found');
  const today = new Date().toISOString().slice(0, 10);

  const ids = [];
  let pageToken = '';
  do {
    const pl = await get('playlistItems', { part: 'contentDetails', playlistId: c.contentDetails.relatedPlaylists.uploads, maxResults: 50, ...(pageToken && { pageToken }) });
    for (const it of pl.items) ids.push(it.contentDetails.videoId);
    pageToken = pl.nextPageToken || '';
  } while (pageToken && ids.length < 2000);

  const videos = [];
  for (let i = 0; i < ids.length; i += 50) {
    const v = await get('videos', { part: 'snippet,statistics,contentDetails,status', id: ids.slice(i, i + 50).join(',') });
    for (const it of v.items) {
      const secs = (() => { const m = it.contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || []; return (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)); })();
      if (secs <= 180) continue; // leave Shorts out of the feeds
      videos.push({
        id: it.id, title: it.snippet.title, views: Number(it.statistics.viewCount || 0),
        length: duration(it.contentDetails.duration), publishedAt: it.snippet.publishedAt,
        ...(it.status?.embeddable === false && { embeds: false }), // build.mjs links these to YouTube
        ...(!it.snippet.thumbnails?.maxres && { thumb: 'hqdefault' }), // no large picture for this one
      });
    }
  }
  if (!videos.length) throw new Error('no videos came back');
  videos.sort((a, b) => b.views - a.views);

  fs.writeFileSync(path.join(ROOT, 'data/channel.json'), JSON.stringify({
    source: `YouTube public counts, ${today}`, updated: today, channelId: site.channelId, handle: '@johnnynelofficial',
    subscribers: Number(c.statistics.subscriberCount), views: Number(c.statistics.viewCount), videos: Number(c.statistics.videoCount),
  }, null, 1) + '\n');
  fs.writeFileSync(path.join(ROOT, 'data/videos.json'), JSON.stringify({ source: `YouTube public data, ${today}`, updated: today, videos }, null, 1) + '\n');
  console.log(`Saved ${videos.length} videos and the channel counts.`);
} catch (err) {
  console.error(`Couldn't refresh from YouTube (${err.message}), so the saved numbers stay as they are.`);
  process.exit(0);
}
