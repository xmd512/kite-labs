# Architecture

```
content/austin/*.json ──> src/data/places ──> src/domain ──┬─> pages (HTML + JSON-LD)
        (Zod schema checks every file at build)            ├─> /api/places (JSON)
                                                           ├─> /austin/*.md (Markdown)
                                                           └─> /mcp (MCP tools)

waitlist form ──> server action ──> src/data/waitlist ──> Neon
```

## Decisions

**Places are files, not database rows.** There are a few dozen, they change by review, and git records who changed what and when. Move to Postgres when there are several cities or venues edit their own entries.

**One set of rules, four ways out.** Filtering and ordering live in `src/domain`, so a person and an agent asking the same question get the same answer.

**Unknown is a value.** `null` and `not_stated` are shown as "we couldn't confirm this" on the page and sent as-is to agents.

**No venue photos.** We have no rights to them. The light is drawn in WebGL from each place's mood, with a CSS gradient behind it for browsers without WebGL.

**One sun, carried from page to page.** The canvas (`src/light`) lives in the root layout and reads CSS variables on `<body>`. Each page sets them through `data-scene` and `data-mood`, so the sun glides between pages and drops as you get closer to leaving.

**The whole guide is saved on the phone.** After the first visit, `public/sw.js` saves every page listed in `/offline.json` (about 100) as one versioned copy. A new deployment has a new version; the old copy is deleted only once the new one is complete. Online, the network answers first; after four seconds, or with no signal, the saved copy does. A link tapped inside Kite can take twice that on a stalled signal, because Next.js asks for page data before it navigates.

**No user accounts or tracking.** Leaving quickly is the goal, so there is nothing to bring people back to.

## What can go wrong

| Risk | Handling |
|---|---|
| A venue changes its rule or price | Every record shows the date checked; `pnpm check:sources` finds quotes that have disappeared |
| A saved copy is out of date offline | It refreshes on the next visit with a signal; pages show the date each place was checked |
| Neon is down or not configured | The form says so and keeps the address typed in; the guide is unaffected |
| A script floods the pass form | The Vercel Firewall rule "Limit form posts" allows 20 posts in 10 minutes per IP address. It covers every path except `/mcp`, because Next.js accepts the form action on any page |
| Agents send heavy traffic | API responses are cached at the CDN; rate limits belong in the Vercel Firewall |
