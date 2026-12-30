---
title: "The best local LLM for 8GB, 16GB, 32GB, 64GB and 128GB of RAM"
seo_title: "Best local LLM for 8, 16, 32, 64 and 128GB RAM"
date: 2026-12-30
topic: open-source-ai
description: The best local LLM for the computer you already own, from 8GB to 128GB of RAM, with file sizes, what each one is good for and where it falls short.
keywords: best local llm, local llm, best local llm for 8gb ram, best local llm for 16gb ram, best local llm for 32gb ram, best local llm for 64gb ram, how much ram for local llm, best local llm for coding
draft: false
invite_title: Not sure what your computer can run?
invite: Post your machine and the job you have in mind in the Scale Autonomously community, and ask which model people with the same memory have kept.
---

The best local LLM is the strongest one that uses about 60% of your computer's memory. On December 30, 2026 that means Qwen3.5 4B for 8GB, Qwen3.5 9B for 16GB, Muse Glimmer 1.5 for 32GB, Qwen4 or Muse Glimmer for 48GB to 64GB, and Mistral 5 Nano for 128GB.

A local LLM is an AI model that runs on your own computer, so it costs nothing per question, works without the internet and keeps your files at home. The rest of this guide is the table I'd want before downloading 40GB of something that won't fit.

## Which local LLM fits your RAM?

| Your memory | First choice | Download | Good for |
| --- | --- | --- | --- |
| 8GB | Qwen3.5 4B | about 4GB | Short summaries, tagging, tidying up text |
| 16GB | Qwen3.5 9B | about 7GB | Emails, notes, questions about one document |
| 24GB | gpt-oss 20B | 14GB | Drafts, reasoning and simple code |
| 32GB | Muse Glimmer 1.5 | 19GB | Agents, coding, longer documents, pictures |
| 48GB to 64GB | Qwen4 35B, or Muse Glimmer with more context | 37GB | The same, faster or with much more text at once |
| 128GB | Mistral 5 Nano | 53GB | The strongest model here, and several people at once |

![The best local AI model for each amount of memory: Qwen3.5 4B for 8GB, Qwen3.5 9B for 16GB, gpt-oss 20B for 24GB, Muse Glimmer 1.5 for 32GB, Qwen4 for 48 to 64GB and Mistral 5 Nano for 128GB](/assets/blog/best-local-llm/by-memory.webp "Find your memory and start with that one.")

