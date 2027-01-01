---
title: "Grok 5: price, benchmarks and who can use it"
date: 2027-01-01
topic: ai-tools-and-updates
description: "Grok 5 came out in beta on December 31, 2026. Who can use it, what it costs, how it scores against Claude and ChatGPT, and which jobs I'd give it first."
keywords: grok 5, grok 5 release date, grok 5 benchmarks, grok 5 pricing, grok 5 vs opus 5.6, is grok 5 free, grok 5 beta
draft: false
invite_title: Which job would you hand it first?
invite: Post it in the Scale Autonomously community and ask who's already inside the beta, so you can see what it did with a job like yours before you pay for anything.
---

Grok 5 came out in beta on December 31, 2026, and it moves Grok up into the top group with Claude, ChatGPT and Gemini, with a score of 60 on the main independent index where Grok 4.7 had 34. It isn't open to everybody yet, because you need the $200 Ultra plan or an accepted beta request to use it.

It also looks very cheap, at $2 for a million tokens in and $6 out. But once you count what a finished job costs, Claude Opus 5.6 gets a lot closer, and two independent tests had Opus finishing the work for slightly less.

Some of the numbers below come from the company that makes Grok and some come from outside testers, so I tell you whose they are each time.

:::video uH7pRY3jv50
The launch, the demos and the price for each job, and then a look inside my own team of agents.
:::

## What is Grok 5?

It's the newest model from Elon Musk's AI company, made for coding, engineering and office work. Most people were waiting for a Grok 4.8, and they skipped that number and went straight to 5.

| | Grok 5 beta |
| --- | --- |
| Released | December 31, 2026, in beta |
| Who can use it | Ultra subscribers and people whose beta request is accepted |
| API price for a million tokens | $2 in and $6 out, and half of that during the beta |
| How much it can hold | 576,000 tokens, which is several long books |
| Effort settings | Low, medium, high and max |
| What you can give it | Text and images |

