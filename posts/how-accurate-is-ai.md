---
title: "How accurate is AI? Why it makes things up, and how to check it"
seo_title: "How accurate is ChatGPT? Why AI makes things up"
date: 2026-12-30
topic: ai-for-beginners
description: ChatGPT and other AI tools are right most of the time and sound just as sure when they're wrong. Where they fail, why, and a five-minute check for beginners.
keywords: how accurate is chatgpt, how accurate is ai, ai hallucination, why does ai make things up, is chatgpt reliable, can you trust ai, how to fact check ai, ai mistakes
draft: false
invite_title: Has AI ever told you something that wasn't true?
invite: Share it in the Scale Autonomously community. You'll find people there who check AI work every day, and a good mistake teaches the rest of us where to look.
---

ChatGPT and the other big AI assistants are right most of the time on everyday questions, and much less often on news, exact figures, quotes and anything rare. What makes them risky is that a wrong answer looks and sounds exactly like a right one, so use AI freely for work that you can check, and check anything you'd be embarrassed or out of pocket to get wrong.

## How accurate is ChatGPT?

No single number answers that, because it depends on what you ask. The largest public test so far looked at news. In October 2025 the European Broadcasting Union and the BBC had journalists go through more than 3,000 answers from ChatGPT, Copilot, Gemini and Perplexity, in 14 languages.

:::stats What the journalists found
- 45% | of the answers had at least one serious problem
- 31% | had serious trouble with sources, such as a missing or misleading one
- 20% | had major mistakes, including invented details and old information
:::

That's [their published result](https://www.ebu.ch/research/open/report/news-integrity-in-ai-assistants), and news is a hard subject for AI because it changes every hour. The models have improved since. Ask how to get wine out of a carpet or what a clause in a letter means, and you'll do far better than those numbers.

![In a test of more than 3,000 answers about the news, 45% had at least one serious problem, 31% had trouble with sources and 20% had major mistakes](/assets/blog/how-accurate-is-ai/news-test.webp "European Broadcasting Union and BBC, October 2025, four assistants together.")

## Why does AI make things up?

It predicts words. An AI model has read a huge amount of text, and it writes what would most likely come next, which is usually true because most of what it read was true. When it doesn't know, it still writes what an answer would look like. People call that a hallucination.

