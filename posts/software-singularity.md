---
title: Boris Cherny's software singularity, explained
date: 2026-12-23
topic: autonomous-business
description: The software singularity is the point where software is faster to build than to plan. What Boris Cherny said, the numbers behind it and what founders can do.
keywords: software singularity, boris cherny, ai singularity, what is software singularity, will ai replace software engineers
deck: https://prixgigdev3.github.io/software-singularity/
draft: false
invite_title: Practise on something small first
invite: Pick one job you could check in a few minutes and hand it over with other founders in the Scale Autonomously community around you.
---

The software singularity is the point at which software becomes faster to build than to plan. Boris Cherny, who created Claude Code at Anthropic, used the phrase in [an essay on December 21, 2026](https://borischerny.com/ai/2026/12/21/software-singularity.html), and he says his team is already living in it.

His version is much narrower than the science fiction one. Nobody needs a machine that's smarter than people, only one that turns an idea into working software before you've decided what the next idea should be.

If you run a business and you've never written a line of code, this still lands on your desk, because deciding what to build has become the slow and expensive part.

## What does software singularity mean?

People have used the word singularity for decades to describe machines passing human intelligence, and that debate is still open. Cherny borrows the word for something you can already measure, which is how long it takes to get from an idea to software that works.

![The classic singularity, machines smarter than humans, next to the software singularity, machines that build faster than we decide, with Boris Cherny’s definition above](/assets/blog/software-singularity/slide-05.webp "The two meanings side by side, with the definition from the essay.")

He splits the history into three eras, and he says the friction dropped roughly tenfold at each step.

:::timeline The three eras of writing software
- 1948 to 1957 | Machine code and assembly, written by a tiny group of specialists.
- 1957 to 2024 | High-level languages such as COBOL, Python and Java.
- 2024 onwards | Prompting, where you describe what you want in plain language.
:::

The number of people who can take part moved with it. His figures go from about 1,200 people writing machine code in 1955 to about 47 million writing code in 2025, and potentially all 8.3 billion of us once plain language is enough.

![Three figures from Boris Cherny: 1,200 people wrote machine code in 1955, 47 million write high-level code in 2025, and potentially 8.3 billion can prompt](/assets/blog/software-singularity/slide-07.webp "Who can write software, using the figures in Boris Cherny’s essay.")

## The numbers behind the claim

These are the figures from the essay, and most of them come from inside the company that sells the tool, so read them with that in mind.

:::stats What the essay reports
- Nearly 100% | Share of the code merged at Anthropic that Claude writes now. It was a low single-digit share when Claude Code launched in February 2025, and over 80% fifteen months later.
- Over a year | How long Cherny says he's gone without writing code by hand.
- 10 to 100 | How many engineers' output he says one product engineer now matches, compared with a couple of years ago.
- 75% | Google's [share of new code written by AI](https://www.semafor.com/article/04/24/2026/google-ceo-says-75-of-companys-new-code-is-ai-generated), which tripled in about a year and a half.
- 60% | Airbnb's [share of new code written by AI](https://techcrunch.com/2026/05/08/airbnb-says-ai-now-writes-60-of-its-new-code/) in May 2026.
:::

More code usually means more mistakes, so I looked for the quality number too. The Claude Code team [reported in October](https://claude.dev/blog/solving-code-review-at-anthropic/) that merged changes more than doubled between June and September, while the share that had to be rolled back fell by more than 40%.

## How long can AI work on its own?

Cherny cites the research group METR for this one. In March 2025, models could finish tasks that took a skilled person about 50 minutes, and he reads the current frontier as roughly 30 to 40 hours.

METR's own [update from November 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) is more careful. It says up to 27 hours, on the part of its test set where the result can be checked, and it warns that many of the human times are estimates.

He describes the climb as five steps, from hardware to machine code, then high-level languages, then agents, and now agents that manage other agents.

![A five-step ladder from hardware to agents managing agents, with AI task length growing from about 50 minutes in March 2025 to 30 to 40 hours, or up to 27 hours on METR’s own test set](/assets/blog/software-singularity/slide-08.webp "How long AI can work alone, using both Cherny’s figure and METR’s.")

I'd plan around the lower number and check the output either way.

## Where it still goes wrong

In March, Cherny shipped a bug that made Claude forgetful for two weeks. It got past every person and every automated check they had, and when they replayed the review later, Opus 4.6 still missed it while Opus 4.7 caught it ten weeks on.

![The March bug that made Claude forgetful for two weeks, and the three steps that followed: a failure ships, save it as a check, automate it](/assets/blog/software-singularity/slide-12.webp "The bug that got through, and how it became a permanent check.")

What he does with a failure like that is worth copying in any business.

:::steps How a mistake becomes a check
1. A mistake gets out | Look at what every check missed.
2. Save it as a test | Write the check that would have caught it.
3. Run it automatically | From then on every new version has to pass it.
:::

He's also open about what's still slow, and it's mostly people. Coordinating between teams, company processes and big infrastructure projects still take months, and sometimes getting a model to produce something correct takes real effort.

## Will AI replace software engineers?

The essay doesn't say that, and it describes the work moving rather than disappearing. Engineers on his team spend their time on the problem, the overall design and how to prove the result is right, and then they hand the building to Claude.

He was more direct in [an interview with Platformer in May](https://platformer.news/boris-cherny-interview-ai-jobs), where he said he doesn't think we'll keep calling them engineers. He expects engineers, designers and product managers to blend into one role, which he calls a builder. Some companies will need fewer of them because each person gets more done, and others will hire more because they can finally take on the extra work. For every other kind of work, I've put the newest numbers in [AI-proof jobs](/blog/ai-proof-jobs/).

Planning changed as well. The team's first Claude Code roadmap took four to six months to complete, the next took two to three months, the one after that took about a month, and then they stopped writing long ones. He says work that took hundreds of engineers several years now takes a handful of engineers a few months, so they agree on a goal and a shared approach and start.

![Bar chart of Claude Code roadmaps shrinking from four to six months, to two to three months, to one month, to no long-term roadmap](/assets/blog/software-singularity/slide-14.webp "How the Claude Code team’s planning shrank from one roadmap to the next.")

## What should a founder do about it?

You don't need to become a developer for any of this, and these are the habits I'd take from the essay and use this week.

:::steps Five habits to start this week
1. Decide and describe first | Write down the problem in two or three sentences before you open any tool.
2. Hand over three things every time | Give it the problem, the rough shape of the solution, and how you'll check that it worked.
3. Plan in weeks | Set one goal, build the smallest version, look at it and then choose the next one.
4. Keep a list of what it got wrong | Turn each line into a check the agent has to pass next time.
5. Price an old idea again | Pick something you wrote off two years ago as too expensive to build.
:::

The first two habits are also how you get the best out of a coding model, and I've written up [how to prompt Claude Opus 5.6](/blog/how-to-use-claude-opus-5-6/) with the same idea.

If you've already got agents doing work in your business, the second habit pays off fastest, and I go through it stage by stage in [what to hand off to AI agents](/blog/ai-agents-for-business-by-stage/).

## Quick answers

### Who came up with the term software singularity?

Boris Cherny popularised it in his essay of December 21, 2026. The wider idea of a technological singularity is much older and is linked to writers such as I. J. Good, Vernor Vinge and Ray Kurzweil.

### Is it the same as the AI singularity?

No. The AI singularity people usually mean needs machines that are smarter than people, and Cherny's version only needs software to be faster to build than to plan.

### Is this the same as vibe coding?

They overlap. Vibe coding usually means describing an app and accepting what comes back, while Cherny's team still agrees on a goal, reviews the design and tests the result.

### Does it only apply to big companies?

The essay points the other way. Cherny says very small teams are now building programming languages, browsers and operating systems, which used to take dozens or hundreds of engineers.
