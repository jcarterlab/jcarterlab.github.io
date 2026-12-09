---
title: What is LLM benchmarking and why should businesses care?
date: 2026-08-06
summary: An insight into the burgeoning field of LLM benchmarking and why it matters for performance.
tags: [explainer, evals]
draft: false
cover: /media/llm-benchmarking.jpg
---

LLMs are easy to be amazed at. The moment ChatGPT first appeared on the general public's radar in late 2022, many of us were left in awe by its ability to produce a rap in the style of Shakespeare.

Yet we are reminded of its dangers by cases like the Air Canada experience. A chatbot on the company's website falsely told a customer he could purchase a full-fare ticket and later claim a bereavement discount. The British Columbia Civil Resolution Tribunal ultimately ruled that false information had been provided and compensation was due.[^1]

This is just one of the reasons benchmarks are useful. This burgeoning field aims to provide standardised ways to compare models on certain aspects such as domain-specific knowledge, reasoning, truthfulness, safety and more. This can provide enormous value to businesses seeking to use LLMs responsibly in their organisation.

## Why benchmarks matter

Benchmarks are more useful than just their ability to prevent false advertising fines and adhere to regulatory rules, however. They also help to align model capabilities with business requirements. First, they give businesses a good initial approximation for what model might have the best performance for their specific domain. Claude models, for example, tend to perform better than others when it comes to coding tasks.[^2]

Second, they also show decision makers whether a smaller, cheaper model can perform a needed task just as well as a larger one. A recent code review benchmark found that Claude Haiku 4.5 (smaller model) performed better than Claude Sonnet 4.6 (larger model) despite being 3.2x cheaper to run.[^3]

## A fast-moving field

The world of benchmarking is one of evolution and speed. It was arguably first widely popularised by GLUE in 2018, a benchmark bundling a variety of existing classification and inference tasks into a single leaderboard score.[^4] This gave way to a range of new benchmarks, including but not limited to HellaSwag (commonsense reasoning),[^5] WinoGrande (contextual understanding),[^6] MMLU (57 domain subjects),[^7] HumanEval (code generation),[^8] GSM8K (mathematical word reasoning)[^9] and BIG-bench (a broad capabilities set across many domains).[^10]

Benchmarking platforms have also evolved from static academic test harnesses to live, continuously updated evaluation systems. Chatbot Arena rates models based on anonymised side-by-side user comparisons,[^11] LiveBench makes use of regularly refreshed questions[^12] and Artificial Analysis tracks results across a changing set of benchmarks.[^13] You can see the latest rankings on [Artificial Analysis's live leaderboard](https://artificialanalysis.ai/).

## What about the drawbacks?

Despite their usefulness, LLM benchmarks do have some important drawbacks. One would be data contamination. Because a benchmark is public, its questions can find their way into a model's training data, meaning high scores from the latest models may just be memorisation.[^14]

A second limitation would be saturation. As models become more and more capable, they score ever higher on older benchmarks, rendering them less useful as differentiators. For example, the MMLU dataset was replaced with MMLU-Pro (involving more difficult questions) in 2024.[^15]

A third critique would be that benchmarks measure performance on artificially constructed tasks which don't reflect real business use cases.[^16] For example, benchmarks rarely capture the conversational nuance needed to calm down a frustrated user or the real interaction patterns required to optimise a multi-step workflow.[^17]

So benchmarks clearly have some important drawbacks, but does that render them useless? Not quite. They can still be useful for narrowing down the list of candidates to a more manageable shortlist. After that, custom tests on domain-specific data (often called evals) can be used to select the final candidate. For example, a financial institution may choose a range of models that score well on a maths benchmark before evaluating them on how well they interpret a curated set of internal documents.

Benchmarks won't get you all the way there, but they're definitely a good starting point.

[^1]: BC Tribunal Confirms Companies Remain Liable for Information Provided by AI Chatbot. [American Bar Association](https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot)
[^2]: What's in a Benchmark? The Case of SWE-Bench in Automated Program Repair. [arXiv](https://arxiv.org/abs/2602.04449)
[^3]: Bigger Isn't Always Better: A Comparative Evaluation of LLMs for Automated Code Review. [arXiv](https://arxiv.org/abs/2606.15689)
[^4]: GLUE: A Multi-Task Benchmark and Analysis Platform for Natural Language Understanding. [arXiv](https://arxiv.org/abs/1804.07461)
[^5]: HellaSwag: Can a Machine Really Finish Your Sentence? [arXiv](https://arxiv.org/abs/1905.07830)
[^6]: WinoGrande: An Adversarial Winograd Schema Challenge at Scale. [arXiv](https://arxiv.org/abs/1907.10641)
[^7]: Measuring Massive Multitask Language Understanding. [arXiv](https://arxiv.org/abs/2009.03300)
[^8]: Evaluating Large Language Models Trained on Code. [arXiv](https://arxiv.org/abs/2107.03374)
[^9]: Training Verifiers to Solve Math Word Problems. [arXiv](https://arxiv.org/abs/2110.14168)
[^10]: Beyond the Imitation Game: Quantifying and Extrapolating the Capabilities of Language Models. [arXiv](https://arxiv.org/abs/2206.04615)
[^11]: Chatbot Arena: An Open Platform for Evaluating LLMs by Human Preference. [arXiv](https://arxiv.org/abs/2403.04132)
[^12]: LiveBench: A Challenging, Contamination-Limited LLM Benchmark. [arXiv](https://arxiv.org/abs/2406.19314)
[^13]: Artificial Analysis Intelligence Index. [Artificial Analysis](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index)
[^14]: Language Models are Few-Shot Learners. [arXiv](https://arxiv.org/abs/2005.14165)
[^15]: MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark. [arXiv](https://arxiv.org/abs/2406.01574)
[^16]: The Next Generation Of LLM Evaluation Will Be Built In The Field. [Turing](https://www.turing.com/blog/real-world-llm-benchmarks)
[^17]: Why serious AI builders are skipping third-party evals. [TechRadar](https://www.techradar.com/pro/why-serious-ai-builders-are-skipping-third-party-evals)
