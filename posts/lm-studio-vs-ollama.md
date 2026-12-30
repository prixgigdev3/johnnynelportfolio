---
title: "LM Studio vs Ollama: which one to install"
date: 2026-12-30
topic: open-source-ai
description: LM Studio vs Ollama for people who don't code. Price, speed, privacy, whether they're safe with client files, and which AI model to load first.
keywords: lm studio vs ollama, ollama vs lm studio, ollama alternatives, lm studio alternatives, is ollama safe, is ollama free, what is ollama, is lm studio safe
draft: false
invite_title: Running your first model at home?
invite: Tell the Scale Autonomously community which computer you have and what you want the model to do, and ask which one people with the same machine have settled on.
---

If you want to open an app and start chatting with an AI model on your own computer, install LM Studio. If you want a model running in the background for an AI agent or another program to use, install Ollama. Both are free, both run the same models at about the same speed, and you can have both on one computer.

I've used both on my Mac Studio, where a small local model does the background work for my agents. Most owners who are only trying this out will be happier in LM Studio for the first week.

## LM Studio vs Ollama at a glance

| | LM Studio | Ollama |
| --- | --- | --- |
| Best at | Chatting and trying out models | Running a model for other programs |
| Price on your own computer | Free, at home and at work | Free |
| Paid extras | Cloud models, from $20 a month | Cloud models, from about $17 a month |
| Code | Closed, made by one company | Open source, under the MIT licence |
| Runs on | Mac with an Apple chip, Windows, Linux | Mac, Windows, Linux |
| How you add a model | Search and click | Type one line, or pick it in the app |
| Text it takes in at first, on a small computer | 8,192 tokens | 4,096 tokens |

![LM Studio and Ollama compared: LM Studio is best for chatting and trying out models, Ollama for running a model for other programs, and both are free on your own computer](/assets/blog/lm-studio-vs-ollama/side-by-side.webp "Same models, same speed, different job.")

## What are these two apps?

An AI model is a large file, and it can't do anything until a program loads it and passes your question to it. LM Studio and Ollama are both that program. You download a model once, and from then on it works on your computer without the internet.

LM Studio looks like ChatGPT. It has a chat window, a search page for models and a warning when a model is too big for your machine. Ollama is quieter, since it sits in the background and waits for other apps to ask it something, although it has a simple chat window of its own now.

LM Studio isn't based on Ollama, which is something a lot of people ask. They're made by different companies, and both use the same free engine underneath, called llama.cpp. On a Mac, both can also use Apple's own engine, MLX.

## Which one is faster?

