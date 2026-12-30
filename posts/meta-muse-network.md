---
title: "Meta Muse Network: how it works, what it shares"
date: 2026-12-23
topic: ai-agents-for-business
description: Meta Muse Network lets your AI agent plan with someone else's. How to connect two Muses, what stays private, what it costs and the training setting to check.
keywords: Meta Muse Network, is meta muse safe, meta muse price, what is meta muse used for
deck: https://prixgigdev3.github.io/meta-muse-network/
invite_title: What would you let your agent say for you?
invite: Write down your rules and post them in the Scale Autonomously community. Somebody reading them cold can find the gap before your agent does.
---

Meta Muse Network lets your Muse, which is Meta's personal AI agent, talk directly to the Muses of people you trust so the two agents can sort out plans between them. Meta [launched it on December 21, 2026](https://about.fb.com/news/2026/12/muse-network-connect-your-muses-and-get-more-done-together/), and it's rolling out everywhere Muse is available.

You ask for dinner with a friend next week, your agent asks theirs which evenings are free, and you both get options back. The question I'd want answered before connecting anybody is what my agent tells theirs along the way.

## What is Meta Muse Network?

Muse started in September 2026 as an agent for one person, with its own cloud computer. The Network connects those agents, and everyone keeps their own Muse with its own private context, so they can compare calendars, pass on information and follow up with each other in the background.

Meta built it for people close to you, like a partner, family, good friends and colleagues. Its own examples are school pickups, a birthday dinner, a group trip, a content calendar for a team, and customer follow-ups that wait for your approval.

Shared Spaces launched the same day and it's easy to mix the two up. A Space is a shared page, like a shopping list or a mood board, and the Network is the private line between two agents.

![The Network tab in the Meta Muse app, showing connected people and recent conversations between agents](/assets/blog/meta-muse-network/slide-04.webp "The Network tab, where each connection has its own conversation.")

## How do you connect two Muses?

:::steps Connecting two Muses
1. Open the Network tab | It's in the side menu of the Muse app, or you can ask your Muse to do it.
2. Send an invitation link | Create the link and send it to the person yourself.
3. Both of you confirm | They open it, and you each check the details before anything connects.
4. Set the first rules | Your Muse asks about the relationship and what it's allowed to share.
:::

The link works once and expires after seven days. Invitations also have to come from a Facebook friend or someone you follow on Instagram who follows you back, which Meta added [to keep impostors out](https://muse.ai/blog/how-we-built-muse-network).

## What does your Muse share?

By default it coordinates the plan and asks you before sharing anything else that's private. You set the rules for each person in plain words, and a rule for one connection never carries over to another. So your partner could see your whole calendar while a colleague only learns whether you're free or busy.

In Meta's own example you ask for dinner with Dalia next week. Your Muse asks Dalia's Muse which evenings are free and checks your calendar on your side, and "Thursday works" is all the other agent needs to hear.

![Meta’s dinner example: your Muse asks Dalia’s Muse which evenings are free, checks your calendar on your side, and only says that Thursday works](/assets/blog/meta-muse-network/slide-06.webp "Dinner gets planned without either agent seeing the other person’s calendar.")

Being specific does most of the work here, and Meta's [help page](https://www.meta.com/help/superintelligence/1657127015639799/) shows the difference.

| Rule | What happens |
| --- | --- |
| "Do not share event titles, locations, attendees or the reasons I'm busy." | Your Muse can offer free times and nothing else, so this one works |
| "Share travel plans" | It doesn't say whose plans or which ones, so your Muse has to guess |

![Muse Network sharing rules: shared plans by default, different rules for a spouse and a colleague, written in plain English, and Meta’s warning to avoid broad rules](/assets/blog/meta-muse-network/slide-09.webp "You set the rules per person, and Meta warns against vague ones like “share whatever is useful”.")

You can watch the whole conversation between the two agents live, and either person can end the connection at any time.

## Is Muse Network safe?

The design is more careful than I expected. Messages go straight from one agent's machine to the other's over an encrypted channel, and Meta says its own servers can confirm who's who but can't carry the messages or read them.

Every incoming message is checked for hidden instructions first, and the agent that reads it can't send anything. It suggests a reply, a separate reviewer checks that against your rules, and anything outside the rules is held for you to drop, reword or approve.

Meta's reasoning is that an agent becomes dangerous when it holds private data, reads messages from outsiders and can also send things out, so it split the reading from the sending.

![The path of an incoming Muse Network message: injection check, isolated agent that can suggest but not send, separate reviewer, then send or hold for you](/assets/blog/meta-muse-network/slide-12.webp "An incoming message passes a check, an agent that can’t send and a separate reviewer.")

Meta is also honest that it can go wrong. The other side may try to mislead your Muse and sometimes succeed, and the model can misread a permission, so checking those threads is your job.

## The training setting most people will miss

You can switch off "Help improve our AI models" in Settings, under Data controls. That covers your chats with your own Muse.

:::takeaway Their setting counts too
It doesn't cover what you share with somebody else's. If their setting is on, the details your agent passes to theirs can be used for training, so for work I'd assume that anything shared could be used that way.
:::

## How do you see and delete what Muse remembers?

Muse keeps notes about you between chats, and you can open them. In the Library tab, tap the three dots, then System files, then the memory folder. Each note shows what was saved and which messages it came from, and you can delete it there. The chat itself has to be deleted separately, [according to TechPP's walkthrough](https://techpp.com/2026/12/21/change-muse-privacy-settings/).

While you're in Settings, look at the connected apps too. Set them to Always ask, so Muse checks with you before it opens your email or calendar, and disconnect the ones you don't use. I'd do all of this before the first invitation goes out, because it decides what your agent has in its head when it starts talking to somebody else's.

## What does Meta Muse cost?

There's no separate price for the Network. Muse has a free tier with a usage limit, a Power plan at $20 a month and a Maximum plan at $100 a month, according to [Meta's own plan page](https://www.meta.com/help/subscriptions/1021145227643680/).

Muse isn't available in every country yet. It reached Australia and the UK in November and the EU in December, and Meta says WhatsApp support for the Network is coming without giving a date.

If you're choosing between assistants on price, Muse is the only one of the big four with a free tier. I've put it next to [Claude Duet, ChatGPT's dots and Grok Bot](/blog/claude-duet/) in one table, and [the December ChatGPT updates](/blog/chatgpt-updates-december-2026/) explain what a dot does. For the longer version, read [how Muse compares with the other three](/blog/grok-bot-vs-claude-duet-dots-muse/).

## How I'd try it first

Start with one person you already plan things with every week. Give your Muse one narrow rule, such as sharing free or busy times for dinner and nothing else, and then read the thread to see what the two agents said.

For business I'd wait before connecting clients. Scheduling and follow-ups are clearly heading towards agents talking to agents, and the people who do well with it will be the ones who can write a clear rule. That's the same skill you need to [brief any agent properly](/blog/grok-bot-best-practices/), so it's worth practising now.

## Quick answers

### Do you have to pay for Meta Muse?

No. There's a free tier with a usage limit, and paid plans start at $20 a month.

### Can the other person see my calendar?

Only if you allow it. Your Muse checks your calendar on your side and can answer with just the times that work.

### Does Muse Network work in WhatsApp?

Not yet. Meta says it will, and it hasn't given a date.
