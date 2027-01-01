---
title: "How to use Claude Opus 5.6: prompts and pricing"
date: 2026-12-23
topic: ai-tools-and-updates
description: How to use Claude Opus 5.6 well, from the people who build it. Seven Claude prompt habits, what it costs, a testing rule and when to pick another model.
keywords: Claude Opus 5.6, how to use claude opus 5.6, claude opus pricing, claude prompts, opus 5.6 effort levels
deck: https://prixgigdev3.github.io/claude-opus-5-6/
draft: false
invite_title: Got a prompt that won't behave?
invite: Paste it into the Scale Autonomously community. Another founder can often see the missing line, because they haven't been staring at it all day.
---

To get the most out of Claude Opus 5.6, give it the whole problem, tell it how you'll score the result, and leave the steps to the model. That's the main advice in [the guide from the Claude team](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/), and it's close to the opposite of how most of us learned to prompt.

[Anthropic released Opus 5.6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) on December 21, 2026. It costs $4 per million tokens in and $20 per million out on the API, it can hold about a million tokens in one go, and it's in the paid Claude plans.

If you've got long prompts that worked on an older model, some of those instructions could be holding this one back, so this is a good week to look at them again.

:::video NpghYZxHbnc
:::

## What can Opus 5.6 do that older models couldn't?

The biggest change is how long it can work on a hard problem and still finish properly. The Claude team tested it against earlier models on odd, difficult jobs with a clear score.

:::stats Opus 5.6 against the older model
- 98 of 100 | Chess games won by the program it wrote, against the one that Opus 5.5 wrote. The other two were draws.
- 5 of 5 | Times it finished a 144-piece jigsaw using only a mouse, in 13 to 17 minutes. Opus 5.5 never finished it.
- 31 of 31 | Quantities it read correctly from a set of 12 repair drawings, in all five runs. Opus 5.5 read one ledge as 15 feet when it was 25.
:::

![The same 144-piece jigsaw after about 17 minutes, almost untouched by Opus 5.5 and finished by Opus 5.6](/assets/blog/how-to-use-claude-opus-5-6/slide-13.webp "The jigsaw test, with Opus 5.5 on the left and Opus 5.6 on the right.")

Those tests come from the company that makes the model, and several were single runs. It isn't perfect either. When the team asked it to change a circuit board design, it passed all 70 checks in three of five runs, and in four of five after another round of review. Opus 5.5 didn't pass in any of its five. So check anything you'd build or buy from.

## How should you prompt Claude Opus 5.6?

Six of these habits come out of the guide, the seventh is from Anthropic's documentation, and I've put them in the order I'd try them.

![The shape of a good Opus 5.6 prompt in four parts: the goal, the score, the time window, and leaving the steps open](/assets/blog/how-to-use-claude-opus-5-6/slide-07.webp "The prompt in four parts: goal, score, window and open steps.")

### 1. Describe the finish line

Give it the full problem and say how you'll judge the answer. "Write a landing page" leaves it guessing, while "write a landing page for this offer, under 400 words, using only the claims in this file" gives it something to check itself against.

If you have a drawing, a screenshot or a sketch, attach it and skip the description. The team turned a photo of a whiteboard into a working app that way.

![A whiteboard sketch of a community garden app next to the working app that Opus 5.6 made from it](/assets/blog/how-to-use-claude-opus-5-6/slide-09.webp "A whiteboard sketch, and the app that came out of it.")

With several files, add one more line, "also tell me what doesn't match across the files."

When a drawing changes later, mark the change on the picture itself and tell it not to touch anything that isn't marked. Have it save the new version in a separate folder, so you can compare the two. The circuit board test worked this way, with a centre hole going from 12 mm to 22 mm, and the board was simulated and never built.

![Three steps for a changed spec: mark the picture, freeze everything else, and compare in a new folder, with circuit board results of 4 out of 5 for Opus 5.6 and 0 out of 5 for Opus 5.5](/assets/blog/how-to-use-claude-opus-5-6/slide-10.webp "Mark the change on the picture, and lock everything else.")

### 2. Leave the steps open

Long step-by-step lists were useful when models lost their way, and on this one they can stop it from finding a better route. Keep the rules that really matter to you, like brand facts and things it mustn't touch, and drop the instructions about how to think.

### 3. Tell it nobody is there to answer

If you want to walk away, say so. Tell it to make sensible choices, write down the ones it wasn't sure about and keep going, otherwise you'll come back an hour later to a question.

### 4. Give it a time to aim for

