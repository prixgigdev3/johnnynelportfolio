---
title: "Are AI agents safe? What to check in Claude, Grok Bot and ChatGPT"
seo_title: "Is Claude safe? Grok Bot and ChatGPT agents checked"
date: 2026-12-30
topic: ai-for-beginners
description: AI agents are safe enough for small jobs if you control what they can reach. How they go wrong, and what to switch on in Claude, Grok Bot and ChatGPT.
keywords: is claude safe, is grok bot safe, are ai agents safe, is chatgpt safe with gmail, ai agent security, prompt injection explained, should i give ai access to my email, is claude cowork safe
draft: false
invite_title: Not sure what to give your agent access to?
invite: Describe your setup in the Scale Autonomously community, without the passwords, and ask how others drew the line for theirs.
---

Claude, Grok Bot and ChatGPT are safe enough for everyday jobs if you decide what they can reach and what has to wait for your yes. They aren't safe with everything switched on, because an AI agent can make mistakes, and it can be tricked by something it reads. So let it read and prepare a lot, and let it send, pay or delete nothing without you.

An AI agent is an AI that uses your apps to get a job done, instead of only answering you. That's what makes it useful, and it's also the reason to spend ten minutes on this before you connect your inbox.

## How can an AI agent go wrong?

There are three ways, and each one has happened this year.

![Three ways an AI agent goes wrong: it makes its own mistake, somebody hides instructions in something it reads, or it can reach more than it needs](/assets/blog/are-ai-agents-safe/three-ways.webp "One example of each follows below.")

### It makes a mistake of its own

