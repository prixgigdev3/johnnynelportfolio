# johnnynel.com

Johnny Nel's personal site: Home, Blog and Brand kit. Plain HTML, CSS and JavaScript, built by a small Node script with no dependencies.

## Run it

| Command | What it does |
| --- | --- |
| `npm start` | Builds the public site into `dist/` and serves it on port 3000 |
| `npm run review` | Builds the review version (draft posts and open copy notes shown in amber, hidden from search engines) and serves it |
| `npm run build` | Builds the public site only |
| `npm run check` | Checks `dist/` for broken links, missing alt text, leftover template text, dashes and open notes |
| `npm run refresh` | Pulls fresh YouTube numbers and videos (needs the key below) |

On Replit, the Run button runs `npm start`. Deployments build with `node build.mjs` and serve with `node server.mjs`.

## Add a blog post

1. Copy `posts/_template.md` to `posts/your-post-slug.md`. Files that start with `_` are never published.
2. Fill in the front matter:

```
---
title: What is an AI-native business?
date: 2026-12-16
topic: ai-native-business
description: One or two sentences for Google, 40 characters or more.
draft: true
---
```

3. `topic` must be one of: `ai-native-business`, `ai-agents-for-business`, `autonomous-business`, `ai-employees-and-automation`, `ai-tools-and-updates`.
4. While `draft: true` is set, the post shows only in `npm run review`. Set it to `draft: false`, or remove the line, to publish.
5. Optional fields: `slug`, `image` with `image_alt`, `updated`, `keywords`, `seo_title`, `invite_title`, `invite`. `posts/_template.md` shows every designed section (stats, bars, steps, tables, slides and more).
   Slides go in `src/assets/blog/<post slug>/slide-NN.webp`, with an 800 pixel wide copy named `slide-NN-800.webp` for phones.
6. Every post ends with the Scale Autonomously invite automatically.

The build writes the sitemap, RSS feed (`/blog/feed.xml`) and topic pages for you.

## YouTube data

The brand kit and the home page read `data/channel.json` and `data/videos.json`. The copies in the repo are a snapshot from 16 December 2026.

To keep them live:

1. Make a free YouTube Data API key in Google Cloud (YouTube Data API v3).
2. Add it in Replit as a Secret named `YOUTUBE_API_KEY`.
3. Run `npm run refresh`, then rebuild. A scheduled deployment can run `npm run refresh && node build.mjs` daily.

If the key is missing or the call fails, the script keeps the saved data and the site still builds.

The brand kit lists videos with at least `brandKitMinViews` views (3,000, set in `site.config.json`).

## Settings

`site.config.json` holds the domain, enquiry email, Scale Autonomously link, paid call link and YouTube channel. Its `legal` part says where the eight Legal links in the footer go; their words and the small print are in `src/partials/legal.html`.

## Copy still open

These items are marked in the review build and removed from the public build until confirmed:

- The near-bankruptcy and consulting part of the story
- A proof point for the story section
- YouTube Studio audience figures (only with Johnny's OK)
- Partnership steps 2 to 5, formats and lead time
- The 40% search figure in the brand kit

## Still to come

- Sculta 3D objects (the closing glasses object is a tilted image for now)
