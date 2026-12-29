# Kite

A guide to in-person places in Austin, with each place's phone rule as checked data. For people and for agents.

## Stack

Next.js 16 (App Router), React 19, TypeScript 6 (eslint-config-next does not support 7 yet), Tailwind 4, Zod 4, pnpm, Node 22+. Vitest, and Playwright with axe. Neon Postgres holds the waitlist only.

Next.js ships its own docs: read `node_modules/next/dist/docs/` before using an API from memory.

## Commands

`pnpm dev`, `pnpm check` (lint, typecheck, unit), `pnpm build`, `pnpm test:e2e` (needs a build), `pnpm check:sources` (re-reads every quoted source).

## Where things go

- `content/austin/*.json`: one file per place. Facts live here and nowhere else.
- `src/domain`: rules with no I/O: schema, filters, sets of three, Markdown and JSON-LD.
- `src/data`: loading places, saving waitlist sign-ups.
- `src/app`: routes only. Pages, JSON API, MCP and Markdown all call `src/domain`.
- `src/components`, `src/light`: interface and the WebGL light.
- `mobile/`: the iPhone app (Expo). It imports `src/domain`, `src/light` and `content/`; read `docs/IPHONE.md`. Keep those three free of Next.js, Node and browser-only code where the app imports them.

## Rules

- Every fact needs a source. `null` means "we looked and could not confirm it"; never guess.
- `not_stated` is not `allowed`, and never passes a phone filter.
- Quotes are exact. If someone other than the venue said it, set `saidBy`.
- No field, flag or order for paid placement. The ranking is `src/domain/threes.ts` and is described on `/about`.
- No feed, infinite scroll, notifications, accounts or star ratings.
- The dimming must always be stoppable, and is off by default with reduced motion.
- Mobile first: design at 390px, then 320, 768, 1024, 1440.

## Branches

Vercel deploys `main` and `preview/**` only. Visual work goes on `preview/<name>`.
