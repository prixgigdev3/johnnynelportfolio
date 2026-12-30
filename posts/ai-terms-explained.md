---
title: "AI terms explained: 26 words in plain English"
date: 2026-12-30
topic: ai-for-beginners
description: 26 AI terms explained in plain English, from tokens and context windows to agents, MCP and RAG, each with an everyday example and why it matters to you.
keywords: ai terms, ai terms explained, ai buzzwords, ai cheat sheet, ai glossary, ai terminology, what is a token in ai, what is a context window, ai agent vs chatbot, what is mcp in ai, what is rag in ai, ai jargon
draft: false
invite_title: Heard one that isn't on this list?
invite: Ask what it means in the Scale Autonomously community. Somebody will explain it the way they'd explain it to a friend, and nobody there will mind that you asked.
---

These are the 26 AI terms you'll meet most often, each explained in a sentence or two without other jargon. If you only learn five of them, learn prompt, token, context window, hallucination and agent, because those five explain most of what goes right and wrong when you use AI.

You can read it from top to bottom in about six minutes, or come back when a word turns up in a video and you'd like to know what it means.

## The words for the AI itself

| Term | In plain English |
| --- | --- |
| AI (artificial intelligence) | Software that does things we used to need a person's mind for, like reading, writing or recognising a face |
| Model | The trained "brain" behind an AI app. Claude Opus 5.6 and GPT-6.3 Astra are models |
| LLM (large language model) | A model that learned from huge amounts of text, so it can read and write. ChatGPT, Claude, Gemini and Grok run on these |
| Generative AI | AI that makes something new, such as text, a picture, a voice or a video |
| Chatbot or assistant | The app you talk to. ChatGPT is the app, and the model is what does the answering inside it |
| Training | The months in which a model learns from examples, before you ever use it |
| Open model | A model you can download and run yourself, often called open source or open weight |

People often mix up the app and the model. It's like a car and its engine: you can stay with the same car while the company puts in a new engine, and that's why your assistant sometimes behaves differently from one month to the next.

If open models interest you, [open source AI](/blog/topic/open-source-ai/) has its own guide.

## The words for using it

| Term | In plain English |
| --- | --- |
| Prompt | What you type or say to an AI. A clear one says what you want, for whom, and what the result should look like |
| Token | A small piece of a word. AI reads, writes and is paid for in tokens |
| Context window | How much the AI can keep in view at once, counting your messages, your files and its own answers |
| Hallucination | When an AI makes something up and says it as if it were true |
| Memory | Notes that an assistant keeps about you between chats |
| Reasoning or thinking | Extra time a model takes to work through a hard question before it answers |
| Multimodal | It can handle more than text, for example a photo, a recording or a PDF |

### What is a token in AI?

A token is a piece of text, and in English it's [about four letters or three quarters of a word](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them). So 100 tokens are roughly 75 words, and 1,000 tokens are about a page and a half.

You notice tokens in two places. Free and monthly plans have limits, and long chats with big files use them up faster. Businesses that build on AI pay for each million tokens, both for what the AI reads and for what it writes.

![What a token is: the sentence "Please book the dentist for Tuesday" cut into small pieces, with 100 tokens being about 75 words](/assets/blog/ai-terms-explained/what-is-a-token.webp "The exact cuts differ from one AI to the next.")

My own agents had used 9.08 billion of them when I looked in November, and most of that was reading old notes again.

:::video JWsci8M10jQ
What a token is, and what 9 billion of them bought me in one business.
:::

### What is a context window?

Think of a desk. Everything you've put on it is in view, and when it's full, something has to come off before the next page goes on. That's why a very long chat starts to forget what you said at the beginning. Start a new chat for a new subject and give it only the papers it needs.

![A context window is like a desk: your messages, your files and the AI's answers share the space, and when the desk is full the oldest things drop off](/assets/blog/ai-terms-explained/context-window.webp "A fresh chat is a clean desk.")

### Why does AI hallucinate?

It predicts what a good answer looks like, and a wrong one can look just as good. I've written about how often that happens and how to catch it in [how accurate is AI](/blog/how-accurate-is-ai/).

## The words for AI that does things

| Term | In plain English |
| --- | --- |
| AI agent | An AI that gets a goal and uses your apps to reach it, step by step |
| Agentic AI | A salesperson's word for the same thing |
| Automation | A fixed chain of steps with no thinking in it, such as a receipt that goes out after each payment |
| Skill | A saved set of instructions for one job, so you don't have to explain it again |
| Connector | The link between an assistant and one of your apps, like Gmail or your calendar |
| MCP | A shared standard for those links, so one connector can work with many assistants. Short for Model Context Protocol |
| Harness | Everything around the model that lets it work: the tools, the rules, the memory and the checks |
| Human in the loop | You, saying yes or no before something important happens |

### What's the difference between an AI agent and a chatbot?

A chatbot tells you how to do something, and an agent does it. Ask a chatbot about late invoices and it writes you a reminder. An agent finds out who's late, writes one for each of them, and waits for your yes. There's more in [AI agents for business](/blog/topic/ai-agents-for-business/).

![The difference between a chatbot and an AI agent for the same request about late invoices: one gives you words, the other does the steps and waits for your yes](/assets/blog/ai-terms-explained/chatbot-or-agent.webp "The same request, given to both.")

### What is MCP in AI?

It's the plug. Before it existed, every assistant needed its own cable for every app. [MCP is an open standard](https://modelcontextprotocol.io/) that both sides can build for once. You'll see the word in settings menus, and all you need to know there is that each one you add gives your AI access to something, so only add the ones you'd trust with that access.

### What is a harness?

The same model can be brilliant in one app and clumsy in another, and the harness is the reason. If the model is the engine, the harness is the steering, the brakes and the dashboard. Claude Duet, Grok Bot and Hermes Agent are all harnesses.

## The words people use to sound clever

| Term | In plain English |
| --- | --- |
| RAG | The AI looks something up in your documents before it answers. Short for retrieval-augmented generation |
| Vibe coding | Building software by describing it to an AI, without reading the code |
| Prompt injection | A trick that hides instructions for the AI inside an email or a web page |
| AGI | An AI that could do nearly any mental work as well as a person. People disagree on what counts and on when it comes |

The last two in that table are worth a moment. Prompt injection is the reason to be careful about what an agent may do with your email, and [are AI agents safe](/blog/are-ai-agents-safe/) explains how it works. AGI is mostly a word for arguments, and it changes nothing about what you should do on Monday.

When somebody uses three of these in one sentence, ask what it does for a customer. A person who understands it can always tell you.

:::takeaway Five to remember
A prompt is what you ask. Tokens are the pieces it reads and writes in. The context window is how much it can see at once. A hallucination is something it made up. An agent is an AI that does the steps for you.
:::

:::read how-to-use-ai
:::

## Quick answers

### What are the most common AI terms?

Model, LLM, prompt, token, context window, hallucination, agent, connector, MCP and RAG. If you know those ten, you can follow most conversations about AI.

### How many words are 1,000 tokens?

About 750 English words. Other languages usually need more tokens for the same text.

### What does LLM stand for?

Large language model. It's the kind of AI behind ChatGPT, Claude, Gemini and Grok.

### Is ChatGPT an AI agent?

ChatGPT is an assistant. It has an agent too, which is called a dot and can keep working on something between your chats.

### What is a prompt example?

"Write a short, friendly email to a customer whose order is three days late. Say sorry once, give the new date, Friday, and don't offer a discount."
