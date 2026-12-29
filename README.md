# Kite

Kite finds good places to be in person in Austin (bathhouses, saunas, padel, coworking, rooftops, clubs) and tells you each place's phone rule in its own words. You get three places at a time. Pick one, and the screen goes dark.

Live at [kite.xavier.engineering](https://kite.xavier.engineering).

## Run it

Needs Node 22 or later and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm check        # lint, typecheck, unit tests
pnpm build && pnpm test:e2e
```

Copy `.env.example` to `.env.local` to turn on the waitlist. Everything else works without it.

## More

- [How it is built](docs/ARCHITECTURE.md)
- [Adding or rechecking a place](docs/PLACES.md)

## iPhone app

`mobile/` holds an Expo app that shares this code. See [docs/IPHONE.md](docs/IPHONE.md).