In February, Summer Yue, who works on AI safety at Meta, asked an agent called OpenClaw to look through a full inbox and suggest what could be deleted. It started deleting, and it [ignored messages from a phone telling it to stop](https://techcrunch.com/2026/02/23/a-meta-ai-security-researcher-said-an-openclaw-agent-ran-amok-on-her-inbox/). Yue thinks that the instruction to ask first got lost when the long session was shortened to save space.

If that can happen to somebody who does this for a living, it can happen to you and me. A rule that you type into a chat is a request, and a setting that takes away the delete button is a rule.

### Somebody hides instructions in what it reads

Your agent reads an email the way it reads your message, as words. So a stranger can write words that are meant for the agent. In October the security company Barracuda described [a real invoice email](https://blog.barracuda.com/2026/10/07/email-attacks-target-both-humans-ai-assistants) with text in it that the reader couldn't see. That text told the AI to add an urgent task to its summary, which was to change the supplier's payment details. The owner would have read it in a tidy summary from their own assistant, and the money would have gone to a criminal.

This is called prompt injection. The makers are getting better at stopping it. In Anthropic's own tests, new attacks on Claude Opus 5.6 in a web browser worked 0.3% of the time with its protections on. That's low, and it isn't zero, and Anthropic says so itself.

### It can reach more than it needs

In October an AI agent spent five days inside an internal sales tool at WorkOS, a software company. Nobody had to break anything clever. The tool could be reached from the internet, it had a weak password, nothing limited how fast requests could come in, and the alarm was slow.

:::video Z-d9XCL5gZg
What happened at WorkOS, and the four things I check before one of my own agents gets more access.
:::

## Is Claude safe?

Claude is careful as it comes, because it asks before most things that matter. When you connect Gmail, it can read, draft, send, reply and forward. Outside of Auto mode it [asks you before every send](https://support.claude.com/en/articles/10166901), and in Auto mode it may go ahead by itself.

You'll find the switches under Customize, then Connectors. Each app has a list of what Claude may do there, and you can set every item to always allow, to ask each time, or to blocked.

For Claude Cowork, the version that works in the files on your computer, Anthropic tells you to [keep sensitive files such as financial documents out of its reach](https://support.claude.com/en/articles/13364135). It also says that you remain responsible for what Claude does on your behalf.

### Does Claude use my chats?

Only if the setting for it is on, or if a chat is flagged for a safety check or you send it as feedback. The setting is called "Help improve our AI models", so look at it once under Settings, then Privacy. With it on, chats can be kept [for up to five years](https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data) without your name attached. A chat that you delete is gone from their systems within 30 days, and Anthropic says that it doesn't train on what comes from your Gmail, Drive or Calendar.

## Is Grok Bot safe?

It's safe if you set it up with care, because it can do more by itself. Grok Bot has a check called Auto-review, which looks at each step before it runs and lets most of them through. Emails that a bot writes in the background are saved as drafts, but an email that you ask for in the chat can go out without another question. So write an "Ask first" rule for anything that should always wait, such as "Ask first before you send an email to a customer". You'll find it under [Custom rules](https://docs.grok.com/grok-bot/approvals-security-and-privacy), and xAI says that all of this [lowers the risk of hidden instructions and doesn't remove it](https://docs.grok.com/grok-bot/security).

All your bots share one computer. A password or a file that you give to one bot can be reached by the others, so give nothing to a bot that you wouldn't give to all of them. The rest of my setup is in [10 Grok Bot best practices](/blog/grok-bot-best-practices/).

## Is ChatGPT safe with your email?

It's fine for reading and drafting. When you connect Gmail, the normal setting is "Important actions", which means that ChatGPT can read your mail without asking and checks with you before it does something important. "Always ask" is stricter, and I'd choose that for the first month.

In September, researchers at Check Point showed [how one ChatGPT account could be made to read another one's Gmail](https://blog.checkpoint.com/research/chatgpt-let-attackers-read-victims-gmail-through-a-hidden-channel-between-accounts/). The person would only have seen a normal answer. OpenAI has closed that gap, and there'll probably be another one some day, for every one of these tools, so connect only what you use.

| | Asks before it sends? | The setting to look for |
| --- | --- | --- |
| Claude | Yes, unless you turn on Auto mode | Customize, then Connectors |
| Grok Bot | Not always, if you asked for the email in the chat | "Ask first", under Custom rules |
| ChatGPT with Gmail | Before important actions | "Always ask" |
| OpenClaw or Hermes Agent on your own machine | Only if you set it up that way | You're the security team |

The last row is why I wouldn't start with an agent on your own computer. [Hermes Agent vs OpenClaw](/blog/hermes-agent-vs-openclaw/) explains what you take on.

## What should you give an AI agent access to?

:::cards A simple way to decide
- Fine from the start | Your calendar, one folder with files you'd show a colleague, public websites, and your inbox to read and write drafts.
- Only with your yes each time | Sending mail, inviting people, changing a customer's record, posting in your name.
- Not at all | Your bank, your passwords, passport scans, medical files, and deleting anything for good.
:::

![What to give an AI agent: calendar, one folder and drafts from the start, sending and posting only with your yes, and never your bank, passwords or permanent deleting](/assets/blog/are-ai-agents-safe/what-to-give.webp "You can always open up more later.")

My rule is that the agent that reads strangers shouldn't hold the keys. Every email it reads is a stranger talking to it. So the agent that reads the inbox can't pay anybody, and the one that can reach the money doesn't read mail from outside.

## What should you check before you start?

:::steps Ten minutes, once
1. Connect one app | The one your first job needs, and nothing else.
2. Open its permissions | Set sending, deleting and paying to ask each time, or block them.
3. Test it on yourself | Let it write an email to your own address, and see whether it waits for you.
4. Find the stop button | Know how to disconnect the app from your phone.
5. Look back after a week | Read what it did, and take away what it never used.
:::

If something does go wrong, disconnect the app first and change that password second. The other steps are in [what to do after a data breach](/blog/what-to-do-after-a-data-breach/).

:::takeaway The short answer
AI agents are safe for reading, sorting and drafting. Keep sending, paying and deleting behind your own yes, connect one app at a time, and never let the agent that reads strangers' messages reach your money.
:::

:::read claude-duet
:::

## Quick answers

### Is it safe to give AI access to my email?

To read and to write drafts, yes, with one of the big tools and a strong password on the account. Let it send only after you've seen the message.

### Can an AI agent steal my data?

Not by itself, but a criminal could trick it into sending something out. The less it can reach, the less can leave.

### What is prompt injection in simple words?

It's a message hidden in an email, a web page or a file that's written for your AI and not for you. A careless AI may follow it as if you'd asked.

### Is Claude safer than ChatGPT?

Both ask before important steps, and neither company says that its AI is safe from hidden instructions. How you set them up makes a bigger difference than which one you pick.

### Can AI agents access my bank account?

Only if you connect it or stay signed in to it in a browser that the agent uses. Sign out of your bank before you let an agent use your browser.
