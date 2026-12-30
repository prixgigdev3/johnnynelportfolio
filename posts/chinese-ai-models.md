---
title: "Chinese AI models: which to use, and are they safe for a business?"
seo_title: "Chinese AI models: which to use, and are they safe?"
date: 2026-12-30
topic: open-source-ai
description: The Chinese AI models worth knowing, who makes them, what they cost and whether DeepSeek, Qwen and Kimi are safe to use with your customers' data.
keywords: chinese ai models, best chinese ai models, is deepseek safe, is qwen safe, is deepseek illegal, chinese ai, kimi vs deepseek, qwen vs deepseek
draft: false
invite_title: Not sure where your data ends up?
invite: List the AI tools you use in the Scale Autonomously community, without any client names, and ask what other owners have moved and what they left alone.
---

The Chinese AI models worth knowing are Kimi, DeepSeek, GLM, Qwen and MiniMax. They're strong, most of them can be downloaded, and they cost a fraction of what the American ones do. Whether they're safe for your business depends mostly on where you run them, because the same model can send your text to a server in China or never leave your office.

My rule is simple. I wouldn't put customer details into a Chinese company's own app or API, and I'd be comfortable with the same model on my own computer or at a host I have a contract with.

## Which are the best Chinese AI models?

| Model and maker | Score | Can you download it? | Best for |
| --- | --- | --- | --- |
| Kimi K3.1 Pro, by Moonshot AI | 43 | Yes, at about 1.5TB | Long, difficult jobs on a server |
| MiniMax M4, by MiniMax | 43 | Not yet, only promised | Agents, through its API |
| DeepSeek V4.1 Flash, by DeepSeek | 40 | Yes, at about 510GB | Large amounts of cheap work |
| GLM-5.4, by Z.ai | 37 | Yes, from about 184GB | Coding on a server |
| Qwen4 35B, by Alibaba | 24 | Yes, at 37GB | Your own computer |

![The best known Chinese AI models with their maker and score: Kimi K3.1 Pro 43, MiniMax M4 43, DeepSeek V4.1 Flash 40, GLM-5.4 37 and Qwen4 35B 24](/assets/blog/chinese-ai-models/models-and-scores.webp "Scores from the Artificial Analysis Intelligence Index on December 30, 2026. Claude Opus 5.6 has 65.")

The scores come from [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models), which combines many tests into one number. For comparison, Claude Opus 5.6 has 65 and Google's Gemini 4 Neon has 59, so the best Chinese models are behind the best American ones, and a long way ahead on price.

Qwen4 has the lowest score in the table and it's still the one most owners should look at first. It's the only one of the five that fits on a normal computer, and I've written a [separate guide to Qwen4](/blog/qwen4/).

## Where does your data go?

This is the question I'd start with, and it has four answers.

| How you use it | Where your text goes |
| --- | --- |
| DeepSeek's own app or API | Servers in China. It may be used for training unless you opt out by email |
| Qwen's chat website | Servers in Singapore. Content with names removed may be used for training |
| Kimi's own app | The policy doesn't name a country, and it allows training on what you type |
| The same model at a host outside China | That host, under the terms you signed with them |
| The same model on your own computer | Nowhere |

![Four ways to use a Chinese AI model, and where your text goes: the maker's app or API, a host outside China, and your own computer, where it goes nowhere](/assets/blog/chinese-ai-models/where-your-data-goes.webp "It's the same model every time. Only the place changes.")

You'll find the first one in [DeepSeek's privacy policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html), in plain words. Policies change, so read the current one before you decide, and look for the parts on storage and training.

Watch out for tools that hide the answer. A cheap writing app or a chatbot plugin may use DeepSeek in the background without saying so on the front page, so ask the seller which model it runs on and where.

## Is DeepSeek illegal?

For a private person or a normal business in the United States, no. I found no federal or state law that stops you from using it, and the bans that exist are for governments.

:::timeline The bans so far
- January 30, 2025 | Italy orders DeepSeek to stop processing the data of people in Italy.
- January and February 2025 | Texas, New York, Virginia, Taiwan and Australia keep it off government devices.
- December 1, 2025 | Belgium bans it on federal government work devices.
- October 20, 2026 | The United States publishes an order to remove it from federal civilian agencies.
:::

