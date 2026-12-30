---
title: "How to build an AI second brain with Obsidian and Claude"
seo_title: "Obsidian second brain: set it up with Claude"
date: 2026-12-30
topic: ai-for-beginners
description: Build an AI second brain with Obsidian and Claude in an evening. What it costs, the three folders you need, the rules file to copy, and what to keep out.
keywords: obsidian second brain, ai second brain, claude second brain, obsidian claude, claude obsidian, how to connect claude to obsidian, llm wiki, is obsidian free, second brain app
draft: false
invite_title: What would you put in yours first?
invite: Share your folder list in the Scale Autonomously community, without the private parts, and see how other people keep theirs small enough to be useful.
---

An AI second brain is a folder of your own notes that an AI can read, search and keep tidy. The simplest good setup today is Obsidian for the notes, which is free, and Claude Cowork to work on them, which needs a paid Claude plan from $20 a month.

You save things in one place without sorting them. Claude files them, links them and answers your questions from them, and everything stays as plain text files on your own computer.

## What is a second brain?

It's a place outside your head for the things you'd otherwise forget, like the idea from the shower, what the accountant said, or why you chose that supplier. People have done this in notebooks for centuries. The trouble always starts after a month, because somebody has to keep the notes in order.

Andrej Karpathy, one of the best known AI researchers, [described the fix in April 2026](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). He lets the AI do the filing. In his words, "the tedious part of maintaining a knowledge base is not the reading or the thinking, it's the bookkeeping." People now call his way of doing it an LLM wiki, where LLM is short for large language model, the kind of AI behind Claude and ChatGPT.

![How an AI second brain works: you drop things into an inbox folder, Claude files and links them into notes, and you ask questions and get answers with the note they came from](/assets/blog/ai-second-brain/how-it-works.webp "You collect and ask, and the filing in between is Claude's job.")

## Why Obsidian and Claude?

Obsidian is a notes app that saves every note as a normal text file in a folder, which it calls a vault. That matters more than any feature, because an AI can read a folder of text files without any special link, and you can leave with your files whenever you like.

