---
title: "Grok Bot updates: every big change since 1.0"
date: 2026-12-23
topic: ai-agents-for-business
description: Grok Bot updates from version 1.0 to 1.12.1, in plain words. Event-based routines, per-tool permissions, Vault payments, web apps, and what to switch on first.
keywords: Grok Bot updates, grok bot 1.12.1, grok bot routines, event-based routines, grok bot changelog
deck: https://prixgigdev3.github.io/grokbot-updates/
invite_title: Which timer would you replace first?
invite: Show us the routine you want to switch to events, and compare notes with other founders in the Scale Autonomously community.
---

The Grok Bot updates since version 1.0 have moved it from an assistant you check on to one that starts work when something happens. The biggest change is event-based routines, which arrived on November 30, 2026. The newest version I could find is 1.12.1, from December 16.

There have been more than a dozen releases in five weeks, and most of the notes are small fixes. These are the ones that change how you'd run a bot in a business, taken from [the official changelog](https://grok.com/product/bot/changelog).

## What are the biggest Grok Bot updates?

:::timeline Grok Bot from 1.0 to 1.12.1
- November 11, version 1.0 | Shared bots, meetings, and work in Slack and Teams.
- November 18, version 1.2.3 | Permissions for each tool, so you can block one and allow another.
- November 30, version 1.4.0 | Event-based routines, and routines that can buy within a limit you set.
- December 1, version 1.6.0 | Routines pause and tell you why when they can't run.
- December 3, version 1.7.0 | Pages with comments and live data, and saved logins.
- December 9, version 1.10.0 | Hidden bots and a Do Not Call list.
- December 10, version 1.10.2 | New settings, standing instructions, and team bots you can share.
- December 11, version 1.11.1 | Point and Chat in the Mac menu bar, and maps in Pages.
- December 14, version 1.11.3 | Build and publish web apps, and start a routine from Outlook mail.
- December 16, version 1.12.1 | Cards for code changes, and more shortcuts.
:::

:::video qgRbKLXE_yo
:::

## What are event-based routines?

A normal routine runs on a timer. It wakes up every five minutes, finds nothing new and goes back to sleep, and you pay for each of those checks.

An event-based routine waits for something to happen. An email from a prospect arrives, a payment fails or somebody opens a pull request, and the bot starts then, so it also answers sooner.

![Event-based routines before and after: on a timer the bot checked even when nothing had changed, and now it starts when its event comes in](/assets/blog/grok-bot-updates/slide-04.webp "The bot starts when the event comes in, and stops checking when nothing has changed.")

It can listen to Gmail, Slack, Microsoft Teams, GitHub, Origin, Linear, Sentry, PagerDuty, the bot's own inbox and webhooks, which cover most other tools. Filters keep out the ones you don't care about.

![The ten places a Grok Bot routine can listen to: Slack, GitHub, Origin, Microsoft Teams, Linear, Sentry, PagerDuty, Gmail, the bot’s own inbox and webhooks](/assets/blog/grok-bot-updates/slide-05.webp "Everything an event can come from, as of version 1.4.0.")

The Grok Bot team shared one example on X, from an HR intake routine that moved off its timer.

It used to check 285 times a day, whether or not anything was new. After the switch it ran 12 times and used 94% fewer tokens.

![One routine after moving from a timer to events: from 285 checks a day to 12 runs, with 94% fewer tokens](/assets/blog/grok-bot-updates/slide-06.webp "One HR intake routine, before and after it moved off the timer.")

That's their own figure for a single routine, so expect a different number for yours.

## How do you switch a routine to events?

:::steps Move one routine off its timer
1. Ask for the list | Type "show me every routine I have" and look for the ones that usually find nothing.
2. Pick one | Choose a routine that waits for an email or a message.
3. Ask it to convert | Type "update my routines", or name the one you want and the event it should wait for.
4. Add a filter | Limit it to one sender, one channel or one label.
5. Test it | Send yourself something that should trigger it, and something that shouldn't.
:::

There are limits to know about, and they're on [the triggers help page](https://docs.grok.com/grok-bot/routine-triggers). One routine can run up to 200 times an hour and anything above that fails, so filter busy channels. Slack direct messages can't start a routine, and the bot checks those on a timer instead. A Gmail trigger has to be the only trigger on its routine.

They rolled out in stages from December 1, so check that the option is in your app before you plan around it.

## Which updates give you more control?

Permissions now work tool by tool. Each one can be always allowed, checked automatically, held for your approval or blocked, so a bot can read your CRM freely and still need a yes to write to it.

Routines also stopped failing in silence. If one loses access to Gmail or gets blocked on a page, it pauses and tells you, and you get a card to reconnect it. I'd value that more than most of the bigger features, because a job that quietly stopped is the hardest kind to catch.

You can also ask the bot to opt you out of data broker sites, and it reports back on each one as done, waiting or blocked.

## What about buying and payments?

A routine can now buy something for you up to a price you set. It ships only to an address you saved in the Vault, and if the price is over your limit, it waits for you to press pay.

There's also a setting that approves purchases automatically. I'd leave it off. Buying is one of the five actions that should always wait for your yes, and I explain the rest in [the best practices](/blog/grok-bot-best-practices/).

## What does Grok Bot cost after these updates?

The updates come with every plan that includes Grok Bot. For new customers those [start at $30 a month](https://grok.com/pricing), with higher plans at $100 and $200. A December [price guide](https://cellcog.ai/blog/grok-bot-pricing/) also reports that weekly limits are doubled until January 4. I only found that in one place, so check your own usage page.

There's been a new model behind Grok since December 31 as well, and I've gone through [who can use Grok 5 and what it costs](/blog/grok-5/).

## What should you switch on first?

Start with event-based routines, because they save usage and answer faster on the same day. After that, set permissions for each tool, and then look at building pages or web apps.

If you haven't set up a bot yet, [the tutorial](/blog/how-to-use-grok-bot/) takes you from the download to a small team, and [the marketing team guide](/blog/ai-marketing-agents/) shows what a few of them can do together. For the features you haven't used before, there's usually a free lesson in [Grok University](/blog/grok-university/).

## Quick answers

### What is the latest version of Grok Bot?

Version 1.12.1, released on December 16, 2026, was the newest in the changelog when I checked on December 23.

### Do event-based routines use credits?

They use them when they run. Waiting for an event doesn't cost anything, which is the advantage over a timer.

### What tasks can Grok Bot routines do?

They can sort email, prepare reports, watch prices, answer in Slack or Teams and start other bots. Keep an approval on anything that sends, buys or deletes.