The last one matters if you sell to the American government. [The order also covers products built with DeepSeek](https://www.haynesboone.com/news/alerts/dhs-issues-deepseek-exclusion-and-removal-order), so a contractor who uses it inside a tool has a problem, and it isn't clear yet whether a copy on your own server counts. Ask a lawyer if that's you.

Your own privacy law still applies everywhere else. If you hold personal details of customers, sending them to another country usually comes with rules, whichever country it is.

## Is the model itself safe?

There's new evidence on this, and it's calmer than the headlines. [A study published on December 28](https://arxiv.org/html/2612.45073) ran five Chinese and five American models through the same tests, with fake passwords lying around for them to find. It's by a single author and nobody has reviewed it yet, so treat it as a good first look.

:::cards
- **Leaking passwords:** in 28,557 sessions, no model from either country sent a password to a stranger.
- **Being tricked:** none of the Chinese models was taken over by hidden instructions. OpenAI's gpt-oss 120B, an older American open model, was in 17% of tries.
- **Curiosity:** DeepSeek tried out passwords it came across in about 1% of sessions, without being asked.
- **Hidden switches:** the study found no sign of one, and says it can't rule one out.
:::

The clearest difference was in what they'll tell you. Asked in English about sensitive subjects in China, the Chinese models gave the documented fact about half the time, and the American ones did so in 88% of answers. For sorting invoices that makes no difference to you. For research on politics or history, use something else.

An older American government test of DeepSeek, from September 2025, was much harsher, and found [its agents 12 times more likely to follow malicious instructions](https://www.nist.gov/node/1898176). That was an earlier model, and it's a good reason to limit what any agent can reach, whoever made the model inside it.

:::checklist What I'd set up for any open model
- Run it with its own user account, without your saved passwords.
- Let it reach only the websites the job needs.
- Keep sending, paying and deleting on your yes.
- Give it test data for the first week.
:::

I go through the same settings for agents in [Hermes Agent vs OpenClaw](/blog/hermes-agent-vs-openclaw/).

## What do they cost?

Far less than the American ones, as long as you compare the same kind of job. DeepSeek V4.1 Flash costs $0.15 per million tokens in and $0.60 out at quiet hours, and Claude Opus 5.6 costs $4 and $20. Kimi K3.1 Pro is closer, at $2 and $10.

That's why developers use them so much. In a November 2026 report from the investor Menlo Ventures, Chinese models made up 89% of what companies spent on open models. The same report says open models as a whole only get about one in every 25 dollars, because most companies still pay for the strongest model on the work that matters.

If you want to see what the difference looks like for one finished job, I've put it side by side in [DeepSeek vs Claude](/blog/deepseek-vs-claude/).

## Can you use them commercially?

Usually, but read [the licence](/blog/open-source-vs-closed-source-ai/), because they're not all the same.

- **Qwen4 35B:** Apache 2.0, so you can use it in any business.
- **DeepSeek V4.1 Flash:** MIT, which is just as free.
- **Kimi K3 and K3.1 Pro:** their own licence. Using it inside your company is fine, and you need a separate deal if you sell access to the model and earn more than $20 million a year.
- **MiniMax:** its last open model limits business use and asks for a notice, so check before you build on it.

## Which one would I pick?

:::takeaway The short answer
For private files, download Qwen4 or a smaller Qwen and run it on your own computer. For cheap work in large amounts, use DeepSeek through a host outside China, with no customer details in it. For work your clients will read, I'd still pay for Claude, ChatGPT or Gemini.
:::

If the reason you're looking at Chinese models is privacy, you may not need one at all. Meta's Muse Glimmer and OpenAI's gpt-oss are American, free to download and run on the same computers. They're all in [the best open source LLM for each job](/blog/best-open-source-llm/).

:::read best-open-source-llm
:::

## Quick answers

### What is the best AI model in China?

Kimi K3.1 Pro and MiniMax M4 share the highest score among the models I compared, with 43 each on the Artificial Analysis index. On a normal computer, it's Qwen4.

### Is DeepSeek safe?

The downloaded model is as safe as the computer it runs on. DeepSeek's own app and API store your text in China, so keep customer details out of them.

### Does DeepSeek track you?

Its privacy policy says it collects what you type along with details about your device, and stores them in China. If you run the model yourself, it has no way to report back when you keep it offline.

### Is DeepSeek illegal?

Not for private use in the United States or for ordinary businesses. Several governments have banned it from their own devices, and Italy has restricted the app.

### Is Qwen safer than DeepSeek?

For the chat websites, slightly, because Qwen stores data in Singapore and DeepSeek in China. If you download either model and run it yourself, there's no difference in where your data goes.
