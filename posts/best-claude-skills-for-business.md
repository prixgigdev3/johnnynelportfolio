---
title: "Best Claude skills for running a business"
date: 2026-12-30
topic: ai-employees-and-automation
description: The best Claude skills if you run a business and don't write code. Nine worth adding, what each one does, how to check a skill is safe and how to make your own.
keywords: best claude skills, claude skills, best claude skills for business, claude marketing skills, how to use claude skills
draft: false
invite_title: Written a skill that works?
invite: Post it in the Scale Autonomously community, tell us what it fixed, and ask to see how another founder wrote theirs.
---

The best Claude skills for a business owner are the four that come built in for Word, Excel, PowerPoint and PDF, the ready-made jobs in Claude for Small Business, and one that you write yourself about how you work. Most lists on Google are made for developers, so I've left the coding ones out.

A skill is a page of instructions that Claude reads when it needs it. You write down how a job is done once, and Claude does it that way every time without you explaining it again.

## Nine Claude skills worth adding

| Skill | What it does for you | Made by |
| --- | --- | --- |
| Word, Excel, PowerPoint and PDF | Makes and edits proper files you can send | Anthropic, built in |
| Monday brief | One page on money, sales and the week, with three things to do first | Anthropic, in the Small Business plugin |
| Invoice chase | Ranks late invoices and drafts a reminder for each | Anthropic, in the Small Business plugin |
| Lead triage | Scores new leads so you call the right one first | Anthropic, in the Small Business plugin |
| Proposal builder | Turns your notes into a proposal in your format | Anthropic, in the Small Business plugin |
| Copywriting and cold email | Drafts pages and outreach from what you know about your customer | Corey Haines, free and open source |
| Grill me | Interviews you about a plan before any work starts | Matt Pocock, free and open source |
| Humanizer | Takes the usual AI phrases out of a draft | blader on GitHub, free and open source |
| Write like me | Reads your past writing and matches it | You |

![Nine Claude skills for a business owner, grouped into files, money, sales, writing and thinking, with who made each one](/assets/blog/best-claude-skills-for-business/nine-skills.webp "Nine skills, grouped by the job they do.")

## Start with the four you already have