Neither, if you give them the same file and the same settings. [A test from December 20](https://kextcache.com/lm-studio-vs-ollama/) ran one model through both on a Mac mini with 16GB of memory. Ollama wrote 26.9 tokens a second and LM Studio wrote 27.2, and you'd never notice that difference.

What you'd notice is how they're set up on the first day.

| LM Studio | Ollama |
| --- | --- |
| Takes in 8,192 tokens, which is about 6,000 words | Takes in 4,096 tokens, which is about 3,000 words |
| Handles four requests at the same time | Handles one request at a time |
| Refused a model that was too big for the Mac | Loaded the same big model, and the Mac gave no answer in 15 minutes |

![First day settings: LM Studio reads about 6,000 words and four requests at once, Ollama reads about 3,000 words and one request at a time, until you change it](/assets/blog/lm-studio-vs-ollama/first-day-settings.webp "You can change all of these, but only if you know they're there.")

The first of those matters most. When the test pasted in a text of 6,066 tokens, Ollama read 2,050 of them and gave no warning, and LM Studio read all of it. If you hand Ollama a long contract without changing that setting, it can answer from a part of the contract and sound completely sure of itself. The setting is called the context length, and it's [a slider in the Ollama app](https://docs.ollama.com/context-length). Bigger machines start higher, at 32,000 tokens or more.

It matters even more for agents. Hermes Agent needs at least 64,000 tokens, and if you miss that, it forgets what it was doing without telling you.

## Is Ollama free, and is LM Studio free for work?

Yes to both. Ollama's own page says local use is always unlimited, and [LM Studio has been free for work since July 2025](https://lmstudio.ai/blog/free-for-work), with no form to fill in.

They earn their money from the cloud. Ollama Pro costs $200 a year, which comes to $16.67 a month, and it lets you use large models on Ollama's servers. LM Studio has a separate agent app called Bionic, where the paid plans start at $20 a month. You don't need either of them to run a model at home.

## Are Ollama and LM Studio safe?

For private files they're about as safe as your computer is, because the model runs there and your text stays there. Ollama says "We don't see your prompts or data when you run locally", and [LM Studio's privacy policy](https://lmstudio.ai/app-privacy) says that none of your messages, chat histories and documents are sent from your system when you use a local model.

Three things can change that.

:::checklist Before you open a client's file
- Check that the model you picked is a local one. Both apps also offer cloud models, and those do send your text away.
- Keep the app up to date. Ollama had a serious hole that was made public in October 2026 and fixed in version 0.35.0.
- Leave Ollama on its normal setting, where only your own computer can reach it. It has no password, so never open it to your office network or the internet without help from somebody technical.
:::

If you never want Ollama's cloud, you can switch it off completely, and [its FAQ shows the setting](https://docs.ollama.com/faq). I'd do that on any computer that holds client work, because then nobody can pick a cloud model by accident.

## Which model should you load first?

That depends on how much memory your computer has. These are safe first choices, and each one leaves room for the rest of your work.

| Your memory | First model | Download |
| --- | --- | --- |
| 8GB | Qwen3.5 4B | about 4GB |
| 16GB | Qwen3.5 9B | about 7GB |
| 32GB | Muse Glimmer 1.5 | 19GB |
| 48GB or more | Qwen4 35B | 37GB |

I've explained the choices, and what each size can and can't do, in [the best local LLM for your RAM](/blog/best-local-llm/). For [Qwen4](/blog/qwen4/) there's a separate guide, since it's new and the file is so big.

## How do you set it up?

:::steps LM Studio, for a first evening
1. Download it from lmstudio.ai | You need a Mac with an Apple chip, or a Windows computer with 16GB of memory.
2. Search for a model from the table | The app tells you whether it fits your machine.
3. Open a chat and paste in something you know well | Last month's meeting notes are ideal.
4. Turn off your Wi-Fi and ask again | It still answers, and you've seen for yourself that nothing leaves the computer.
:::

For Ollama, download the app from ollama.com, open it and pick a model there. Or type one line in the terminal, which downloads the model the first time and starts it.

```
ollama run qwen3.5:9b
```

After that, an agent such as [Hermes](/blog/hermes-agent-vs-openclaw/) can use it by picking Ollama as its provider. When I ran 17 agents on OpenClaw I had a small model in Ollama do the part that lets agents search their own notes, and that part cost me nothing per use.

## Is there anything better than these two?

For most owners, no. The alternatives are good at narrower things, and I'd only look at them once you've hit a limit.

- **Jan:** an open source chat app that looks a lot like LM Studio, for people who want the code to be public.
- **Strata and AnythingLLM:** two free apps for private files, which I cover in [11 free open source alternatives](/blog/free-open-source-alternatives/).
- **Open WebUI:** a chat page that sits on top of Ollama, useful when several people in the office share one machine.
- **llama.cpp:** the engine underneath, for technical people who want every setting.
- **vLLM:** for developers who serve a model to a lot of people at once.

:::takeaway The short answer
Install LM Studio if you want to chat with a model and see what your computer can do. Install Ollama when an agent or another app needs a model, and raise its context length on the first day. Whichever you choose, pick a model that fits your memory with room to spare.
:::

:::read best-local-llm
:::

## Quick answers

### Is LM Studio better than Ollama?

For chatting and trying out models, yes, because everything is in one window and it warns you when a model is too big. Ollama is better when other programs need to use the model.

### Is Ollama free?

Yes. Running models on your own computer is free and unlimited. You only pay if you choose its cloud models.

### Is Ollama safe?

Yes, for normal use on your own computer, with a current version. It has no password, so don't make it reachable from the internet.

### Do I need both Ollama and LM Studio?

No. Some people keep LM Studio for testing models and Ollama for their agents. They each keep their own copy of a model, so watch your disk space.

### Is LM Studio based on Ollama?

No. They're separate apps from separate companies that happen to use the same engine, llama.cpp.
