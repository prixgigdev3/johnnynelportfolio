---
title: "Qwen4: what it does and which computer runs it"
date: 2026-12-30
topic: open-source-ai
description: Qwen4 comes in a free version you can run at home and a paid one that stays with Alibaba. What each one does, the computer you need and what it's good for.
keywords: qwen4, qwen 4, qwen4 35b, qwen4 max, qwen4 ollama, how to run qwen4, is qwen free, qwen4 ram
draft: false
invite_title: Got Qwen4 running on your computer?
invite: Post your machine, the job you gave it and what came back in the Scale Autonomously community, and compare it with what other owners are getting.
---

Qwen4 is Alibaba's newest AI model, and it comes in two versions that you shouldn't mix up. Qwen4-35B-A3B is free to download and runs on a Mac with 32GB of memory or more. Qwen4-Max only runs on Alibaba's servers, and you pay for every use.

If you already own a computer that's big enough, the free one is worth an evening of your time. It's good at sorting, tagging, reading screenshots and small coding jobs, and nothing you give it has to leave your machine. For work a customer will read, I'd still use a paid model.

## Which Qwen4 is which?

| | Qwen4-35B-A3B | Qwen4-Max |
| --- | --- | --- |
| Came out | December 4, 2026 | November 16, 2026 |
| Can you download it? | Yes | No |
| Licence | Apache 2.0, business use allowed | Alibaba's terms of service |
| What you pay | Nothing for the model | $1.50 per million tokens in, $4.50 out |
| Where it runs | Your computer, or any host you choose | Alibaba Cloud |
| How much it can read at once | Up to 1 million tokens | Up to 1 million tokens |

![The two versions of Qwen4 side by side: the 35B one is free, open and runs on your computer, and Max costs $1.50 in and $4.50 out per million tokens and runs on Alibaba Cloud](/assets/blog/qwen4/two-versions.webp "When a video says Qwen4 is free, it means the one on the left.")

[A token](/blog/ai-terms-explained/) is a piece of a word, and a thousand of them come to about 750 words. The 35B in the name is the size, 35 billion parameters, and A3B means that only 3 billion of those are active for each token. That's why it's quick for its size.

