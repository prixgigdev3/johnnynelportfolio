---
title: "Open source vs closed source AI: which one your business needs"
seo_title: "Open source vs closed source AI: which one to use"
date: 2026-12-30
topic: open-source-ai
description: Open source vs closed source AI in plain words. What open weight means, which models are open, what each side costs, and when I'd use which in a business.
keywords: open source vs closed source ai, open vs closed ai models, open weight vs open source, what is an open weight model, is chatgpt open source, is claude open source, is grok open source
draft: false
invite_title: Which of your jobs could run on an open model?
invite: Bring one job and what it costs you now to the Scale Autonomously community, and ask who has moved the same job to an open model and what went wrong.
---

A closed AI model runs only on its maker's servers, and you rent it by the month or by use. ChatGPT, Claude and Gemini are closed. An open model can be downloaded, so you can run it on your own computer or at any company you choose, and Qwen, DeepSeek and Meta's Muse Glimmer are open.

Most businesses should use both. I'd pay for a closed model for the work clients see and the jobs that are difficult, and use an open one for private files and for small tasks that run all day.

## What's the difference between open and closed AI?

| | Closed | Open |
| --- | --- | --- |
| Examples | ChatGPT, Claude, Gemini | Muse Glimmer, Qwen4, DeepSeek, gpt-oss |
| Where it runs | The maker's servers | Your computer, or any host |
| How you pay | A monthly plan, or by use | Nothing for the model. You pay for the computer or the host |
| Quality today | The highest | Behind the best, and catching up |
| Your files | Go to the maker | Can stay with you |
| When it changes | When the maker decides | When you decide |
| Setup | Sign in | An hour, or a technical person |

