---
title: NVIDIA NOCA explained, plus 6 GitHub repos
date: 2026-12-23
topic: ai-agents-for-business
description: NVIDIA NOCA is a free, open-source agent that uses a computer like a person does. How it works, how it stays inside limits, and six more repos worth opening.
keywords: NVIDIA NOCA, what is noca ai, nvidia open source ai agent, trending github repos
deck: https://prixgigdev3.github.io/nvidia-noca-github-repos/
draft: false
invite_title: Too many repos, one free weekend
invite: Ask the founders in the Scale Autonomously community which agents they still run a month later, then pick one and test that.
---

NVIDIA NOCA is a free, open-source AI agent that operates a computer the way a person does, through the desktop, the browser and the terminal. The name stands for NVIDIA-Labs Open Computer Agent, the code is [on GitHub](https://github.com/NVIDIA/NOCA) under the Apache 2.0 licence, and NVIDIA calls it an experimental toolkit for researchers. NVIDIA is also buying [Hugging Face, the site where open models are published](/blog/what-is-hugging-face/).

It was the top trending project on GitHub on December 23, 2026. So before you clear your weekend for it, it helps to know what it does, what it's safe to do with it, and whether one of the other repos trending this month suits you better.

## What is NOCA used for?

NOCA does work inside software that has no API. An agent that can only call APIs is stuck when it meets an old accounting package or a supplier portal, and an agent that can see the screen and use a mouse isn't.

NVIDIA's recorded demos include working out where a photo was taken, booking a multi-leg train trip within a budget, rebuilding a 3D part from a video, answering comments in a shared document, and fixing a circuit board design in KiCad. Those are the company's own recordings, sped up, so treat them as a picture of what's possible on a good run.

![NVIDIA’s recorded NOCA demos, including finding where a photo was taken, booking a train trip and fixing a circuit board](/assets/blog/nvidia-noca/slide-08.webp "The demo jobs NVIDIA recorded, sped up for the videos.")

## How does NOCA work?

There are three separate places involved, and the separation is what makes it interesting.

:::steps Where each part runs
1. Your own machine | It runs the NOCA command line tool and holds your passwords and model keys.
2. A sandbox | The agent runs in here, with limited network access, and it can suggest actions but can't see those keys.
3. A separate virtual machine | This holds the apps, and it's where the clicking and typing happens.
:::

One part of the agent plans the job, another carries it out, and a third checks the evidence before anything can be marked as done. You bring your own AI model, and any endpoint that follows the OpenAI format works.

![NOCA architecture: the host machine keeps the keys, the agent runs in a sandbox, and a separate virtual machine holds the apps it controls](/assets/blog/nvidia-noca/slide-05.webp "NOCA keeps the keys, the agent and the target apps in three separate places.")

## What do you need to run NOCA?

It's a developer setup, going by [NVIDIA's documentation](https://docs.nvidia.com/noca).

:::checklist Before you install NOCA
- A Linux machine, a Mac with Apple silicon, or Windows through WSL2
- Docker, plus a tool called Cosign that checks the download is genuine
- A second desktop for the agent to work on, which can be a virtual machine or a spare computer
- An AI model with an API key, since NOCA doesn't come with one
:::

If that list puts you off, you probably want a finished app. [OpenAI Skydive](/blog/openai-skydive/) controls the computer in front of you while you talk to it, and [Hermes Desktop](/blog/hermes-desktop/) runs your own agents with an installer. NOCA is the one to pick when you want to choose the model yourself and keep the agent on a separate machine.

## How does NVIDIA keep it under control?

NVIDIA [published five controls](https://research.nvidia.com/ai-security/five-controls-help-keep-computer-use-agents-within-scope) that sit outside the model, and I'd use the list to judge any agent that touches a screen.

- **Keys stay out of reach.** Model keys, tool logins and SSH credentials never enter the sandbox.
- **Clicks expire.** If the screen changed since the agent last looked, the action is refused and it has to look again.
- **Nothing gets repeated blindly.** After an interruption it checks what happened, or asks a person, so a form isn't sent twice.
- **An approval covers one action.** If the screen changes before the approved step runs, the approval is thrown away.
- **Done needs proof.** Every requirement has to point to something recorded during the run.

The limits are stated just as plainly. The agent has every permission the logged-in account has, and two of the controls only apply when you run it the standard way. So give it a separate account that can't reach your bank, your payroll or your customer list.

![NOCA’s five safety controls: separation of authority, observation-bound actions, reconciliation, exact-call approvals and evidence-gated completion, plus the limit that it inherits the account’s permissions](/assets/blog/nvidia-noca/slide-06.webp "The five controls and the limit that NVIDIA states next to them.")

## Are the benchmark scores any good?

They're strong with a big gap in them, going by [NVIDIA's paper](https://arxiv.org/abs/2612.29645).

:::stats NOCA's OSWorld results
- 88.1% | Tasks fully completed on OSWorld 1.0.
- 44.4% | Tasks fully completed on the harder OSWorld 2.1.
- 83.0% | Partial credit on OSWorld 2.1, for getting most of the way there.
:::

Partial credit means it got most of the way and stopped short. If you're thinking about real work, more than half of the hard desktop jobs still needed somebody to finish them. Those scores also belong to the model as much as the tool, and NVIDIA ran both of those tests with Claude Opus 5.5.

## Six more GitHub repos trending this month

I matched each one to a job, because a star count tells you what's popular and nothing about whether you need it. The counts are from GitHub on December 23, 2026.

| Repo | What it does | Stars and licence |
| --- | --- | --- |
| [Cinetic](https://github.com/Leonxlnx/cinetic) | Turns a written brief into a short launch film you can edit in code | 11,200, MIT |
| [Agentic Awesome Skills](https://github.com/sickn33/agentic-awesome-skills) | More than 3,913 ready-made skills for tools like Claude Code, Codex and Cursor | 54,600, MIT |
| [Google Skills](https://github.com/google/skills) | Official skills for Google Cloud and Google Ads work | 27,000, Apache 2.0 |
| [Harness2](https://github.com/google-research/harness2) | Tunes the prompts, tools and memory around a model and leaves the model alone | 32,900, Apache 2.0 |
| [Vibe-Trading](https://github.com/HKUDS/Vibe-Trading) | Turns a plain-English market question into a backtest | 42,900, MIT |
| [Anarlog](https://github.com/fastrepl/anarlog) | Records and transcribes meetings on your own computer, with no bot on the call | 13,600, MIT |

Three of them need a warning. Anyone can contribute to Agentic Awesome Skills, so read a skill before you install it. Harness2 is research code, so skip it unless you have a developer. Vibe-Trading's own README calls its live trading connectors experimental, and I wouldn't connect real money to it.

## Which one should you open first?

If you run client calls, start with Anarlog, because you'll use it the same day. If you already work with a coding agent, look through the skills libraries before you write another long prompt.

![Which repo to open for which job: NOCA, Cinetic, Harness2, Agentic Awesome Skills, Google Skills, Vibe-Trading and Anarlog, each matched to one task](/assets/blog/nvidia-noca/slide-16.webp "Match the job first, then open the repo.")

NOCA itself is for the person on your team who enjoys setting up virtual machines. For everyone else, the five controls are the useful bit, and I'd hold any [AI agent you bring into your business](/blog/ai-agents-for-business-by-stage/) to the same list. If you want repos that replace something you're paying for, I keep those in [a separate list](/blog/free-open-source-alternatives/).

## Quick answers

### Is NVIDIA NOCA free?

Yes. The code is open source under Apache 2.0. You still pay for the AI model you connect to it and for the machine it runs on.

### Do I need an NVIDIA graphics card for NOCA?

The project page doesn't list one as a requirement. NOCA calls whichever model endpoint you set up, so the heavy work can happen in the cloud.

### Does NOCA work on Windows?

Yes, through WSL2, which runs Linux inside Windows. Macs need Apple silicon.

### Is NOCA ready for real business use?

NVIDIA describes it as experimental and aimed at researchers. Try it on a spare account with test data first.
