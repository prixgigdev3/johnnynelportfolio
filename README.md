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

**Standing instruction:** Every time the owner supplies articles for installation, complete the [blog release checklist](#blog-release-checklist) for **every article**, including every item in a batch. Do this without waiting for a separate SEO, metadata or verification request.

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

3. `topic` must be one of: `ai-for-beginners`, `ai-native-business`, `ai-agents-for-business`, `autonomous-business`, `ai-employees-and-automation`, `open-source-ai`, `ai-tools-and-updates`.
4. While `draft: true` is set, the post shows only in `npm run review`. Set it to `draft: false`, or remove the line, to publish.
5. Optional fields: `slug`, `image` with `image_alt`, `cover`, `updated`, `keywords`, `seo_title`, `invite_title`, `invite`. `posts/_template.md` shows every designed section (stats, bars, steps, tables, videos, pictures and more).
   Pictures of any shape go in `src/assets/blog/<post slug>/`, each with alt text and an 800 pixel wide copy named `<name>-800.webp` for phones. An optional `<name>-phone.webp` can have a shape of its own.
   A YouTube video goes in with `:::video <its id>`. It must be listed in `data/videos.json` with its `publishedAt`.
6. Every post ends with the Scale Autonomously invite automatically.

The build writes the sitemap, RSS feed (`/blog/feed.xml`) and topic pages for you.

## Add a hub guide

A topic page such as `/blog/topic/ai-agents-for-business/` lists the topic's posts. To turn it into a complete guide, copy `hubs/_template.md` to `hubs/<topic>.md`, write it like a post and set `draft: false`. The page then shows the guide with its contents list, followed by a card for every post on the topic, and each of those posts links back to the guide.

## Blog release checklist

Use the existing templates and shared partials. Preserve the author's voice, approved copy, site design, routes, functionality and dependencies. Do not rewrite substantive claims or publish drafts without approval.

### For each article

- [ ] **Install:** Check for an existing post before creating a new one. Use a unique, descriptive slug, the right topic, accurate dates and the intended draft status. Keep existing URLs stable when updating a post. Remove template instructions and placeholders.
- [ ] **SEO:** Identify the reader's main search question. Write a unique, accurate search title and meta description. Use `seo_title` when the search title should differ from the visible headline. Check one descriptive H1, logical headings, relevant internal links and the Scale Autonomously invitation.
- [ ] **Answer and AI search (AEO/GEO):** Make the answer clear in the opening paragraph. Keep key facts in readable HTML, not only in slides. Use meaningful subheadings, comparisons, steps and visible Q&A where useful. Check sources for claims, prices and benchmarks. Flag missing evidence or approval needs rather than inventing details.
- [ ] **Images and sharing:** Check the cover, slide order, mobile assets and descriptive alt text. Verify the rendered Open Graph and X/Twitter title, description, absolute image URL and image alt text. Check the image loads and its dimensions match. Prefer an article-specific image; verify the branded fallback when none is supplied.
- [ ] **Structured data:** Parse the generated JSON-LD. Check `BlogPosting` and `BreadcrumbList` against the visible page, including author, headline, dates, image, topic and URL. Only use `FAQPage` for matching visible questions and answers.
- [ ] **Discovery:** For public articles, verify `/blog/<slug>/` returns 200 with readable article text, one self-referencing HTTPS canonical, no `noindex` and no crawler block. Confirm inclusion in the blog, topic listing, site search, sitemap and RSS feed. Keep drafts out of all public outputs.

### Before handing off each batch

1. If reviewing drafts, use `npm run review` first. Finish with `npm run build` and then `npm run check` on the **public** build. Fix issues in source, rebuild and repeat the checks. The built-in check does not cover every item above.
2. Restart Preview with the public build. Inspect each new public article on desktop and mobile. Check links, media, search, topic filtering and the invitation. Verify draft-only articles in review mode instead.
3. Check **every generated HTML page**, including Home, Brand kit, Blog, topics, posts and 404, for the current SVG and PNG favicons, Apple Touch icon, correct page metadata, and exactly one copy each of the existing custom analytics and SiteBehaviour loaders. Confirm icon files load. Reuse the shared partials; do not reinstall scripts or redesign icons on each import. Preserve the 404 page's `noindex`.
4. Report article URLs and draft status, changed files, check results and any unresolved issues. Distinguish Preview from production. Publishing requires separate approval. After publication, verify live URLs and sitemap access, and check indexing in Google Search Console when available. Never report indexing, ranking or AI citations as confirmed from a successful build alone.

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
