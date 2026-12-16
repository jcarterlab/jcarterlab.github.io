---
title: ReceptionWiz
date: 2026-12-02
summary: "A knowledge hub for reception. It integrates AI-searchable mailbox messages, handover reports, broadcast updates and handbook pages with customisable checklists, so nothing gets lost between shifts."
tags: [saas, nextjs, ai-search]
draft: false
cover: /media/receptionwiz-cover.jpg
pageImage: /media/receptionwiz-page.jpg
client: My own business
role: Founder, design and development
year: 2026
---

## The problem: Front-desk know-how lives in people's heads

What goes wrong at a hotel front desk today: know-how lives in people's heads, handovers get lost in chat groups and notebooks, policies are out of date.

## What I built: One place for everything reception needs to know

A per-hotel knowledge hub that sits alongside the hotel's PMS rather than replacing it:

- **Handbook:** policies and procedures as pages, searchable with AI.
- **Handover:** shift notes with tasks that can be ticked off.
- **Pinboard:** notices pinned for a set time.
- **Checklist:** lists that reset daily, weekly or monthly.
- **Mailbox:** messages left for one person.

## How it works: Next.js, FastAPI and AI search, all hosted in London

Next.js and React on the front end, a Python FastAPI service for AI search (Gemini embeddings in Postgres with pgvector), Supabase for data and sign-in, hosted on Vercel and Google Cloud Run, all in London.

## Where it is now: Where the pilots have got to

Pilots, feedback, what's next.

## What I learned: Writing the code was the easy part

What I expected: most of the effort would go into building it. What happened: far more time went into user feedback and UI and UX changes. One or two examples of a feature that was obvious to me, because I made it, but not to the people using it. The point: with AI and coding agents, writing code is cheap; the valuable part is being embedded in a team that uses the software.
