---
title: "Mac mini for AI: what it can and can't run"
date: 2026-12-30
topic: open-source-ai
description: A Mac mini can run AI agents and small local models. How much memory you need, what it costs compared with a subscription, and when to buy something else.
keywords: mac mini for ai, local ai models, mac mini ai agent, best mac mini for ai, openclaw mac mini
draft: false
invite_title: About to buy a machine for this?
invite: Say what you want it to do in the Scale Autonomously community first, and ask who's already running agents on one. You may find out that you can keep your money.
---

A Mac mini is a very good machine for running AI agents, and the cheapest one at $899 is enough if the thinking happens in the cloud. If you want the AI model itself to run on the Mac, you need more memory, and I'd call 32GB the starting point and 48GB or 64GB comfortable.

Those are two different jobs, and people mix them up and spend $1,000 too much. I made a video on this early in 2026, when everybody was buying one for Clawdbot, and a lot has changed since then, so this is the updated version.

:::video KNDJzPoXZhg
I explain why people started buying Mac minis for agents, and go through the security checklist before you install one.
:::

## Two ways to use a Mac mini for AI

:::cards
- **Host an agent:** the Mac stays on, runs the agent and its schedule, and asks a model in the cloud to do the thinking. 16GB of memory is enough.
- **Run the model too:** the thinking happens on the Mac itself, so nothing is charged per message and your files stay in the room. Memory decides what you can run.
:::

![Two ways to use a Mac mini for AI: hosting an agent that calls a cloud model, which needs 16GB, and running the model on the Mac itself, which needs 32GB or more](/assets/blog/mac-mini-for-ai/two-jobs.webp "Decide which of these you want before you choose the memory.")

Most business owners want the first one. You message your agent from your phone, it works on the Mac while you're out, and the model behind it is Claude, ChatGPT or something cheaper that you pay for by use.

## Which Mac mini should you get for AI?

These are Apple's own figures for the [2026 Mac mini](https://support.apple.com/en-us/128108), with the prices from [the launch in August](https://www.apple.com/newsroom/2026/08/apple-unveils-a-more-powerful-mac-mini-featuring-the-all-new-m6-and-m5-pro/).

| Mac mini | Memory | Memory speed | Price | Good for |
| --- | --- | --- | --- | --- |
| M6 | 16GB | 153GB a second | $899 | Hosting an agent that uses a cloud model |
| M6 | 24GB | 170GB a second | About $1,099 | The same, plus small local models |
| M6 | 32GB | 170GB a second | About $1,299 | A 30-billion model, at a squeeze |
| M5 Pro | 24GB | 307GB a second | $1,699 | Small local models, about twice as fast |
| M5 Pro | 48GB | 307GB a second | About $2,299 | The good mid-size models, with room to work |
| M5 Pro | 64GB | 307GB a second | About $2,699 | The same, with a long conversation and your other apps open |

The "about" prices add the cost of extra memory to the smallest model, so check them at the checkout. The memory can't be changed later, so it's the one thing to get right on the day you order. Memory decides whether a model fits, and memory speed decides how fast it answers.

![Mac mini memory and what fits: 16GB for hosting agents, 32GB for a 30B model at a squeeze, 48GB or 64GB for mid-size models with room to work](/assets/blog/mac-mini-for-ai/memory-and-models.webp "What fits in each amount of memory.")

Shops discount them now and then, so look around before you pay Apple's price. A used Mac mini with an older chip is also good enough to host an agent.

## What are the best local models for a Mac mini?

Two free models came out in December that changed my answer, because both are good enough for real work and both fit on a mini with enough memory.

