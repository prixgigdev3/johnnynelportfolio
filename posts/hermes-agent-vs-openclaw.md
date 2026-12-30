---
title: "Hermes Agent vs OpenClaw: which to run in 2027"
date: 2026-12-30
topic: ai-agents-for-business
description: Hermes vs OpenClaw after the December releases. What each one costs, how they handle approvals and security, what I run myself, and how to move across.
keywords: hermes vs openclaw, hermes agent vs openclaw, openclaw vs hermes, openclaw alternatives, hermes agent alternatives
draft: false
invite_title: Running an agent on your own machine?
invite: Share your setup in the Scale Autonomously community before you connect your email to it, and ask what broke for the people who did it before you.
---

For a business owner starting today, I'd run Hermes Agent. It has a new desktop and phone app, it can live on your own computer or in the maker's cloud, and since December 23 you can set each tool to allow, ask or never. OpenClaw is still a good choice if you're technical, you want it in as many chat apps as possible and you'll look after the security yourself.

Both are free and open source, and you bring your own AI model. I ran 17 agents on OpenClaw on a Mac in my office earlier in 2026, and Hermes does my back-end work now, so I've lived with the good and the bad of each.

## Hermes vs OpenClaw at a glance

| | Hermes Agent | OpenClaw |
| --- | --- | --- |
| Made by | Nous Research | The non-profit OpenClaw Foundation |
| Price | Free, under the MIT licence | Free, under the MIT licence |
| Newest version I checked | 1.1.2, from December 27 | 2026.12.23 |
| Runs on | Your computer, a server, or Hermes Cloud | Your computer or a server you rent |
| Apps | Mac, Windows, Linux, iPhone, iPad and Android | Mac, Windows, Linux, iPhone, Android and a browser app |
| Commands on your machine | A second model checks risky ones and asks you | Run without asking, unless you change it |
| Skills | It can write its own, with an approval step | Large public library, and it learns from use |

![Hermes Agent and OpenClaw compared: maker, price, where they run, apps and what happens before a risky command](/assets/blog/hermes-agent-vs-openclaw/side-by-side.webp "Both are free. The biggest difference is what happens before a risky command.")