Claude can make Word documents, spreadsheets, presentations and PDFs, and it [uses those skills by itself](https://support.claude.com/en/articles/12512180-use-skills-in-claude) when you ask for a file. You only have to make sure that code execution and file creation is switched on in Settings, under Capabilities.

Ask for a finished file and say who will read it. "Make a one-page quote as a PDF for a customer who's comparing three suppliers" gets you much further than "help me with a quote".

## The ready-made jobs for money and sales

Anthropic's [Small Business plugin](https://academy.claude.com/tutorials/how-to-install-the-claude-for-small-business-plugin) is a set of more than 40 skills in one go, and it comes with the paid plans. I'd begin with the Monday brief and invoice chase, because both have an answer you can check in a minute.

Lead triage and proposal builder come next, once your customer list is in reasonable shape. There's a full walkthrough, with the setup and the first 30 days, in [Claude for Small Business](/blog/claude-for-small-business/).

## The best Claude skills for marketing

The set I'd look at is [Corey Haines's marketing skills](https://github.com/coreyhaines31/marketingskills), which has 53 of them under a free licence, for things like landing pages, cold email, pricing, SEO and ads. Don't add all 53. Every skill you switch on is one more thing for Claude to consider, so take the two that match this month's work.

They also ask what you sell, who you sell it to and why people choose you. If you've never written that down, do it first, since any of these skills will give you bland copy without it.

## Two that make your thinking better

**[Grill me](https://github.com/mattpocock/skills)** turns the conversation around. You tell Claude what you're planning, and it asks you one question after another until the gaps are filled in. I'd use it before a launch, a hire or a price change, when you'd normally ask a friend to poke holes in it.

**[Humanizer](https://github.com/blader/humanizer)** checks a draft for the phrases that make people say "an AI wrote this" and rewrites them. It can clean up a text, and it can't know how you talk, which is what the last skill on the list is for.

## The one to write yourself

One of my own skills is called "Write like me". It reads things I've written before, matches the tone and only then starts a draft, so I'm not fixing something that sounds like somebody else.

You can make yours by asking for it. Tell Claude that you want to create a skill, paste in five emails or posts that sound like you, and let it interview you. It writes the file and you correct it. Yours might look something like this.

```
---
name: write-like-me
description: Use when drafting emails, posts or proposals in my name.
---

Before you write, read the samples in references/samples.md.

- Write the way I talk, in full sentences, with contractions.
- Put the point in the first line.
- Use my words: customers, not clients. Quote, not proposal.
- Never use: leverage, seamless, game changer.
- If a fact is missing, ask me. Don't fill it in.
- Show me the draft. Never send it.
```

The name is what you can type to call it, and the description is how Claude knows when to use it. After that come the steps in order and the words to avoid, and the last line keeps you in charge.

![The parts of a Claude skill: a name, a description that tells Claude when to use it, the steps, the words to avoid and the line about showing a draft first](/assets/blog/best-claude-skills-for-business/anatomy-of-a-skill.webp "What goes into a skill, using my writing one as the example.")

The description line decides whether Claude picks the skill up, because it's [the only line Claude sees before choosing](https://claude.com/docs/skills/overview). Write it as "use when" followed by the words you'd normally type.

## How do you add a skill to Claude?

:::steps Add your first skill
1. Switch on file creation | Settings, then Capabilities, then Code execution and file creation.
2. Open your skills | They're under Customize, then Skills. Newer layouts call that page Plugins.
3. Add one from Discover, or upload yours | A skill from GitHub comes as a ZIP file.
4. Turn it on | Your list shows a switch next to each skill.
5. Ask for the job in your own words | Or type / and pick the skill by name.
:::

Skills work on every plan, [including the free one](https://support.claude.com/en/articles/12512180-use-skills-in-claude), and the same file also works in other tools that follow the open skill format.

## Is it safe to install skills from the internet?

Treat one like an app from a stranger. A skill can contain hidden instructions and small programs, and once it's on, Claude will follow it with whatever access you've given Claude.

:::checklist Check these before you switch one on
- Open SKILL.md and read it to the end. It's plain text.
- Look for any web address it sends information to.
- Look for scripts. If you can't tell what they do, ask Claude to explain them in a separate chat, before you install.
- Check who made it and when it was last updated.
- Keep sending and paying on a yes, and deleting too.
:::

![Checking a skill before you install it: read the file, look for web addresses and scripts, check the maker, and keep sending and paying on a yes](/assets/blog/best-claude-skills-for-business/check-a-skill.webp "Five minutes of checking before a skill goes on.")

I went into what a bad skill can do in my videos on running agents on your own computer, and the same warning holds here. If you're worried about what's already out there about you, [these steps after a data breach](/blog/what-to-do-after-a-data-breach/) are a good place to begin.

## Skills, projects or plugins: which one do you need?

| Use a | When |
| --- | --- |
| Project | Claude should always know something, like the background of one client |
| Skill | A job has steps, and you want them followed every time |
| Plugin | You want a bundle of skills and connections in one go |

If you've explained the same thing to Claude twice, make it a skill. That's the rule I use with [my Grok Bot team](/blog/how-to-use-grok-bot/) as well, because their skills work in much the same way.

## Quick answers

### What are the best Claude skills for business?

Start with the built-in Word, Excel, PowerPoint and PDF skills, then the Monday brief and invoice chase from Claude for Small Business, and then one you write yourself about your tone.

### Are Claude skills free?

The skills in this list are free. You can use skills on the free Claude plan, but the Small Business set needs a paid plan, from $20 a month.

### Where do I find Claude skills?

In Claude, open Customize, then Skills, then Discover. Anthropic also keeps [a public collection on GitHub](https://github.com/anthropics/skills).

### Do I need to know how to code to make a skill?

No. A skill can be a single page of plain instructions, and Claude will write the file for you if you describe the job.
