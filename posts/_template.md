---
title: The post's title, as it should show on Google
date: 2026-12-16
updated: Optional. The date you last changed the post, like 2026-12-20. Leave this line out if you haven't changed it.
topic: ai-agents-for-business
description: One or two sentences for the Google result, about 150 characters.
image: Optional. The post's main picture, like /assets/blog/your-post-slug/cover.webp. It shows under the title and when the post is shared. On the blog page the post's first slide is its cover; with no slides, this picture is used, and with neither the cover shows the title.
image_alt: Needed with image. What the picture shows, in plain words.
cover: Optional. The picture for the blog page and for sharing, like /assets/blog/your-post-slug/cover.webp. Without it the first picture in the post is used, so set this when that one is tall or a plain chart. The other covers are about 2:1, for example 1464 x 722.
keywords: Optional. The main search phrases for this post, separated by commas.
draft: true
invite_title: Optional. A short heading for the Scale Autonomously invite at the end of this post, picking up where the guide stops. Leave both lines out to use the topic's own invite.
invite: Optional. One or two sentences under that heading. Name the Scale Autonomously community and say what to ask or post in there.
---

Start with the answer to what the reader searched for, in the first paragraph.

## A heading for each part

Write in plain paragraphs. **Bold**, *italics*, [links](https://example.com), lists and > quotes all work. A post with three or more ## headings gets a contents list at the top.

## Designed sections

Every word in these is real text on the page, so Google and AI search tools can read it. Use them in place of a slide whenever the slide is mostly numbers, dates or steps.

:::stats Optional title
- 80% | What the number means
- 27 hours | What this one means
:::

:::timeline Optional title
- 1948 to 1957 | What happened
- 2024 onwards | What happened next
:::

:::steps Optional title
1. The step | One sentence on how to do it
2. The next step | One sentence on how to do it
:::

:::takeaway The short answer
Two or three sentences that answer the post's question directly. AI search tools tend to quote this.
:::

:::callout Optional title
A lighter note box for a warning or an aside, written as normal paragraphs.
:::

Also available, each closed by a ::: line: :::cards (a grid of short cards), :::compare (two cards side by side, the first one green and the second red), :::bars (- **Label:** 88.1%, bar widths come from the numbers), :::flow (three steps in a row on desktop), :::checklist (ticked lines). List items can be written "Left | right" or "**Left:** right".

| Column | Column | Column |
| --- | --- | --- |
| Row name | A cell | A cell |

## Videos

One of Johnny's YouTube videos, by its id (the 11 characters after watch?v=). The line under it is optional: one or two plain sentences on what the video adds. They show under the video and go into the video data for search engines.

:::video 0hWIgxEdehQ
An optional line on what this video shows that the article doesn't.
:::

The title, length and date come from data/videos.json, so the video must be listed there with its publishedAt. If it isn't, the build leaves the video out and says so. Use one only where it covers the article's subject and still agrees with it, and place it by the part it belongs to. The picture loads as the reader gets near it, and the player loads when it's pressed. A video with "embeds": false opens on YouTube instead.

## Pictures: charts, screenshots, diagrams and slides

Put a picture on a line of its own, with alt text and an optional caption in quotes:

![What the picture shows, in plain words](/assets/blog/your-post-slug/hermes-vs-openclaw-cost.webp "An optional caption under the picture")

- Any shape works. A wide picture fills the column. One that's taller than it is wide stands in the middle of a white frame, no taller than the screen.
- Draw each picture in the look of the tool the article is about. The page's own fonts, sizes and colors stay the same on every article, and the frame around a picture is plain, so the picture can be light or dark.
- Alt text says what the picture shows, with the numbers or names that matter. The site check fails without it.
- Save it as WebP (or PNG, JPEG or SVG) in /assets/blog/<post slug>/, with a file name that says what it is. Make it about 1,464 pixels wide.
- A picture wider than 800 pixels needs a phone copy: the same picture 800 pixels wide, named <name>-800.webp. The site check fails without one.
- If the words in a wide chart get too small on a phone, draw a second version for phones in any shape and save it as <name>-phone.webp. Phones get that one by themselves.
- Slides are named slide-<number>.webp, using the slide's number in its deck.
- Every word in a picture must also be in the text around it, because Google reads the text and not the picture.
- Until a picture is saved there, the review build shows a box in its place and the public build stops with an error.

## A card for another post

:::read how-to-use-grok-bot
:::

Shows that post's cover, title and reading time as one link. Use the post's slug. If that post isn't live, the card is left out until it is. Links inside a sentence work as before and tell Google more, so use the card where a reader would stop to go deeper.

## Quick answers

### A question people search for, as its own heading

A direct answer in one or two sentences. The questions under this heading become FAQ data for Google and AI answers.

Files that start with an underscore, like this one, are never published.
Delete the draft line, or set it to false, when the post is ready to go live.
The topic must be one of: ai-for-beginners, ai-native-business, ai-agents-for-business, autonomous-business, ai-employees-and-automation, open-source-ai, ai-tools-and-updates.
A post with no image uses its first slide as the picture when it's shared. Titles over 47 characters drop " | Johnny Nel" from the browser tab title, or set seo_title to choose it. A link to a blog post that isn't live yet shows as plain text until that post goes live.
Posts show "By Johnny Nel", breadcrumbs and the article, picture and video data for Google by themselves, so they don't need writing in.
When a topic's full guide is live (see hubs/_template.md), every post on that topic links to it by itself, above Related posts.