The makers have each published a comparison, and naturally each one favours its own. [Nous Research updated its page in November](https://hermesagent.com/compare/openclaw) and [OpenClaw reviewed Hermes's code in August](https://docs.openclaw.ai/start/why-openclaw/openclaw-and-hermes-agent). I took facts from both of them and made up my own mind on the rest.

## What are these two, in plain words?

An agent like this is a program that sits on a computer, connects to an AI model and to your apps, and does jobs for you when you message it. You can reach it from WhatsApp, Telegram or Slack, give it a schedule, and it keeps a memory of what you've told it.

If you've heard of Clawdbot or Moltbot, those are OpenClaw's earlier names. It started in November 2025 and took its current name on January 30, 2026, so older videos, mine included, call it something else.

## Is Hermes better than OpenClaw?

For most owners I think it is, and the reasons are mostly about the last few weeks. [Version 1.0.0 arrived on December 8](/blog/hermes-desktop/) with a redesigned app, and version 1.1 followed on December 23.

:::timeline What changed in Hermes in December
- December 8 | Version 1.0.0, with one sidebar for all your agents and machines.
- December 16 | The phone app comes out.
- December 23 | Version 1.1.0, with permissions for each tool, live voices, and goals that can run for up to 250 turns.
- December 27 | Version 1.1.2, with a history of file changes, and approval cards that show what's about to change.
:::

The permission setting is the one I'd care about. For each tool, you choose allow, ask or deny, and [the strictest rule wins](https://hermesagent.com/docs/user-guide/security). If a scheduled job reaches a tool that's set to ask and nobody is there to answer, it stops.

On the first day I'd allow it to read the calendar, search the web and write a draft. I'd set sending an email, publishing a post and buying something to ask, and I'd deny deleting files, moving money and changing passwords.

![Hermes Agent's three permission settings for each tool, allow, ask and deny, with example tools for a small business under each one](/assets/blog/hermes-agent-vs-openclaw/tool-permissions.webp "How I'd set the tools for a small business on day one.")

OpenClaw does some things better. Its list of chat apps is longer, its public library of skills is huge, and developers who want control over every part of the setup tend to prefer it. It had a big release of its own at the end of August, with an easier installer and a rebuilt browser app.

## Which one is safer?

Neither is safe by default if you hand it everything, because a program that can read your files and send messages is a risk wherever it comes from. The starting settings are different, though.

OpenClaw's own documents say that [sandboxing is off by default](https://docs.openclaw.ai/gateway/sandboxing), which means the agent works directly on your machine, and that it's designed for [one trusted person](https://docs.openclaw.ai/start/why-openclaw/the-trust-boundary) and runs commands without asking. You can change all of that, and you should before you connect anything that matters.

Hermes starts with a second model that looks at risky commands, lets the harmless ones through, blocks the clearly dangerous ones and asks you about the rest. Both of them ignore a stranger who messages your agent until you approve that person.

Hermes has had its own problems. In April 2026 an independent check of version 0.8.0 [reported 4 critical and 9 high-risk findings](https://github.com/NousResearch/hermes-agent/issues/7826) in its starting settings, and I made a security checklist of my own because of it. The permissions for each tool came months later, but I'd still go through a list like this one.

:::checklist What I'd do on either one before connecting my email
- Give it its own user account on the computer, without admin rights.
- Give it its own browser profile, so it can't reach accounts you're logged in to.
- Read a skill before you install it, because it can carry instructions you didn't ask for.
- Set sending, paying and deleting to ask.
- Write down how to switch it off, and try that once.
:::

:::video TNOpaIC1GtM
The security settings to change before you connect anything to Hermes Agent, and how its skills build up over time. I recorded it before version 1.0, so the screens look different now.
:::

## What does it cost to run?

The software is free, and what you pay for is the AI model it uses. When I ran 17 agents on OpenClaw, it came to between $100 and $200 a month in AI models, depending on how much content we made that month. The Mac itself uses less electricity than a light bulb.

Your bill comes from three things, which are the model you choose, how often each job runs and how much it reads every time. A morning brief on a small model costs cents. The same brief every ten minutes on the largest model will make you regret it by Friday.

:::steps Keep the first month cheap
1. Set a spending limit | Do it with the company that sells you the model, before the first scheduled job.
2. Start with one agent and two jobs | A morning brief and one weekly report are enough.
3. Use a small model for the routine work | Save the expensive one for drafts that a customer will read.
4. Read the bill after seven days | Then decide whether to add a third job.
:::

Both can use a model that runs on your own computer, so nothing is charged per message. You need enough memory for that, and I explain how much in [Mac mini for AI](/blog/mac-mini-for-ai/). [Whether that saves money](/blog/local-ai-vs-cloud-ai/) depends on how much it runs.

## What breaks when you run your own agents?

Something will break regularly, and most of all in the beginning. When I was running those 17 agents, the usual causes were a service that limited how often we could call it, an update that changed the format of an answer, or a conversation that got too long, and it often happened at two or three in the morning.

The numbers explain it. If an agent gets each step right 85% of the time, a job with ten steps only comes out right about 20% of the time. So keep the jobs short, have every job report that it ran, and decide who looks at that report.

My office Mac once went offline for days and 20 scheduled runs were missed, so I'd plan for that too. Hermes Cloud and a rented server both keep going when your laptop is closed.

![Why long agent jobs fail: at 85% per step, a one-step job works 85% of the time, a five-step job 44% and a ten-step job 20%](/assets/blog/hermes-agent-vs-openclaw/steps-and-failure.webp "Shorter jobs fail less, whichever agent you choose.")

## How do you move from OpenClaw to Hermes?

Hermes has a command for it. Typing `hermes migrate openclaw` shows you what it would bring across, such as your settings and memory, and waits for you to confirm. Scheduled jobs that don't have a direct match are set aside for you to look at.

I'd keep OpenClaw running on the old jobs for a week while Hermes does the same work next to it, and compare the results before you switch the old one off. Change your passwords and keys afterwards, because the old folder still has copies of them.

## Can you use Hermes and OpenClaw together?

You can, if they have separate jobs, separate accounts and separate folders. In practice, two systems means two sets of updates and two places where something can go wrong, so I'd only do it while you're moving.

A split that works better for me is a hosted front and my own back end. [Grok Bot](/blog/how-to-use-grok-bot/) is where I talk to my team, and Hermes does the long, repetitive work on a Mac Studio that's always on, which keeps the token bill down.

## Which should you run?

:::takeaway The short answer
Run Hermes Agent if you want one tidy app, permissions for each tool and the option of having it hosted. Run OpenClaw if you're comfortable in a terminal and want the widest choice of chat apps and skills. If you don't want to look after a machine at all, use a hosted assistant.
:::

I've compared the hosted ones in [Grok Bot vs Claude Duet vs dots vs Muse](/blog/grok-bot-vs-claude-duet-dots-muse/). And if you haven't decided what the agent should do yet, start with [what to hand off at your stage](/blog/ai-agents-for-business-by-stage/), because that decides which apps and logins the agent will need.

## Quick answers

### Is Hermes better than OpenClaw?

For a business owner I'd say yes, because of its redesigned app, its permissions for each tool and the option to have it hosted. Developers who want more chat apps and more control may still prefer OpenClaw.

### Is OpenClaw still free?

Yes. It's open source under the MIT licence and has no paid plan. You pay for the AI model and for a server if you rent one.

### Can OpenClaw and Hermes be used together?

Yes, with separate jobs and accounts. Most people only run both for a week or two while they move from one to the other.

### Is Clawdbot the same as OpenClaw?

Yes. It was called Clawdbot, then Moltbot for a few days, and it's been OpenClaw since January 30, 2026.

### Do I need a Mac mini for Hermes or OpenClaw?

No. An old laptop, a rented server or your current computer will do, as long as it stays on when the jobs are due.