Those come from [the developer documentation](https://docs.grok.com/developers/grok-5-beta), apart from the Ultra part, which I explain next. If you send 256,000 tokens or more in one request, the price doubles for the whole request, so split long documents where you can.

## Who can use Grok 5, and is it free?

It isn't free, and at the moment there are three ways in.

:::steps Three ways to get Grok 5
1. Ask for the beta | Go to [the beta page](https://grok.com/grok-5-beta), press the request button and sign in with a Grok account. Asking costs nothing, and nobody has said how long an answer takes.
2. Pay for Ultra | It's $200 a month on the web. [9to5Mac reports](https://9to5mac.com/2026/12/31/grok-5-beta-access/) that Ultra subscribers are included, and that the same plan is $259.99 inside the iPhone app.
3. Get it through your company | The API is open to selected enterprise teams only, so a large customer would ask their account manager.
:::

I wouldn't pay $200 just for this yet, because on launch day an Ultra subscriber posted that they'd bought a month for Grok 5 and their account still said that access was on the way. Send the free request first and see what comes back.

If you're on the $30 plan for [Grok Bot](/blog/how-to-use-grok-bot/), you don't have to change anything. The company says that in its early tests Grok 5 gave a first reply in Grok Bot about 60% faster, and it hasn't said when the cheaper plans get it.

## Grok 5 benchmarks: how good is it?

On [the Artificial Analysis index](https://artificialanalysis.ai/articles/grok-5), which runs the same tests on every model, Grok 5 is fourth with 60. Claude Opus 5.6 has 65, Claude Fable 5.2 has 62 and GPT-6.3 Astra has 61. Gemini 4 Neon is right behind it at 59.

![Bar chart of Artificial Analysis index scores: Claude Opus 5.6 at 65, Claude Fable 5.2 at 62, GPT-6.3 Astra at 61, Grok 5 at 60, Gemini 4 Neon at 59 and Grok 4.7 at 34](/assets/blog/grok-5/grok-5-benchmark-scores.webp "Grok's last model scored 34, and this one sits a point behind Astra.")

The single tests tell you more about where it would help you. This table is from the launch, so Grok's own company chose what went into it.

| Test | Grok 5 | Opus 5.6 | GPT-6.3 Astra | Gemini 4 Neon |
| --- | --- | --- | --- | --- |
| Office and business work (AA-Briefcase) | 1822 | 1756 | 1747 | 1691 |
| Questions about office documents (OfficeQA Pro) | 78.9% | 68.9% | 74.4% | 78.9% |
| Coding (CodeBench 4.1) | 67.5% | 63.9% | 67.7% | 65.4% |
| Terminal coding (Terminal-Bench 4.1) | 67.7% | 73.7% | 66.2% | 65.2% |
| Car and robot software (TeslaBench) | 85.3% | 82.7% | 82.0% | 81.0% |
| Finance (DeepFinance) | 63.1% | 77.6% | 64.7% | Not given |
| Hard reasoning (HLE-Diamond) | 60.2% | 75.9% | 73.9% | 71.3% |

So it's strong at reports and documents, it's level with Astra on one of the coding tests, and it's well behind on finance and hard reasoning. Artificial Analysis lists the same Grok 5 scores for the office, terminal and reasoning tests, and the other rows are the company's word for now.

### Does Grok 5 make things up?

Less often than most. Artificial Analysis puts its hallucination rate at 6%, and Opus 5.6 is at about 31% on the same test. That rate only looks at the questions a model didn't get right, and it counts how often the model gave a wrong answer when it could have said that it didn't know.

It also knows less, because it got 48.5% of all the questions right and Opus 5.6 got 76.2%, so you'd hear "I don't know" more often. I'd take that over a confident wrong answer, and I'd still [check anything that matters](/blog/how-accurate-is-ai/).

## What does Grok 5 cost?

On the API, a million tokens cost $2 in and $6 out, and during the beta you pay half. Opus 5.6 is $4 and $20, and Astra is $8 and $40.

The launch also compared the price of a finished job. On CodeBench, Grok 5 cost $4.27 for each task and Opus 5.6 cost $15.62, which is 73% less. On the office test it was $7.93 against $17.58 for Astra, so 55% less.

Then outside testers ran their own, and the gap between Grok 5 and Opus closed.

:::stats The same question, asked by independent testers
- $2.98 | What Grok 5 cost for each task on the Artificial Analysis index, on its high setting, with a score of 60.
- $2.20 | What [Opus 5.6](https://artificialanalysis.ai/models/comparisons/grok-5-vs-claude-opus-5-6) cost on its own high setting, with a score of 61.
- $51.28 | Grok 5 for each task on GDPx, a separate test that [SemiAnalysis ran](https://x.com/SemiAnalysis_/status/2138743159324660041). Opus 5.6 cost $48.36 and scored higher, and Astra cost $117.89.
:::

![Two price checks: on the launch test Grok 5 cost $4.27 a job and Claude Opus 5.6 cost $15.62, and on the independent Artificial Analysis test Grok 5 cost $2.98 and Opus 5.6 cost $2.20, both on high](/assets/blog/grok-5/grok-5-cost-per-job.webp "The launch test and the independent one give you two different winners.")

So compared with Astra it's a real saving, and compared with Opus it depends on the job and on the setting. With both of them on max, Grok 5 is the cheaper one, at $6.97 against $11.54, and Opus scores five points more. If you do get access, start on high, because it scored the same 60 as max and cost 57% less.

## What did people build with it?

The biggest demo is a Manhattan that you can walk around in. One session started more than 29,000 agents, they wrote 4.5 million lines of code, and you get over 45,000 buildings with working traffic lights and a subway that you can ride. It opens in a normal browser, and you don't need the beta to try it.

![A subway train pulling into 168th Street station in the Manhattan that Grok 5 built, with tiled walls, people waiting on the platform and a Grok Bot poster](/assets/blog/grok-5/grok-5-manhattan-subway.webp "168th Street station, drawn by code. There's a Grok Bot poster on the wall.")

Another session used more than 350 agents to make a racing game through San Francisco, and Grok 5 also wrote the code that put a shredded 1923 magazine spread back together from 540 strips in 12 seconds.

These come from the company and from people close to it, and I couldn't find what the Manhattan run cost. What I'd take from it is how the work was split, since each of those agents had a small piece and the pieces still fitted together. It's the same idea as a [small team of bots](/blog/ai-agents-for-business-by-stage/) in your business, where each one has its own job and something checks the result before it reaches you.

## Grok 5 vs Claude Opus 5.6 and Astra: which job goes where?

This is how I'd divide the work, going by the results above.

| The job | My pick | Why |
| --- | --- | --- |
| One big job split between many agents | Grok 5 | The tokens are cheap, and its demos were built this way |
| Reports, decks and spreadsheets | Grok 5 | First place on the office test |
| Finance and hard reasoning | [Claude Opus 5.6](/blog/how-to-use-claude-opus-5-6/) | 77.6% on finance and 75.9% on reasoning, where Grok 5 has 63.1% and 60.2% |
| Science, and audio or video files | [GPT-6.3 Astra](/blog/gpt-6-3-astra-review/) | It leads the launch table's science test at 82.9%, and Grok 5 only takes text and images |
| Anything that sends, pays or deletes | None of them alone | Keep your own yes at the end |

![Which job goes to which model: Grok 5 for big jobs split between many agents and for reports, decks and spreadsheets, Claude Opus 5.6 for finance and hard reasoning, and GPT-6.3 Astra for science, audio and video files](/assets/blog/grok-5/grok-5-which-job.webp "Where I'd send each kind of work today.")

Most founders don't need all three. If you have one $20 plan and it does the job, keep it, and use [the comparison of Claude, ChatGPT and Gemini](/blog/chatgpt-vs-claude-vs-gemini/) when you're choosing your first.

## Should you switch to Grok 5 now?

Not this week, in my opinion. It's in beta, most people can't get in, and the prices and limits can still change.

:::steps What I'd do while you wait
1. Send the beta request | It's free, and it puts you in the queue.
2. Pick three real jobs from last week | Choose ones where you already know what a good answer looks like.
3. Run them on the model you pay for now | Write down how long you spent fixing each one.
4. Run the same three when you get access | Start on high, and move only the jobs that it wins.
:::

## What's coming next?

:::timeline What's been announced so far
- December 31, 2026 | Grok 5 opens in beta, built on a model with 1.8 trillion parameters.
- In a few days | A version that holds a million tokens, [going by Elon Musk's post](https://x.com/elonmusk/status/2138741860680306908). It'll cost three times the standard price once the beta ends.
- Still in training | A model twice the size, at 3.6 trillion. [Musk says](https://x.com/elonmusk/status/2138747821062861268) it was 35% trained at launch.
:::

There's no date yet for everybody else.

## Quick answers

### When was Grok 5 released?

It opened in beta on December 31, 2026. There's no date for a full release yet.

### Is Grok 5 free?

No. You need the Ultra plan at $200 a month or an accepted beta request, and the free plan doesn't include it.

### Is Grok 5 better than Claude Opus 5.6?

On the Artificial Analysis index, no, because Opus 5.6 has 65 and Grok 5 has 60. Grok 5 is ahead on office work and Opus is ahead on finance and hard reasoning.

### How much does the Grok 5 API cost?

It's $2 for a million tokens in and $6 out, and half of that during the beta. Requests of 256,000 tokens or more cost double, and only selected enterprise teams have access.

### Is Grok 5 open source?

No. You can only use it through Grok's own apps and its API. If you want a model you can run yourself, start with [the best open source models](/blog/best-open-source-llm/).