The sizes come from [Ollama's library](https://ollama.com/library), where you can download all of them. They're written for a Mac, where the computer and the AI share one pool of memory. If you have a Windows PC with a separate graphics card, count the memory on that card and not the computer's own RAM, because that's where the model wants to live.

With a 24GB Mac I'd take gpt-oss 20B, because it stays under the 60% line. Google's Gemma 4 26B is worth a try too, at 16GB, with everything else closed.

These picks change almost every month. Muse Glimmer 1.5 came out on December 18, and Qwen4 two weeks before it.

## How much RAM do you need for a local LLM?

Take your total memory and multiply it by 0.6. That's roughly the biggest model file you should load, because your computer, your browser and the conversation itself need the rest.

:::stats What that leaves for the model
- 5GB | on an 8GB computer
- 10GB | on a 16GB computer
- 19GB | on a 32GB computer
- 38GB | on a 64GB computer
- 77GB | on a 128GB computer
:::

![How much of your memory an AI model can use: 5 of 8GB, 10 of 16GB, 19 of 32GB, 38 of 64GB and 77 of 128GB](/assets/blog/best-local-llm/memory-rule.webp "Your browser and the conversation need the other 40%.")

The file size depends on two things. The first is the number of parameters, which is the B in the name, and more of them usually means a cleverer model. The second is how much the file has been squeezed, which is called quantization. Most downloads are squeezed to about four bits per parameter, and that comes to a little more than half a gigabyte for every billion.

The conversation takes memory too. That's the context window, meaning everything the model keeps in view at once, and a long contract with a long chat can add several gigabytes. If a model runs well and then slows down halfway through a document, that's usually the reason.

## Is 8GB of RAM enough?

It's enough to try it, and I wouldn't build a job on it. Qwen3.5 4B can shorten a message, sort a list into groups or fix your spelling. It'll make things up when you ask it for facts, so give it the text and ask about that text only.

Close everything else first. With a browser open, 8GB is already full before the model starts.

## Is 16GB of RAM enough?

Yes, for small office work. Qwen3.5 9B is a 7GB download and it can read pictures as well as text, so it can pull the total from a photo of a receipt or draft a reply to a customer from your notes. Gemma 4 12B from Google is the other one to try, at just under 8GB.

This is also the size of the cheapest Mac mini. If you're about to buy one for AI work, read [Mac mini for AI](/blog/mac-mini-for-ai/) first, because you can't add memory later.

## Is 32GB of RAM enough?

This is where local AI becomes useful for real work, in my opinion. [Muse Glimmer 1.5](https://ollama.com/library/muse-glimmer-1.5) is Meta's free model, it has 30 billion parameters, and Meta built it to fit on a 32GB Mac or a graphics card with 24GB. It works with tools, so an agent can use it to open files and carry out steps.

It's also the best local LLM for coding at this size, with Qwen3.8 27B as the one to compare it with. Both come with the Apache 2.0 licence, so you can use them in your business without asking anyone.

:::bars How the free ones score, Artificial Analysis, December 30
- **Claude Opus 5.6, for comparison:** 65
- **Muse Glimmer 1.5:** 31
- **Qwen4-35B-A3B:** 24
:::

## Is 64GB enough, and is 128GB worth it?

With 64GB you can run Qwen4, which is quick because only a small part of it works on each word. In [the Qwen4 guide](/blog/qwen4/) I go through its speeds and mistakes. You can also stay with Muse Glimmer and give it far longer documents, and for quality I'd do that.

At 128GB you can load Mistral 5 Nano, a 95-billion-parameter model that scores a few points above Muse Glimmer. OpenAI's free gpt-oss 120B fits too, at 65GB. The step up from 32GB is smaller than the price of the computer suggests, though. What you mostly get for the money is room for longer documents, a second model next to the first, or a few colleagues using it at the same time.

Mistral's licence has one condition, which is that companies earning more than $1 billion a year need a separate deal. I assume that isn't your problem yet.

If you're shopping at this level, compare [the DGX Spark and the Mac Studio](/blog/dgx-spark-vs-mac-studio/) before you spend anything.

## Are local LLMs as good as ChatGPT or Claude?

Not as good as the paid ones today, but closer than most people think. The research group Epoch AI worked out in December that [open models small enough for a 48GB laptop](https://epoch.ai/data-insights/laptop-open-models-eci-gap) reach the level of the best paid models after about eleven months. So a good laptop today does roughly what the best model in the world did at the beginning of 2026. If you're buying one, I've listed [the laptops that make sense for AI](/blog/best-laptop-for-ai/).

They're weakest on facts. On questions they have to answer from memory, the same study puts them more than two years behind, so let them work on documents you hand them and don't use them as a search engine.

I run a small one all day for that reason. On my Mac Studio a local model does the background jobs that never stop, such as scheduling and monitoring, and a paid model gets the work that has to be right.

:::video IY9kVwOtlAg
How I split work between a local model on my own Mac, open models on a server and one paid model. I recorded it in July 2026, so the model names have moved on.
:::

## How do you run your first one?

:::steps Tonight, in under an hour
1. Look up your memory | Apple menu, then About This Mac. On Windows, it's Settings, System, About.
2. Install LM Studio or Ollama | [LM Studio is easier for a first try](/blog/lm-studio-vs-ollama/), and Ollama suits agents.
3. Download the model from the table | Start with the size you have, or one step smaller.
4. Give it ten real examples | Use old work, so that you can see what's wrong.
5. Keep a score | If fewer than eight are usable, try the next model or a smaller job.
:::

:::takeaway The short answer
Buy memory before speed, and choose a model that fills about 60% of it. With 16GB you can do small office jobs, with 32GB you can run an agent, and above that you're paying for room more than for cleverness.
:::

:::read lm-studio-vs-ollama
:::

## Quick answers

### What's the best LLM I can run locally?

For most people with 32GB of memory it's Muse Glimmer 1.5. With 16GB, choose Qwen3.5 9B, and with 128GB, Mistral 5 Nano.

### Is 16GB of RAM enough for a local LLM?

Yes, for summaries, tagging, short drafts and questions about one document. Agents and long documents need 32GB or more.

### Is 24GB of VRAM enough?

Yes. A graphics card with 24GB can run Muse Glimmer 1.5, which is made for that size, and it will be faster than most Macs.

### Is it worth running LLMs locally?

It is if your files are private, or if you repeat the same small job all day. For a few questions a day, [a paid cloud plan is cheaper and better](/blog/local-ai-vs-cloud-ai/).

### What does the B in a model's name mean?

Billions of parameters, which is the model's size. A 9B model has 9 billion, and the download is usually a little more than half that number in gigabytes.
