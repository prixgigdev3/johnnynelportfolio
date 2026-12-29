---
title: The post's title, as it should show on Google
date: 2026-12-16
updated: Optional. The date you last changed the post, like 2026-12-20. Leave this line out if you haven't changed it.
topic: ai-agents-for-business
description: One or two sentences for the Google result, about 150 characters.
image: Optional. The post's main picture, like /assets/blog/your-post-slug/cover.webp. It shows under the title and when the post is shared. On the blog page the post's first slide is its cover; with no slides, this picture is used, and with neither the cover shows the title.
image_alt: Needed with image. What the picture shows, in plain words.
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

## Slides and pictures

Put an image on a line of its own, with alt text and an optional caption in quotes:

![What the slide shows, in plain words](/assets/blog/your-post-slug/slide-04.webp "An optional caption under the picture")

Save slides as /assets/blog/<post slug>/slide-<number>.webp, with a copy 800 pixels wide named slide-<number>-800.webp for phones, using the slide's number in its deck. Every word on a slide must also be in the text around it, because Google reads the text and not the picture. Until a slide is saved there, the review build shows a box in its place and the public build stops with an error.

## Quick answers

### A question people search for, as its own heading

A direct answer in one or two sentences. The questions under this heading become FAQ data for Google and AI answers.

Files that start with an underscore, like this one, are never published.
Delete the draft line, or set it to false, when the post is ready to go live.
The topic must be one of: ai-native-business, ai-agents-for-business, autonomous-business, ai-employees-and-automation, ai-tools-and-updates.
A post with no image uses its first slide as the picture when it's shared. Titles over 47 characters drop " | Johnny Nel" from the browser tab title, or set seo_title to choose it. A link to a blog post that isn't live yet shows as plain text until that post goes live.
Posts show "By Johnny Nel", breadcrumbs and the article data for Google by themselves, so they don't need writing in.
