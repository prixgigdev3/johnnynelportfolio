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

There is nothing to install: the site has no packages, only Node 18 or newer.

## Put it on Replit

1. In Replit, choose Create App, then Import from GitHub, and pick this repository.
2. Press Run. It runs `npm start` on port 5000 and opens the site in Preview.
3. Press Publish. `.replit` already sets it up: Cloud Run, build `node build.mjs`, run `node server.mjs`.
4. In the deployment's settings, choose Link a domain, enter `johnnynel.com` and add the DNS records Replit shows at the place where the domain is registered.
5. Once the domain works, add `https://johnnynel.com/sitemap.xml` in Google Search Console.

To bring later changes from GitHub into Replit, open the Git pane, press Pull, then deploy again.

Optional: add a Secret named `YOUTUBE_API_KEY` for fresh YouTube numbers (see below).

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
5. Optional fields: `slug`, `image` with `image_alt`, `cover`, `updated`, `keywords`, `seo_title`, `invite_title`, `invite`. `posts/_template.md` shows every designed section (stats, bars, steps, tables, videos, pictures and more).
   Pictures of any shape go in `src/assets/blog/<post slug>/`, each with alt text and an 800 pixel wide copy named `<name>-800.webp` for phones. An optional `<name>-phone.webp` can have a shape of its own.
   A YouTube video goes in with `:::video <its id>`. It must be listed in `data/videos.json` with its `publishedAt`.
6. Every post ends with the Scale Autonomously invite automatically.

The build writes the sitemap, RSS feed (`/blog/feed.xml`) and topic pages for you.

## Add a hub guide

A topic page such as `/blog/topic/ai-agents-for-business/` lists the topic's posts. To turn it into a complete guide, copy `hubs/_template.md` to `hubs/<topic>.md`, write it like a post and set `draft: false`. The page then shows the guide with its contents list, followed by a card for every post on the topic, and each of those posts links back to the guide.

## YouTube data

The brand kit and the home page read `data/channel.json` and `data/videos.json`. The copies in the repo are a saved snapshot.

To keep them live:

1. Make a free YouTube Data API key in Google Cloud (YouTube Data API v3).
2. Add it in Replit as a Secret named `YOUTUBE_API_KEY`.
3. Run `npm run refresh`, then rebuild. A scheduled deployment can run `npm run refresh && node build.mjs` daily.

A video with `"embeds": false` in `data/videos.json` can't play on other sites, so its picture opens YouTube instead. `npm run refresh` sets this by itself. To make such a video play on the page, turn on "Allow embedding" for it in YouTube Studio, then refresh.

If the key is missing or the call fails, the script keeps the saved data and the site still builds.

The brand kit lists videos with at least `brandKitMinViews` views (3,000, set in `site.config.json`).

## Settings

`site.config.json` holds the domain, enquiry email, Scale Autonomously link, paid call link and YouTube channel. Its `legal` part says where the eight Legal links in the footer go; their words and the small print are in `src/partials/foot.html`.

## What is where

| Folder | What it holds |
| --- | --- |
| `src/` | Pages, styles, scripts, fonts and pictures |
| `src/partials/` | Parts that every page shares, such as the footer |
| `posts/` | The blog posts, one Markdown file each |
| `hubs/` | The full guide for each topic, one Markdown file each |
| `data/` | The saved YouTube numbers and videos |
| `scripts/` | The site check and the YouTube refresh |
| `build.mjs`, `server.mjs` | Build the site and serve it |

`dist/` and `packed/` are made by the build, so they are not in the repository.