Claude is good at the other half. It can open the folder, read many notes at once, write new ones and tell you which note an answer came from. Since November 25, 2026 Obsidian also has [official connectors](https://obsidian.md/help/connectors) for Claude, ChatGPT, Grok Bot, Hermes and others, which teach each assistant how Obsidian's links and pages work.

| What you need | Cost |
| --- | --- |
| Obsidian on your computer | Free, also [for business use](https://obsidian.md/pricing) |
| Claude Pro, for Cowork | $20 a month |
| Obsidian Sync, if you want your notes on your phone | $5 a month, or $4 if you pay for the year |

If you don't have a paid plan yet, you can still build the folders and use them by hand. [Claude Pro vs Max vs Ultra](/blog/claude-pro-vs-max-vs-ultra/) explains what the $20 gets you.

## How do you set it up?

:::steps About an hour, start to finish
1. Install Obsidian | Get it from obsidian.md, choose "Create new vault" and give it a name you'll recognise.
2. Make three folders | Call them Inbox, Notes and Sources.
3. Add the rules file | Make a note called CLAUDE and paste in the text below.
4. Add the connector | In Claude, open the plugin directory, find Obsidian and add it.
5. Connect the folder | Open Cowork in the Claude desktop app, ask it to work on your notes and choose your vault when it asks for a folder.
6. Drop in ten things | Old notes, a few emails you copied, one long document. Don't sort them.
7. Ask it to file them | Say "File everything in my Inbox by the rules in CLAUDE", then read what it did.
:::

Claude can only reach the folders you connect, so connect the vault and nothing else. Keep the desktop app open while it works on your files.

![Three folders and one rules file: Inbox for anything new, Notes for what Claude writes and links, Sources for originals that never change, and CLAUDE for the rules](/assets/blog/ai-second-brain/three-folders.webp "Three folders are enough for the first year.")

This is the rules file. Change the words to suit you, and keep it this short.

```
This folder is my second brain.

Inbox: new things I drop in. Never leave anything here after filing.
Sources: originals. Read them, never change them.
Notes: your pages. One topic for each page, under 300 words.

When I say "file my inbox":
1. Read each item and move the original to Sources.
2. Add what's new to the right page in Notes, or start a page.
3. Link pages that belong together.
4. Write the source and the date under every fact.
5. Tell me in five lines what you did and what you weren't sure about.

Never delete anything. Never invent a fact. If two notes
disagree, show me both.
```

## Why should the notes stay short?

Because the AI reads them again every time. I looked at the logs of my own agents this year, and out of 9.08 billion tokens, which are the small pieces of text that an AI reads and writes, only about 1.16 billion were new. Seven out of every eight went on reading things they had already read.

So a page of 300 clear words is worth more than a page of 3,000. It's quicker, it uses less of your plan, and Claude is less likely to miss the line that matters.

![Out of 9.08 billion tokens my agents used, 1.16 billion were new and 7.9 billion were things they had read before](/assets/blog/ai-second-brain/rereading.webp "My own numbers, from November 2026. Short notes keep the second bar small.")

## What can you ask it?

:::cards
- **What did we decide?** "What did I agree with the printer in October, and which note says so?"
- **What's missing?** "I'm quoting for a kitchen on Monday. What do my notes say about the last three?"
- **What changed?** "Compare what I wrote about pricing in spring with what I wrote this month."
- **What should I do with this?** "Read this article and tell me which of my notes it disagrees with."
- **Tidy up.** "Find pages that say the same thing and show me how you'd join them."
:::

Always ask for the note behind an answer and open it now and then. An assistant can still get a detail wrong, even when the right one is in front of it, and [how accurate AI is](/blog/how-accurate-is-ai/) explains why.

## What should you keep out of it?

Obsidian's connectors [don't send anything by themselves](https://obsidian.md/help/connectors). But every note that Claude reads goes to Claude, so treat the vault as something you're showing to a company. Leave out passwords, card numbers, identity documents and other people's private details.

Look at one setting before you start. Claude only uses the chats on a personal plan for training [if you allow it](https://privacy.claude.com/en/articles/10023555-how-is-my-data-used-in-model-training), and you can check that in Settings, under privacy.

Then make a copy of the vault folder once a week. It's a normal folder, so copying it to a drive is enough, and it means that no mistake by you or the AI is final. If your notes can't leave your computer at all, you can point [a model that runs at home](/blog/local-ai-vs-cloud-ai/) at the same folder.

## Do you need Obsidian if Claude already has a memory?

They do different jobs. Claude's own memory keeps a short summary of you and your work, so it doesn't start from zero, and you don't have to look after it. A second brain holds the full story with the sources, you can read every page of it, and it still works if you move to another assistant.

If you only want Claude to know who you are, its memory is enough. Build the folder when you keep looking for things you know you wrote down.

:::takeaway The short answer
Install Obsidian, make three folders called Inbox, Notes and Sources, add a short rules file, and connect only that folder to Claude Cowork. Drop things in without sorting, let Claude file them once a week, and ask for the note behind every answer.
:::

:::read how-to-use-ai
:::

## Quick answers

### Is Obsidian free with Claude?

Obsidian is free, including for work. Claude Cowork, which works on the folder for you, needs a paid Claude plan from $20 a month.

### Is Obsidian useful for Claude?

Yes, because Obsidian keeps notes as text files that link to each other. Claude can read those without any conversion, and you can see and correct everything it writes.

### Can I use ChatGPT instead of Claude?

Yes. Obsidian has a connector in ChatGPT's plugin directory too, and the folders and the rules file stay the same. Name the file AGENTS instead of CLAUDE.

### What is an LLM wiki?

A set of linked notes that an AI writes and keeps up to date from the material you give it. It's the idea behind most AI second brains today.

### Is it safe to let an AI into my notes?

It's reasonably safe if you connect only that folder, keep secrets out of it and have a copy. [Are AI agents safe?](/blog/are-ai-agents-safe/) goes through the risks one by one.