The free version reads text, images and video according to [its page on Hugging Face](https://huggingface.co/Qwen/Qwen4-35B-A3B). In Ollama, the app most people will use for it, it reads text and images.

## Is Qwen4 free?

The 35B version is. [The Apache 2.0 licence](/blog/open-source-vs-closed-source-ai/) lets you use it in your business, change it and build it into something you sell, and there's no limit on how much your company may earn. You pay for the computer and the electricity.

You can also rent it from a host without buying any hardware. It costs around $0.06 per million tokens in and $0.36 out on OpenRouter, which is close to nothing for a small business, but then your text does leave your computer again.

## Which computer can run Qwen4?

You want 32GB of memory at the very least, and 48GB is where it gets comfortable. The standard download is 37GB, and once it's loaded it takes about 24GB of memory, because a large lookup table can stay on the drive.

| Your computer's memory | Will Qwen4 run? | What to expect |
| --- | --- | --- |
| 8GB | No | Choose a much smaller model |
| 16GB | Only a heavily squeezed copy | It will be slow and make more mistakes |
| 24GB | Barely | Almost no room left for anything else |
| 32GB | Yes, with a smaller file | About 30 tokens a second on one owner's M5 MacBook Pro |
| 48GB or more | Yes, with the standard download | 63 to 77 tokens a second on an M4 Pro |

![Which computers run Qwen4: 16GB only a squeezed copy, 24GB barely, 32GB yes with a smaller file, and 48GB or more comfortably](/assets/blog/qwen4/which-computer.webp "Memory decides it. The chip mostly changes the speed.")

Those speeds were measured by other people on their own machines. [Flavio Copes ran it on a 48GB MacBook Pro](https://flaviocopes.com/qwen4-35b-a3b/), and [the 32GB result comes from one owner's session](https://onevium.com/blog/qwen4-35b-a3b-32gb-mac), with 28.8GB of the memory in use, so close your browser tabs first. Anything above 20 tokens a second is faster than most people read.

If your computer is smaller than that, don't buy a new one for Qwen4 alone. There's a good model for almost every size in [the best local LLM for your RAM](/blog/best-local-llm/).

## How good is Qwen4?

It's strong for something that runs on a laptop, and it's a long way behind the best paid models. Artificial Analysis gives models one score across many tests, and that puts the three side by side.

:::bars Artificial Analysis Intelligence Index, December 30
- **Claude Opus 5.6:** 65
- **Muse Glimmer 1.5:** 31
- **Qwen4-35B-A3B:** 24
:::

Muse Glimmer is Meta's free model, it came out two weeks after Qwen4 and it runs on similar computers. It scores higher, and Qwen4 is the faster of the two, so I'd try them both on one of your own jobs before you delete either.

The most useful test I found for an owner is a dull one. Flavio Copes had Qwen4 tag 200 posts by subject, and it got 76% of them right in about three and a half minutes, with nothing to pay. That's a fine first pass when a person looks over the result, and it's not something you'd leave alone.

It can slip on numbers too. In another test it read a quote and gave the total as 1,080 when it was 1,070, so check every amount it hands you.

## What would I use Qwen4 for?

:::cards
- **Sorting:** customer messages, survey answers or expenses into groups, with you checking the odd ones.
- **Private reading:** contracts, staff notes or client files that you don't want on anyone's server.
- **Screenshots:** pulling the text or the fields out of a picture.
- **Repeated agent work:** the small steps an agent does all day, where a paid model runs up the bill.
:::

I'd keep a paid model for the proposal, the sales page and the answer to an angry customer. My own setup is split the same way. A small local model on my Mac Studio does the background work that never stops, and a paid model gets the hardest part.

## How do you run Qwen4 on your computer?

:::steps The shortest way in
1. Check your memory | On a Mac, click the Apple menu and then About This Mac. On Windows, look under Settings, System, About.
2. Install Ollama | It's free, for Mac, Windows and Linux. If you'd rather click than type, install LM Studio and search for Qwen4 in there.
3. Download the model | In Ollama, type the command below. It's 37GB, so start it before you go to bed.
4. Give it a job you've already done | Use last week's work, so that you know the right answer.
5. Turn thinking on for anything that has to be right | It's slower, and it made fewer mistakes in the coding test I read.
:::

```
ollama run qwen4
```

The same Ollama page also has commands to use Qwen4 inside [Hermes Agent](/blog/hermes-desktop/), OpenClaw and Claude Code. If you haven't chosen an app yet, I've compared [LM Studio and Ollama](/blog/lm-studio-vs-ollama/) for people who don't code.

## Is Qwen4 safe for customer data?

The downloaded one is, as far as the model goes, because it runs on your machine and sends nothing to Alibaba. You still have to look after that computer, its backups and any agent you connect to it.

The other ways in are different. The Qwen chat website stores your data in Singapore, and its policy lets it use content with names removed to improve its models. Qwen4-Max is an Alibaba service, and [in Frankfurt it's only offered with processing that can happen in mainland China](https://datanorth.ai/news/qwen4-max-api-cost-per-task). I go through the rest of them in [Chinese AI models and whether they're safe for a business](/blog/chinese-ai-models/).

:::takeaway The short answer
Download Qwen4-35B-A3B if you have 32GB of memory or more and a pile of private or repetitive work. Leave Qwen4-Max to developers who compare prices for a living. For anything your customers will read, use a stronger paid model and check it yourself.
:::

:::read best-local-llm
:::

## Quick answers

### Is Qwen AI free to use?

The Qwen4-35B-A3B model is free to download and use, also in a business. Qwen4-Max is paid by the token through Alibaba Cloud.

### Is Qwen owned by Alibaba?

Yes. The Qwen team is part of Alibaba, the Chinese technology company, and it publishes the open versions on Hugging Face.

### How much RAM does Qwen4 need?

About 24GB for the model itself, so a computer with 32GB is the practical minimum and 48GB is comfortable.

### Is Qwen4-Max open source?

No. Alibaba hasn't released the files, so it only runs as a hosted service.

### Is Qwen4 better than Claude?

No, not overall. Claude Opus 5.6 scores 65 on the Artificial Analysis index and Qwen4-35B-A3B scores 24. Qwen4 wins on price and on keeping your files at home.