OpenAI explained the reason in [a paper of its own](https://openai.com/index/why-language-models-hallucinate/). Models are trained and tested the way students are at a multiple-choice exam, where a guess can score a point and an empty box never does. Ask one for a stranger's birthday, and a guess is right once in 365 times, while "I don't know" is worth nothing. So it learns to guess, and to sound sure about it.

That also tells you where the trouble will be. Common facts appear thousands of times in what it read. The opening hours of a bakery in your town may have been there once, five years ago.

## Which AI makes the fewest mistakes?

The test to look at is AA-Omniscience, from Artificial Analysis. It asks very hard questions and looks at what each AI does when it can't answer correctly: does it say so, or does it make something up?

:::bars When it didn't know, how often it gave a wrong answer anyway
- **Gemini 4 Carbon:** 4%
- **Claude Fable 5.2:** 59%
- **GPT-6.3 Astra:** 64%
:::

Read that carefully, because these aren't mistakes per answer. GPT-6.3 Astra got about two thirds of these very hard questions right, and the 64% is about the remaining third. It means that when it doesn't know, it'll usually guess, while [Gemini 4 Carbon](https://artificialanalysis.ai/evaluations/omniscience) will usually admit it. I've gone deeper into this in my [GPT-6.3 Astra review](/blog/gpt-6-3-astra-review/), and [ChatGPT vs Claude vs Gemini](/blog/chatgpt-vs-claude-vs-gemini/) compares them on other work.

![When it doesn't know the answer, Gemini 4 Carbon guesses wrong 4% of the time, Claude Fable 5.2 59% and GPT-6.3 Astra 64%](/assets/blog/how-accurate-is-ai/guess-or-admit.webp "AA-Omniscience by Artificial Analysis, December 2026.")

## What can you trust it with?

| You ask it to | How far to trust it | Why |
| --- | --- | --- |
| Rewrite, shorten or translate your own text | High, read it once | Everything it needs is in front of it |
| Summarise a document you've uploaded | High, check the numbers | It can still mix up two figures |
| Explain a common subject | Good | It has read about it thousands of times |
| Suggest ideas or a plan | Good | There isn't one right answer |
| Tell you today's news, prices or opening hours | Low without a link | It may be remembering last year |
| Give you quotes, sources or court cases | Low | It can invent the title, the author and the page |
| Decide about your health, money or a legal matter | Use it to prepare your questions | A person has to answer for the decision |

The row about court cases isn't an exaggeration. Damien Charlotin, a researcher, keeps [a public list of court cases](https://www.damiencharlotin.com/hallucinations/) in which somebody handed in material that an AI had invented. It had 2,478 cases on December 23, 2026, and many of those papers were filed by lawyers.

OpenAI says the same about its own product. ChatGPT can make up quotes and citations, so [don't use it as your only source for research](https://help.openai.com/en/articles/8313428-does-chatgpt-tell-the-truth).

## How do you check an AI answer in five minutes?

:::steps The five-minute check
1. Mark what could hurt you | Names, dates, amounts, quotes, laws and doses come first, and the rest can wait.
2. Ask where each one comes from | "Give me a link for every number, and say which ones you couldn't confirm."
3. Open two of the links | Check that the page exists and that it says what the AI claims.
4. Search for the most important fact yourself | Use a normal search, and look for the original source.
5. Ask what's missing | "What would an expert say is wrong or missing here?"
:::

![The five-minute check: mark what could hurt you, ask for sources, open two links, search for the most important fact yourself, ask what's missing](/assets/blog/how-accurate-is-ai/five-minute-check.webp "Most answers only need the first three steps.")

Don't ask the same chat whether its answer is right. It'll often say yes, or apologise and change something that was correct. In November I went through the Remote Labor Index, a test in which AI agents do real freelance jobs, and when AI was asked to mark the results, its scores came out two to three times too generous. In my own business the agent that makes something is never the one that checks it, and anything with my name on it still comes to me.

## How do you get fewer wrong answers?

Four habits make the biggest difference, and all of them are free.

- **Give it the source:** Upload the letter, the price list or the report, and ask it to answer from that alone.
- **Let it say no:** Add "If you don't know, say so." It works better than you'd expect.
- **Turn on search:** For anything recent, ask it to look on the web and to show the links.
- **Ask for one thing at a time:** Ten questions in one message get ten thinner answers.

```
Answer only from the document I've uploaded.
If the answer isn't in there, say "It's not in the document".
After each fact, tell me which page it's on.
```

Copy that one and change the words to suit you. It turns a clever guesser into a careful reader.

:::takeaway The short answer
AI is accurate enough to save you hours and wrong often enough to cost you money. Trust it with your own material, ask for links on everything else, and check names, numbers and quotes before they leave your hands.
:::

:::read ai-terms-explained
:::

## Quick answers

### Is ChatGPT always right?

No. It's right most of the time on common subjects, and it can be wrong about anything, including simple arithmetic and dates. OpenAI tells you to check important information.

### What is an AI hallucination?

It's when an AI states something false as if it were a fact, such as a book that was never written or a law that doesn't exist. The AI isn't lying, because it doesn't know that it's wrong.

### Can I use ChatGPT for school or work research?

Yes, for finding your way into a subject, for questions and for explanations. Use the original sources for the facts you write down, and follow your school's or employer's rules on AI.

### Is ChatGPT more accurate than Google?

They do different things. A search shows you pages and leaves the judging to you, while ChatGPT gives you one answer with the judging already done. For a fact that matters, let the AI find the page and read the page yourself.

### Will AI stop making things up one day?

It'll do it less. OpenAI's own explanation is that some questions can't be answered from what a model has learned, so the aim is an AI that says so.
