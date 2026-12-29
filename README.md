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

## Licences

| What | Licence |
|---|---|
| Code | [MIT](LICENSE) |
| Place data in `content/`, including the copies served by the API, Markdown pages and MCP | [CC BY 4.0](content/LICENSE) |
| The Anybody font in `assets/` | [SIL Open Font License 1.1](assets/OFL.txt) |

To credit the data, write "Place data from Kite", link to [kite.xavier.engineering](https://kite.xavier.engineering) and [the licence](https://creativecommons.org/licenses/by/4.0/), and say if you changed it.

Not covered by these licences:

- **Quotes.** The words in each place's `phone.quote` belong to the venue or publication that wrote them. We quote them with a link to the source.
- **The Kite name, logo and app icons.** You can say where the data came from, but don't present your own project as Kite.
- **Venue names and trademarks.** They belong to their owners.

Phone rules, prices and hours change, and the data comes with no warranty. Each record shows the date it was checked.
