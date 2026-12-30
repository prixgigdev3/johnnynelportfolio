---
title: "Hermes Desktop: what's new and how to install it"
date: 2026-12-23
topic: ai-agents-for-business
description: Hermes Desktop is a free, open-source app for running AI agents on your own machines. What the December redesign changed, how to install it and what it costs.
keywords: Hermes Desktop, hermes desktop download, hermes agent desktop, hermes desktop windows, is hermes desktop free
deck: https://prixgigdev3.github.io/hermes-desktop-update/
draft: false
invite_title: Run it yourself, or pay for a hosted bot?
invite: I use both, so ask me inside the Scale Autonomously community which jobs I give to each one and why.
---

Hermes Desktop is a free, open-source app from Nous Research for running AI agents on your own computer or server and managing them in one window. A full redesign shipped as version 1.0.0 on December 8, 2026, and it's switched on by default when you install or update.

The agent behind it, [Hermes Agent](https://github.com/NousResearch/hermes-agent), is one of the most starred projects on GitHub. Until this month you had to be comfortable in a terminal to get much out of it, and the new app changes that for most of the everyday work.

:::video 0hWIgxEdehQ
:::

## What is Hermes Desktop used for?

You use it to talk to your agents, give them jobs, put those jobs on a schedule and see what they did. The agents can run on the laptop in front of you, on a server at home or in the cloud, and they all show up in the same place.

The difference from a hosted bot is control. Your agents, their memory and their files live on machines you own, and you choose which AI model each one uses.

## What's new in the redesign?

These are the changes you'll notice in the first ten minutes.

- **One sidebar.** Chats sit under the agent they belong to, and you can pin the ones you use most. Before, it was a single long list.
- **All your machines.** Every connected computer stays visible, so you can see which device each agent runs on.
- **A page for each agent.** Instructions, model, channels, memory and history are together.
- **Routines.** Start from a template such as a morning brief, set the schedule, and check whether it ran, with pause and retry beside it.
- **Bot Screen.** Watch the agent use its own screen, step in for a login or a payment, and hand it back.
- **Memory Graph.** See its skills and memories as a map, and filter by all, used or learned.

![The new Hermes Desktop sidebar, with chats grouped under each agent and the device it runs on](/assets/blog/hermes-desktop/slide-03.webp "Chats are grouped by agent now, with the device each one runs on.")

Routines used to be scheduled jobs that you set up and then lost track of. Now there's one list with the run history, and you can pause or retry any of them from the same screen.

![Hermes Desktop routines, with a template picker for a new routine and a list showing the schedule and next run](/assets/blog/hermes-desktop/slide-07.webp "Pick a template, set the schedule, then check how it ran.")

Bot Screen is the one I'd test first, because logins, security codes and payments are where agents get stuck. According to the docs it needs a Linux host, such as a server or Hermes Cloud, so it won't work with every setup.

![Hermes Bot Screen, where you watch the agent’s own screen, take over for a login or payment, and hand control back](/assets/blog/hermes-desktop/slide-09.webp "Take over for the login, then hand the screen back.")

The Memory Graph is worth opening once a week. You can reach it from the command palette or the status bar, and it's the quickest way to find something your agent has learned wrong.

![The Hermes Memory Graph and the command palette entry that opens it](/assets/blog/hermes-desktop/slide-10.webp "The Memory Graph maps what an agent has learned and used.")

If you don't like the new look, the old one is still there under Settings and then Appearance, as the classic layout.

## How do you install Hermes Desktop?

:::steps Install it on your computer
1. Download it | Get the version for your system from [the Hermes site](https://hermesagent.com/desktop).
2. Install it | Macs with Apple silicon get a packaged app. On Windows, use the Microsoft Store or the installer. On Linux, install from the terminal.
3. Connect a model | Add an API key for the AI model you want, or point it at a local one.
4. Create one agent | Give it a name, one job and a line about what it must never do.
5. Run a small task | Pick something you can check in a minute.
:::

If you already have Hermes in the terminal, type `hermes update` and then `hermes desktop`. The version I checked was 1.0.8, from around December 20, so yours may be newer. The [user guide](https://hermesagent.com/docs/user-guide/desktop) covers connecting more than one machine.

### How do you update or remove it?

The app looks for updates in the background and shows a button when one is ready. If you've connected other machines, it updates those first and itself last.

To remove it, go to Settings, then About, then Danger zone. You can take off only the app, take off the app and the agent and keep your data, or delete everything. Choose the middle one if you might come back, because your agents' memory stays on the machine.

## Is Hermes Desktop free?

The app is free and open source under the MIT licence. What you pay for is the AI model it calls and any server you rent. If you want a free one, I list [the best models for an agent](/blog/best-open-source-llm/). If you like that trade, there are [eleven more free tools](/blog/free-open-source-alternatives/) that work the same way.

That can work out cheaper or more expensive than a subscription, depending on how much your agents do. Set a spending limit with your model provider before you put anything on a schedule, because a routine that loops overnight runs on your card.

## Is it safe to give an agent your computer?

An agent on your own machine can reach whatever you let it reach. The setting that allows remote agents to use your computer is off by default, and I'd leave it off until you have a reason to change it.

:::callout Before you turn on remote access
Use a separate user account or an old laptop, keep banking and client files off it, and start with jobs that only read. Give it the ability to send or delete after it has done the reading jobs well for a week.
:::

[Are AI agents safe](/blog/are-ai-agents-safe/) shows how agents go wrong and what to keep out of their reach.

## Hermes Desktop or a hosted bot?

| If you want | Pick |
| --- | --- |
| Your data and agents on your own machines | Hermes Desktop |
| To choose and swap AI models yourself | Hermes Desktop |
| Somebody else to handle updates and uptime | A hosted bot |
| To be running in fifteen minutes | A hosted bot |
| An agent that works inside desktop software | [NVIDIA NOCA](/blog/nvidia-noca/), if you have a developer |

I use a hosted setup for my main team, and hosting some of the work yourself comes with a cost I know well. My office Mac went offline for days, and 20 scheduled runs were missed. If you run agents on your own hardware, decide who notices when it stops. Before you buy a machine for it, look at [what a Mac mini can run](/blog/mac-mini-for-ai/).

If the hosted route sounds better, start with [the Grok Bot tutorial](/blog/how-to-use-grok-bot/). If you're still deciding what an agent should do for you at all, start with [the stages guide](/blog/ai-agents-for-business-by-stage/). And if you haven't picked the agent itself yet, read [Hermes Agent vs OpenClaw](/blog/hermes-agent-vs-openclaw/).

## Quick answers

### Does Hermes Desktop work on Windows?

Yes. You can install it from the Microsoft Store or with the Windows installer.

### Who makes Hermes Desktop?

Nous Research, an AI lab that also publishes open models.

### Is there a mobile app for Hermes?

Yes, a mobile app came out on December 16, 2026.