The team found that a line like "Aim for about 60 minutes" changes how deeply it works. Some runs still stopped early, so treat it as a nudge.

### 5. Cap the reviewing

A strong model will happily check its own work forever. The guide suggests two rounds of review at most, because later rounds cost money and find very little.

### 6. Ask it to think for itself

When several agents work together, they can start agreeing with each other. The team adds a line telling each one to do independent thinking and not to trust the other bots blindly.

### 7. Make it show the sums

Anthropic's own [prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) warns that on low or medium effort, the model can skip steps when you ask for a number on its own, and get it wrong. Ask it to work the calculation out step by step before it answers. Do that for quotes, margins and anything else you'd put in front of a customer.

## The testing rule to copy

If you build websites or software with Claude, this one pays for itself. Left alone, the model can run the same tests over and over, so the guide gives a short block to put in your project's rules file, and it's worth copying as it is.

In plain words, it says to run the tests for what you changed once, run the full set once at the end, and not to compare old and new or repeat passing tests unless I ask. It also says to do what I asked, list any other work worth doing at the end, and leave that alone.

Risky changes are the exception, and there it can check as much as it needs to.

## How do you clean up old prompts?

In Claude Code, type `/doctor prompt-audit` and it goes through your saved instructions looking for ones that no longer help. Read the suggestions before you accept them, since it doesn't know which odd-looking rule exists because of a customer.

If you don't use Claude Code, paste your longest saved prompt into a chat and ask which lines tell the model how to do the job and which ones describe the result. Keep the second group. If it's a job you do every week, save it as a skill, and look at [the best Claude skills for a business](/blog/best-claude-skills-for-business/) for ideas.

## Claude Opus 5.6 pricing: what does it cost?

Inside the Claude app you need a paid plan, and Pro is $20 a month. If you use the API you pay per token, at $4 per million in and $20 per million out, which is twice what Sonnet 5.6 costs. If you're not sure which one, I've compared [Claude Pro vs Max vs Ultra](/blog/claude-pro-vs-max-vs-ultra/).

The effort level changes the bill more than most people expect. [Artificial Analysis](https://artificialanalysis.ai/models) measured what one task in its test set cost at each setting.

| Effort | Cost per task | Time per task | Score |
| --- | --- | --- | --- |
| Medium | $1.62 | About 5 minutes | 59 |
| High | $2.20 | About 6 minutes | 61 |
| Max | $11.56 | About 26 minutes | 65 |

Max costs about seven times as much as medium for six more points, so save it for the jobs where a slightly better answer is worth waiting half an hour for.

## When should you use a different model?

Opus 5.6 isn't the right choice for everything, and the team's own advice splits it like this.

| The job | Start with |
| --- | --- |
| Hard problems with a score, drawings and visual work | Opus 5.6 |
| Everyday features and fixes | Opus 5.6 at medium effort, which is the default |
| Quick back and forth | Opus 5.6 or Sonnet 5.6 at low effort |
| Large teams of agents running for days | Fable 5.2 |

Sonnet 5.6 costs half as much, at $2 in and $10 out, and it's the default on the free plan. I'd start there for routine work and move up only when the result isn't good enough. If you're choosing between companies as well, I've compared [Opus 5.6 with GPT-6.3 Astra and Gemini 4](/blog/chatgpt-vs-claude-vs-gemini/), and there's a separate [review of GPT-6.3 Astra](/blog/gpt-6-3-astra-review/) and one on [Grok 5](/blog/grok-5/), which came out ten days after Opus 5.6.

## Try this today

Take one job you've already done with an older model, so you know what good looks like. Give Opus 5.6 the same job with no steps, a clear finish line and one sentence on how you'll score it, and compare the two results side by side.

If you use Claude mostly through your inbox and calendar, you can also pick this model inside [Claude Duet](/blog/claude-duet/). And if you're wondering where all of this is heading, read [what Boris Cherny means by the software singularity](/blog/software-singularity/). To give it your own notes to work from, set up [a second brain](/blog/ai-second-brain/).

## Quick answers

### Is Claude Opus 5.6 free?

Not on the free plan, which uses Sonnet 5.6 by default. You need a paid Claude plan, or you can pay per use through the API.

### What effort level should I use?

Start on medium, which is the default. Go up for hard, scored problems, and drop to low for quick checks and short conversations.

### Does Opus 5.6 make mistakes with numbers?

It can. It did very well at reading drawings in Anthropic's tests, and it still failed some runs on a harder design job, so check any number that costs you money.