- **[Qwen4-35B](https://ollama.com/library/qwen4)** from Alibaba is a 37GB download. It loads about 23GB of that into memory, so it's tight on a 32GB Mac and comfortable on 48GB or more ([more on Qwen4](/blog/qwen4/)). It's quick, because it only uses a small part of itself for each word.
- **[Muse Glimmer 1.5](https://research.meta.ai/blog/muse-glimmer-1-5)** from Meta is a 30-billion-parameter model that Meta says runs on a Mac with 32GB. It reached about 56 words or word parts a second on a much faster laptop with an M5 Max chip, so expect less on a mini.

Both have the Apache 2.0 licence, which means you can use them in your business for free. On a 16GB Mac you're limited to much smaller models, and those are fine for sorting emails and tagging notes, though I wouldn't let one write to a customer.

If your computer has a different amount of memory, look it up in [the best local LLM for your RAM](/blog/best-local-llm/).

:::callout A quick way to work out what fits
A compressed model needs a bit more than half a gigabyte of memory for every billion parameters, so a 30-billion one needs about 17GB before it starts working. Add 3GB to 6GB for the conversation, and leave at least 8GB for the Mac itself.
:::

## Is a Mac mini cheaper than paying for AI?

It can be, if your agents work all day. My 17 agents cost me between $100 and $200 a month in cloud models earlier this year, and that would have been higher if I hadn't run some of the work on free models on the Mac itself.

Do the sum with your own bill. The 48GB mini costs about $2,300, so if a local model saves you $50 a month, it takes almost four years to earn that back. If it takes $300 a month off your token bill, it's closer to eight months.

:::bars Months until a $2,300 Mac mini pays for itself
- **Saving $50 a month:** 46 months
- **Saving $100 a month:** 23 months
- **Saving $300 a month:** 8 months
:::

![How long a $2,300 Mac mini takes to pay for itself: 46 months if it saves $50 a month, 23 months at $100 and 8 months at $300](/assets/blog/mac-mini-for-ai/payback.webp "Look at your last bill before you order.")

Electricity hardly matters. A mini uses only a few watts while it waits for work, which is less than a light bulb. If you only chat with AI a few times a day, a $20 plan is still the better deal, and I compare those in [Claude Pro vs Max vs Ultra](/blog/claude-pro-vs-max-vs-ultra/) and [ChatGPT Go vs Plus vs Pro](/blog/chatgpt-go-vs-plus-vs-pro/).

## Do you need a Mac mini at all?

No. An agent will run on an old laptop, on a small rented server or on the computer you're using now. When I tried Clawdbot for the first time, I made a second user on my MacBook Pro, without admin rights, and ran it there.

The mini became popular because it's small, quiet, always on, and it works with iMessage, which a rented server can't do. If your customers and your team are on WhatsApp, Slack or Telegram, you don't need a Mac for this.

I run Hermes on a Mac Studio in my office that never switches off, and [Grok Bot](/blog/how-to-use-grok-bot/) in the cloud in front of it. The Mac does the long, repetitive work, and the cloud bots are the ones I talk to. If you'd rather have something you can carry, read [best laptop for AI](/blog/best-laptop-for-ai/).

## How to set up a Mac mini for an AI agent

:::steps The first evening
1. Make a separate user for the agent | Give it no admin rights and none of your own logins.
2. Stop the Mac from sleeping | It's in the energy settings, together with starting up again after a power cut.
3. Install the agent | I'd start with [Hermes](/blog/hermes-desktop/), because it can download and manage local models for you.
4. Connect one app that can only read | A calendar is a good first choice.
5. Give it a morning job | And have it message you when it's done, so silence tells you something is wrong.
:::

Once it works, let a local model take the simple jobs and a cloud model the hard ones, and keep the agent waiting for your yes before it sends anything.

![A Mac mini agent setup: phone messages the agent on the Mac, the agent uses a local model for simple jobs and a cloud model for hard ones, and asks before sending](/assets/blog/mac-mini-for-ai/agent-setup.webp "How the pieces fit together.")

Plan for the day it stops. My office Mac went offline for days once, and 20 scheduled runs were missed. A cheap battery backup helps with power cuts, and a daily "I'm still here" message helps with everything else.

## When should you buy something else?

| If you want to | Look at |
| --- | --- |
| Run the really large open models | A Mac Studio with 128GB of memory or more, and [how it compares with the DGX Spark](/blog/dgx-spark-vs-mac-studio/) |
| Make a lot of images or video | A PC with an NVIDIA graphics card, which is faster for that |
| Run agents and never think about hardware | A hosted assistant, from $20 a month |
| Try all of this first | The computer you already have |

I'd try it on your own machine for two weeks, and buy the Mac when you know which jobs it will do. The agent you put on it will change your week more than the machine does, and I've compared the two big ones in [Hermes Agent vs OpenClaw](/blog/hermes-agent-vs-openclaw/).

## Quick answers

### Is the Mac mini enough for AI?

Yes, for running agents that use a cloud model, even with 16GB. To run good models on the Mac itself, get at least 32GB, and 48GB or more if you can.

### What Mac mini should I get for AI?

The M6 at $899 for hosting an agent. The M5 Pro with 48GB or 64GB if you want to run models locally.

### Why is everyone buying a Mac mini for AI?

It's small, quiet and cheap to leave on, it works with iMessage, and it keeps your agent off your main computer.

### Can a Mac mini replace ChatGPT?

For simple jobs, a local model can. For hard questions, long documents and images, the paid services are still better.

### Can I add memory to a Mac mini later?

No. The memory is part of the chip, so choose it when you order.