![Closed AI and open AI compared: closed runs on the maker's servers and has the highest quality, open runs on your computer or any host and can keep your files with you](/assets/blog/open-source-vs-closed-source-ai/closed-and-open.webp "Closed means you rent it. Open means you can take a copy home.")

I spent years in music before this, so I think about it the way a musician would. Building everything on a rented model is like releasing music while the label owns your recordings. You did the work, and then the terms change and it was never yours. An open model on your own machine is a recording that you own.

You still rent the best studio for the most important session, though, and that's how I look at the closed models.

## Is open weight the same as open source?

Not quite, and you'll see both words used for the same models. Weights are the file with everything the model learned, and an open weight model lets you download that file.

[The Open Source Initiative](https://opensource.org/ai/faq), which looks after the definition of open source, asks for more. The code has to be open, there has to be information about the training data, and you must be free to use, study, change and share all of it.

:::cards Three levels, from closed to fully open
- **Closed:** You can use it, and you can't download anything. ChatGPT, Claude and Gemini.
- **Open weight:** You can download the model. You can't see what it was trained on. Muse Glimmer, Qwen4, DeepSeek and gpt-oss.
- **Open source:** Weights, code and training data are all public. OLMo, from the research institute Ai2.
:::

![Three levels of openness: closed models can only be used, open weight models can be downloaded, and open source models also publish their code and training data](/assets/blog/open-source-vs-closed-source-ai/three-levels.webp "Most models that people call open source are in the middle.")

For a business owner, the middle level is usually enough. You need to know that you may use it commercially, that you can run it where you like and that nobody can take it back, and the licence tells you all three. In this guide I say "open source" the way most people do, and it includes the open weight ones.

## Which AI models are open source?

:::cards
- **ChatGPT:** closed. OpenAI also has two older open models, called gpt-oss, that you can download.
- **Claude:** closed.
- **Gemini:** closed. Google's open family is called Gemma.
- **Grok:** the current one is closed. xAI has published some older versions.
- **Meta:** Muse Glimmer and Muse Spark Open can be downloaded. Its strongest, Muse Wonder, is closed.
- **DeepSeek and Qwen:** open, except for Qwen4-Max, which stays with Alibaba.
:::

People often ask why OpenAI isn't open, given its name. When it brought out GPT-4 in 2023, it kept the details to itself and [gave competition and safety as the reasons](https://arxiv.org/pdf/2303.08774). It returned to open models in August 2025 with gpt-oss, and ChatGPT itself has stayed closed.

## Which one is better?

Closed models are better at the top. On the Artificial Analysis index of December 30, Claude Opus 5.6 has a score of 65, and the best model you can download, Kimi K3.1 Pro, has 43. That one needs a server room. Among the ones that fit on a good laptop, Muse Glimmer leads with 31.

:::bars The best of each kind, December 30
- **Closed, Claude Opus 5.6:** 65
- **Open, on a server, Kimi K3.1 Pro:** 43
- **Open, on your computer, Muse Glimmer 1.5:** 31
:::

![The best closed model scores 65, the best open model for a server 43, and the best open model for your own computer 31](/assets/blog/open-source-vs-closed-source-ai/scores.webp "Artificial Analysis Intelligence Index, December 30, 2026.")

The gap closes with time. Epoch AI measured in May that the strongest open models were about four months behind the closed ones, and in December that the small ones for laptops were about eleven months behind. So today's free laptop model does roughly what you were paying for at the beginning of the year.

You can see how companies weigh that up. A November 2026 report by the investor Menlo Ventures says open models now handle about one in five tokens that companies use, and get about one in every 25 dollars that they spend. The cheap, repeated work moves to open models, and the difficult work stays with the closed ones.

## What does each one cost?

A closed model is the cheaper way to start, which surprises people. A plan costs $20 a month, and it includes the newest model, the app and somebody else looking after it.

An open model is free to download and then needs a computer. A Mac with 32GB of memory or a graphics card with 24GB is the point where it becomes useful, and I've listed what fits in [the best local LLM for your RAM](/blog/best-local-llm/). If you already own that machine, the running cost is a little electricity. If you'd have to buy it, work out first how long it takes to pay back, and I've done that sum in [local AI vs cloud AI](/blog/local-ai-vs-cloud-ai/).

You can also rent an open model from a host, which costs less than most closed ones and needs no hardware. Your text leaves your computer again when you do that.

## When should you use which?

| Use an open model for | Use a closed model for |
| --- | --- |
| Files you've promised to keep private | Anything a client will read |
| Small jobs that repeat all day | Long, difficult jobs with many steps |
| Work that has to continue when a company changes its terms | Questions about facts and current events |
| Places without a good connection | A team that has no technical person |

My own setup has three levels. A small open model runs on my Mac Studio for the work that never stops, like scheduling and monitoring. Larger open models on a server do a good part of the daily work, and a closed model gets the hardest part. In my opinion, open is a good default for agents, and closed is for the problems that really need it.

:::video IY9kVwOtlAg
The three levels I use, and why I want a model that nobody can switch off underneath my agents. It's from July 2026, so newer models have come out since.
:::

If you run no agents yet, turn that around. Start with one closed plan, learn what you use it for, and move a job to an open model once you can say exactly what a good result looks like.

## What should you look for in the licence?

| Licence | What it means for you | Models |
| --- | --- | --- |
| Apache 2.0 | Use it, change it and sell what you build | Muse Glimmer, Qwen4, Gemma 4, gpt-oss |
| MIT | The same freedom in a shorter text | DeepSeek |
| The maker's own | Free up to a limit, often on yearly revenue or on selling access | Kimi, Mistral 5, GLM |
| Research or non-commercial | You can try it, and you can't use it for work | Several image and voice models |

Read the licence on the model's own page before you build anything on it. The last row catches people out most often, because those models are free to download too, and [Hugging Face](/blog/what-is-hugging-face/) shows the licence at the top of each page.

## What can go wrong with each?

A closed model can be retired, get more expensive or change how it behaves, and you find out on the day. OpenAI's own list has [more than 80 model names with a switch-off date in 2026](https://developers.openai.com/api/docs/deprecations). Your data is also only as safe as the plan you're on, so look for the setting that keeps your chats out of training.

With an open model, the responsibility moves to you. Nobody updates it, nobody notices when it breaks, and a small one will invent a fact without hesitating. Somebody in the business has to own that, and in a small company it's probably you.

:::takeaway The short answer
Choose closed when quality and ease matter most, and open when privacy, volume or control do. Most owners will end up paying for one closed plan and running one open model next to it, with each job on the side where it fits.
:::

:::read best-open-source-llm
:::

## Quick answers

### Is ChatGPT open source or closed source?

Closed. You can only use it through OpenAI's app and API. OpenAI's downloadable models are called gpt-oss.

### Is Claude open source?

No. Claude runs only on Anthropic's servers and through its cloud partners.

### What is an open weight model?

A model you can download and run yourself, although its maker doesn't publish everything about how it was trained.

### Are there any truly open source AI models?

Yes. OLMo from Ai2 is the best known, with its weights, code and training data all public. It's smaller and weaker than the popular open weight models.

### Is open source AI safe for business?

It can be the most private choice, because the model can run without sending your files anywhere. You have to look after the updates, the access and the checking yourself.
