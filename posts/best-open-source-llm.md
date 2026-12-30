---
title: "The best open source LLM for each job in your business"
seo_title: "Best open source LLM for each job"
date: 2026-12-30
topic: open-source-ai
description: The best open source LLM for writing, agents, coding, private files, receipts, calls, voice and pictures, with the memory each one needs and its licence.
keywords: best open source llm, best open source ai models, best open source llm for coding, best model for hermes agent, best open source ai image generator, open source text to speech, us-based open source llm
draft: false
invite_title: Have a job that isn't on this list?
invite: Describe it in the Scale Autonomously community, with one example of a good result, and ask which model people would try first.
---

For most jobs in a small business, the best open source LLM is [Muse Glimmer 1.5](https://ollama.com/library/muse-glimmer-1.5) from Meta. It's free, it runs on a Mac with 32GB of memory or a graphics card with 24GB, and it can write, read pictures, code and work as an agent. For receipts, phone calls, voices and images you want a small model made for that one thing, and most of those run on an ordinary laptop.

I've left out the giant models that need a server room, except where you'd rent one. If you're not sure what your computer can handle, start with [the best local LLM for your RAM](/blog/best-local-llm/) and come back.

## Which open source model is best for which job?

| The job | Model | Memory it needs | Licence |
| --- | --- | --- | --- |
| Drafts, summaries, everyday questions | Muse Glimmer 1.5 | 32GB | Apache 2.0 |
| The same on a small computer | Qwen3.5 9B | 16GB | Apache 2.0 |
| Agents that use tools | Muse Glimmer 1.5, or Qwen4 for speed | 32GB, or 48GB | Apache 2.0 |
| Code | Muse Glimmer 1.5, or Qwen3.8 27B | 32GB | Apache 2.0 |
| Many languages | Gemma 4 31B | 32GB | Apache 2.0 |
| Searching your own files | Qwen3-Embedding, with any of the above | 8GB | Apache 2.0 |
| Receipts and scans | PaddleOCR-VL 1.6 | 8GB | Apache 2.0 |
| Calls and voice notes to text | Whisper large-v3 | 8GB | MIT |
| Text to speech | Kokoro | Any laptop | Apache 2.0 |
| Pictures | Z-Image-Turbo | 16GB | Apache 2.0 |

![The best open source model for ten jobs in a business, from drafts and agents to receipts, calls, voices and pictures](/assets/blog/best-open-source-llm/model-for-each-job.webp "Every model here can be used in a business, going by its licence on December 30, 2026.")

All of these licences allow business use. That's on purpose, because a lot of popular models are free to download and still don't let you use them for work.

## What's the best open source LLM for writing and office work?

Muse Glimmer 1.5, if your computer has room for it. It has 30 billion parameters, it takes in up to a million tokens at once, and it scores 31 on the Artificial Analysis index, which is the most of any model that fits in 32GB.

Use it for first drafts, meeting notes and sorting a messy inbox. I'd still send the final version of a proposal or a sales page through a paid model, because the best closed one scores 65 on the same index and a client will notice the difference.

With 16GB of memory, use [Qwen3.5 9B](https://ollama.com/library/qwen3.5). It's weaker at reasoning, so give it one small job at a time and paste in the text it has to work from.

## Which model is best for Hermes Agent and other agents?

An agent asks more of a model than a chat does. It has to follow instructions for many steps, use tools without inventing them and remember what it did at the start.

:::checklist What to check before you give a model to an agent
- It supports tools. The model's page in Ollama or LM Studio says so.
- It can take in at least 64,000 tokens. Hermes Agent won't accept less.
- That length is switched on. Ollama starts at 4,096 tokens on smaller computers, and you have to raise it.
- It still fits in memory with that much text open.
:::

Muse Glimmer 1.5 and Qwen4 both pass. Ollama can connect either of them for you, and the first line below starts Hermes with Qwen4.

```
ollama launch hermes --model qwen4
```

I wouldn't let a local model run the whole team, though. In my stack it does the background work that never stops, such as scheduling and monitoring. Bigger open models on a server do the heavier part, and a paid model gets the hardest problems.

![Three levels for an agent team: a small local model for work that never stops, larger open models on a server for daily work, and one paid model for the hardest part](/assets/blog/best-open-source-llm/three-levels.webp "How I split the work, so that the expensive model only gets what needs it.")

:::video IY9kVwOtlAg
I build this split step by step here, with a local model, open models on a server and one paid one. It's from July 2026, so swap in today's models.
:::

If you haven't chosen the agent itself yet, read [Hermes Agent vs OpenClaw](/blog/hermes-agent-vs-openclaw/).

## What's the best open source LLM for coding?

On your own computer, try Muse Glimmer 1.5 and [Qwen3.8 27B](https://ollama.com/library/qwen3.8) on the same task and keep the one that needs less fixing. Meta built Glimmer for coding and agents, and Qwen3.8 is the one many developers were already using.

If you'd rather rent, DeepSeek V4.1 Flash is the strongest one with a completely free licence. In a small test in December it passed eight out of eight routine coding runs, the same as Claude, at a fraction of the price. The details are in [DeepSeek vs Claude](/blog/deepseek-vs-claude/).

For a website or an app your customers use, I'd stay with a paid model until you have somebody who can read the code.

## Which model can work with your private files?

You need two models for this, which most guides skip. One is an ordinary model that writes the answer. The other is an embedding model, a very small one that turns every document into numbers, so that the computer can find the right page before the first model reads it.

Qwen3-Embedding is a good choice for the second part, and its smallest version runs on almost anything. When I had 17 agents on OpenClaw, this was the part I ran locally, through Ollama. It did the searching through their notes, and it was completely free to use.

LM Studio lets you attach documents to a chat, so try that first with ten files. If the answers are good, it's worth building something bigger.

## What reads receipts, calls and scans?

:::cards
- **Receipts, invoices and scans:** PaddleOCR-VL 1.6 turns a photo into text and is less than 2GB. Muse Glimmer can do a few by itself, and this one is better for a whole folder.
- **Calls and voice notes:** Whisper large-v3 writes down speech in more than 90 languages. Parakeet is smaller and quicker, for 25 European languages.
- **A voice for your content:** Kokoro reads text aloud with ready-made voices, and it's tiny.
- **Product and blog pictures:** Z-Image-Turbo makes a picture in a few seconds on a strong graphics card.
:::

Check every amount that comes off a receipt. These models are right most of the time, and a wrong digit looks exactly like a right one.

Ask people before you record or transcribe a call, too. Keeping it on your own computer doesn't change that.

## Which licences should you avoid?

The word to look for is "commercial". Some of the best known image and voice models are for research only, which means you can play with them and can't use the result of your work with them in the business without paying.

| You'll see | What it means | Examples |
| --- | --- | --- |
| Apache 2.0 or MIT | Use it freely | Everything in the first table |
| Community licence | Free up to a limit | FLUX 3 Image Klein, up to $5 million a year in revenue |
| Research or non-commercial | Not for your business | Qwen-Image 2.1, Voxtral TTS |

The licence is at the top of each model's page on [Hugging Face](/blog/what-is-hugging-face/). It can change between two versions of the same model, so look at the one you're downloading. Qwen's image model from 2025 is Apache 2.0, for example, and the newer 2.1 isn't.

## Are there American open source models?

Yes. Muse Glimmer comes from Meta, gpt-oss from OpenAI and [Gemma](https://ollama.com/library/gemma4) from Google, and all three run on a normal computer. If a client asks you to avoid Chinese models, those three cover almost everything in this guide. For everyone else, I explain what the risk is and what it isn't in [Chinese AI models](/blog/chinese-ai-models/).

## How do you test one for your own job?

:::steps Thirty minutes that save you a week
1. Take ten real examples | Old ones, where you already know the right answer.
2. Write one instruction | Use the same one for every model.
3. Run two models | One from the table and the one you use now.
4. Count what you can use as it is | Ignore how nice it sounds.
5. Choose the smaller one if they're close | It's faster and leaves room for everything else.
:::

:::takeaway The short answer
Start with Muse Glimmer 1.5 if you have 32GB of memory, or Qwen3.5 9B with 16GB. Add a small model for receipts, calls or voices when you have that job. Look at the licence before you look at the score.
:::

:::read free-open-source-alternatives
:::

## Quick answers

### What is the strongest open source LLM?

Of the ones you can download, Kimi K3.1 Pro has the highest score on the Artificial Analysis index, with 43. It's about 1.5TB, so you'd rent it. On a normal computer it's Muse Glimmer 1.5.

### What is the best open source LLM for coding?

DeepSeek V4.1 Flash if you rent it, and Muse Glimmer 1.5 or Qwen3.8 27B on your own computer.

### Which LLMs are better than ChatGPT?

No open model beats the best version of ChatGPT overall. For one narrow job, a small open model can be good enough and free to run.

### What's the best model for Hermes Agent?

On your own computer, Muse Glimmer 1.5 or Qwen4, with at least 64,000 tokens of context. For difficult work, connect Hermes to a paid model as well.

### Can I use open source AI models commercially?

Yes, when the licence says so. Apache 2.0 and MIT allow it. Research and non-commercial licences don't.
