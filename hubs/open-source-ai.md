---
title: "Open source AI: the complete guide for business owners"
seo_title: "Open source AI models: the guide for business owners"
date: 2026-12-30
description: Open source AI models explained for business owners. Which ones to use, what your computer can run, what they cost, and when a paid plan is still better.
intro: What open source AI is, which models are worth your time, what your own computer can run, and when I'd still pay for a closed one.
keywords: open source ai models, open source ai, what is open source ai, best open source ai models, open weight models, run ai locally, free ai models
draft: false
invite_title: Ready to run your first open model?
invite: Tell the Scale Autonomously community what computer you have and which job you'd give it, and start with what's already working for somebody else.
---

Open source AI models are models that you can download and run yourself, on your own computer or at any company you choose, instead of renting them from one maker. The ones to know at the end of 2026 are Muse Glimmer from Meta, Qwen from Alibaba, DeepSeek, Kimi, gpt-oss from OpenAI and Gemma from Google.

They're free to download, and the good small ones run on a computer with 32GB of memory. For most owners they work best next to a paid plan, on the private files and on the small jobs that never end.

## What is open source AI?

A closed model, like ChatGPT or Claude, runs only on its maker's servers. An open one is a file. Once you have it, nobody can raise its price, switch it off or read what you give it.

Strictly speaking, most of these are "open weight" and not fully open source by [the official definition](https://opensource.org/ai/faq), because the makers share the model and keep quiet about what it was trained on. For running a business the difference rarely matters, and what you should read is the licence. I explain both, with the terms to look for, in [open source vs closed source AI](/blog/open-source-vs-closed-source-ai/).

:::read open-source-vs-closed-source-ai
:::

## Should you use an open model or a paid one?

Start with a paid one if you've never used AI in your business, since it's better and there's nothing to look after. Add an open one when one of these describes you.

:::cards
- **Your files are private:** you handle medical, legal or staff records, or a client doesn't want them in the cloud.
- **The job never stops:** an agent checks, sorts or tags things all day, and you pay for each time.
- **You already have the computer:** a Mac or a PC with 32GB of memory is standing on your desk.
- **You don't want to depend on one company:** a price or a rule changed under you before.
:::

I use three levels in my own business. A small open model on my Mac Studio does the work that never stops, larger open models on a server take a good part of the daily work, and a paid model gets the hardest problems.

![How I use open and closed AI together: a small open model at home for work that never stops, larger open models on a server for daily work, and a paid model for the hardest part](/assets/blog/topic-open-source-ai/three-levels.webp "Three levels, so that each job gets the cheapest model that can do it well.")

If you want the costs first, [local AI vs cloud AI](/blog/local-ai-vs-cloud-ai/) has the sums, and they show that a $20 plan is cheaper than any new computer.

## Which open source AI models are worth knowing?

| Model | Made by | What it's good for | Where it runs |
| --- | --- | --- | --- |
| Muse Glimmer 1.5 | Meta | The best all-round choice at home | A 32GB computer |
| Qwen4 35B | Alibaba | Speed, long documents and agents | A 48GB computer, or 32GB at a squeeze |
| Qwen3.5 9B | Alibaba | Small office jobs | A 16GB computer |
| Gemma 4 | Google | Many languages, in several sizes | From 8GB up |
| gpt-oss | OpenAI | Reasoning and general work | 24GB or 128GB |
| Mistral 5 Nano | Mistral, in France | The strongest for a very large desktop | A 128GB computer |
| DeepSeek V4.1 Flash | DeepSeek | Large amounts of cheap work | Rented, on a server |
| Kimi K3.1 Pro | Moonshot AI | Difficult jobs | Rented, on a server |

![Open source AI models by the computer they need: Qwen3.5 9B for 16GB, Muse Glimmer 1.5 for 32GB, Qwen4 for 48GB, Mistral 5 Nano for 128GB, and DeepSeek and Kimi on a rented server](/assets/blog/topic-open-source-ai/model-map.webp "The computer you have narrows the choice faster than any score.")

If you know the job, go to [the best open source LLM for each job](/blog/best-open-source-llm/), which also covers receipts, phone calls, voices and pictures. I've also written a guide to [Qwen4 and the computer it needs](/blog/qwen4/), because people keep mixing up its free and its paid version.

## What can your own computer run?

Take your memory, multiply it by 0.6, and that's about the largest model file you should load. So 16GB gives you room for a small model that can handle short jobs, 32GB is where agents become possible, and 128GB buys you space more than it buys you quality.

[The best local LLM for your RAM](/blog/best-local-llm/) has a first choice for every size from 8GB to 128GB, with the download sizes.

:::read best-local-llm
:::

Don't buy hardware as your first step. When you do get there, [Mac mini for AI](/blog/mac-mini-for-ai/) covers the $899 to $2,700 range, and [DGX Spark vs Mac Studio](/blog/dgx-spark-vs-mac-studio/) covers what comes after it.

## Which app do you need?

You need one program that loads the model, and there are two good ones. LM Studio is a chat window that you can use straight away. Ollama runs in the background, and your agents talk to it. Both are free, and I compare their settings and their safety in [LM Studio vs Ollama](/blog/lm-studio-vs-ollama/).

The models themselves are published on Hugging Face. You can use it without writing code, mostly to look up a licence or try something in your browser, and [this guide to Hugging Face](/blog/what-is-hugging-face/) shows you which parts to look at.

## How do you get started?

:::steps Your first week with an open model
1. Look up your memory | Below 16GB, stay in the cloud for now.
2. Install LM Studio | It warns you when a model is too big.
3. Download one model | Take the one that fits from the table above.
4. Choose one private, boring job | Sorting messages or summarizing notes is ideal.
5. Compare it with what you use now | Run ten real examples through both.
6. Keep it, or delete it | If fewer than eight are usable, it isn't ready for that job.
:::

## Are open models safe to use?

They can be the most private option you have, since a model on your own computer doesn't send your text anywhere. You take over the rest, though, which means updates, backups and deciding what an agent is allowed to touch.

Many of the best ones come from China, and people worry about that. What counts is where the model runs. DeepSeek's own app stores your text in China, and the same model on a server you've chosen doesn't. I've gone through the bans, the tests and the licences in [Chinese AI models and whether they're safe](/blog/chinese-ai-models/).

:::checklist My rules for open models
- Download from the maker's own page, or through LM Studio or Ollama.
- Read the licence before you build something on it.
- Never put client details into the free app of a company you haven't checked.
- Check every number and name, because small models make things up more often.
- Keep sending, paying and deleting on your own yes.
:::

## How much money can you save?

Less than the videos promise, if you only chat. If you pay by use, it depends on the job. In one test a finished coding job cost about 3 cents on DeepSeek at a discount, or 11 cents at the full price, and 67 cents on Claude Opus 5.5. [DeepSeek vs Claude](/blog/deepseek-vs-claude/) shows where that works and where it goes wrong.

Open source can save you money outside of AI models too. I've priced [11 free open source alternatives](/blog/free-open-source-alternatives/) to paid software, and together the paid versions would cost $6,045 a year.

:::video IY9kVwOtlAg
Why I moved my agents to open models first, with a paid one for the hardest part. It's from July 2026, so look at the method and use the newer models from this page.
:::

:::takeaway The short answer
Keep one paid plan for quality, and add one open model for the private and the endless work. With 32GB of memory, start with Muse Glimmer 1.5 in LM Studio. With less, start with Qwen3.5 9B, or wait until you have a job that needs it.
:::

## Quick answers

### What is open source AI?

AI that you can download, run and change yourself. In daily use the term also covers open weight models, where the maker shares the model but not its training data.

### What are the best open source AI models?

Kimi K3.1 Pro and DeepSeek V4.1 Flash are among the strongest, and they need a server. On your own computer it's Muse Glimmer 1.5, with Qwen4 as the faster choice.

### Is there a free OpenAI model?

Yes. gpt-oss is free to download in two sizes, 20B and 120B, under the Apache 2.0 licence. ChatGPT also has a free plan, but that isn't an open model.

### Are open source AI models really free?

The model is free. You pay for the computer it runs on, or for a host if you rent one.

### Can I use open source AI in my business?

Yes, if the licence allows it. Apache 2.0 and MIT do. Some makers set a limit on yearly revenue, and some models are for research only.
