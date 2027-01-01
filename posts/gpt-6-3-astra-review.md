---
title: "GPT-6.3 Astra review: what's fixed and what isn't"
date: 2026-12-23
topic: ai-tools-and-updates
description: "A GPT-6.3 Astra review built from published tests: what OpenAI fixed since 6.2, what it costs, where it makes things up and which jobs I'd give it."
keywords: GPT-6.3 Astra, gpt-6.3 astra review, gpt-6.3 astra price, gpt-6.3 astra release date, astra vs opus 5.6
deck: https://prixgigdev3.github.io/gpt-6-3-astra/
draft: false
invite_title: Would you let it near your customers yet?
invite: Ask the founders in the Scale Autonomously community what they let a new model do in its first week, and what still waits for their yes.
---

GPT-6.3 Astra fixes most of what people disliked about 6.2, it's one of the best models you can get for hard coding, and it still makes things up more often than its closest rivals. I'd use it for a difficult build or for a video I need it to watch, and I wouldn't leave it alone with anything that sends, pays or deletes.

[OpenAI released it on December 11, 2026](https://openai.com/index/introducing-gpt-6-3-astra/), after a rough month. The version before it was called "essentially unusable" in a [VentureBeat headline](https://venturebeat.com/technology/essentially-unusable-openai-launches-gpt-6-2-astra-and-sol-to-negative-reception-from-ai-power-users), and Sam Altman asked people to forgive the company for it.

I've built this review from published tests and OpenAI's own notes, and I say which is which as we go. I haven't run the benchmarks again myself.

:::video WIohglNlyuI
:::

## What's new in GPT-6.3 Astra?

There are four changes that you'd notice.

- **It watches and listens.** You can give it an audio or video file and ask about it, without making a transcript first. OpenAI says it picks up tone, background sound and movement, so it can find the moment where a voice agent talks over a caller.
- **It can stay on one job for hours.** OpenAI calls this persistent mode, and says that a single request can run for more than a day.
- **You get more of it.** Paid plans have three times the usage that 6.2 had, for the same price.
- **It's faster.** OpenAI says the API runs 25% quicker.

![GPT-6.3 Astra takes audio and video files directly, with OpenAI's explanation of how it hears tone and sees motion](/assets/blog/gpt-6-3-astra-review/slide-06.webp "Audio and video go in as files, with no transcript needed.")

It also builds nicer pages. Across 855 website requests, reviewers picked 6.3 over 6.2 in nearly four out of five comparisons, although that test only compares it with OpenAI's own older model. On the same launch page it scores 89.6% on code migration.

![GPT-6.3 Astra against 6.2: preferred in nearly four out of five of 855 website comparisons, 89.6% on code migration and 67.3% on Terminal-Bench at $4.40 a task](/assets/blog/gpt-6-3-astra-review/slide-08.webp "OpenAI’s own numbers, and none of them compare it with Claude.")

## What are the GPT-6.3 Astra specs?

These matter if you build on the API or work with very long files.

| Spec | GPT-6.3 Astra |
| --- | --- |
| Context window | 1,050,000 tokens |
| Longest input | 922,000 tokens |
| Longest answer | 128,000 tokens |
| Effort levels | Low, medium, high, extra high and max, plus persistent mode in beta |
| What goes in | Text, images, audio and video |

The numbers come from [Flavio Copes' hands-on test](https://flaviocopes.com/gpt-6-3-astra/) and match a second write-up I checked. In plain terms you can give it several long books at once, though you'll pay the higher rate for it, which I get to below.

## How good is it in independent tests?

It's near the top on every list I checked, and first on some.

:::stats What outside testers found
- 61 | Its score on the [Artificial Analysis](https://artificialanalysis.ai/models) index, version 5.1, at the highest setting. Claude Opus 5.6 has 65.
- 1st of 41 | Its place on the [Vals AI](https://www.vals.ai/models/openai_gpt-6.3-astra) index, at 71.74%.
- 64% | Its hallucination rate, according to Artificial Analysis. That's 5 points higher than before, and Fable 5.2 is at 59%.
- 57% | Finance tasks it got right five times out of five in [Zapier's own test](https://x.com/wadefoster/status/2131468944531747116). It managed 52% of the HR tasks.
:::

![Zapier's AutomationBench result for GPT-6.3 Astra: 57% of finance tasks and 52% of HR tasks passed, with five out of five runs needed to pass](/assets/blog/gpt-6-3-astra-review/slide-14.webp "Zapier only counts a task as passed when all five runs are right.")

The Zapier number is the one I'd plan around. It's about half of the tasks, and only when every run is right, so you still have to watch it.

You may see an older score of 64 for Astra on the Artificial Analysis index. That came from an earlier version of the test, so don't compare it with today's numbers.

OpenAI published its own table too, and Astra came first on seven of its nine rows. That table was made before Claude Opus 5.6 came out, so it's already missing the strongest competitor. I've put the current ones [side by side here](/blog/chatgpt-vs-claude-vs-gemini/).

## What does GPT-6.3 Astra cost?

In ChatGPT you need Plus, Pro, Business, Edu or Enterprise, and Plus is $20 a month. If you're choosing between them, read [ChatGPT Go vs Plus vs Pro](/blog/chatgpt-go-vs-plus-vs-pro/).

On the API it's $8 for a million tokens in and $40 for a million out. If you send more than 272,000 tokens in one request, the whole request is charged at $16 and $60, so split long documents where you can.

It can still work out cheap on hard jobs. On OpenAI's version of Terminal-Bench, Astra scored 67.3% at $4.40 for each task, where Fable 5.2 cost $49.98 for a slightly lower score. Since then [Grok 5](/blog/grok-5/) has come out in beta, a point behind Astra on the Artificial Analysis index and a lot cheaper for each finished job.

## What are the weak points?

The hallucination rate worries me most, because a wrong answer from this model reads just as confidently as a right one. Ask it for sources and open them. There's a check that takes five minutes in [how accurate is AI](/blog/how-accurate-is-ai/).

OpenAI also says that on some of its checks, 6.3 was more likely to go past a warning or do more than it was asked. Most of those cases were low severity. It's still the reason I'd keep an approval step in front of anything you can't undo.

Persistent mode sounds better than it scores, so far. OpenAI's hard maths set went from 67.3% to 78.5% with it. When Artificial Analysis tested it more broadly, it scored about the same as the normal high settings and cost roughly three times as much.

One more to know about if you work in security is that its safety filters can block legitimate work.

## Which jobs would I give it?

| The job | My pick | Why |
| --- | --- | --- |
| A hard coding task on a budget | GPT-6.3 Astra | Strong scores and a low cost for each task |
| Asking questions about a video or a call | GPT-6.3 Astra | It takes the file directly |
| Long, hard problems with a clear score | [Claude Opus 5.6](/blog/how-to-use-claude-opus-5-6/) | The highest score on the independent index |
| Connecting apps and running a process | Gemini 4 Neon | It won the main automation test |
| Anything that sends, pays or deletes | None of them alone | Keep your own yes at the end |

## Should you switch to it?

If you already pay for ChatGPT, you have it, so give it the hardest job on your list this week. Upload a recorded sales call and ask it where the customer lost interest, since that's something you couldn't do with one file a month ago.

[Skydive](/blog/openai-skydive/), which lets ChatGPT control your computer, is a separate feature with its own weekly hours, so don't buy a plan for one expecting the other.

If you're on Claude and it's working, I don't see enough here to move. For everything else that arrived in ChatGPT this month, I've listed the [December updates](/blog/chatgpt-updates-december-2026/) in one place.

## Quick answers

### Is GPT-6.3 Astra free?

No. You need a paid ChatGPT plan, starting with Plus at $20 a month, or you pay for what you use on the API.

### When was GPT-6.3 Astra released?

On December 11, 2026, in ChatGPT, in Codex and on the API.

### Is GPT-6.3 Astra better than Claude Opus 5.6?

Opus 5.6 scores higher on the Artificial Analysis index, at 65 to 61. Astra is ahead on the Vals AI index, so it depends on the kind of work.
