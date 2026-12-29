# Architecture

```
content/austin/*.json ──> src/data/places ──> src/domain ──┬─> pages (HTML + JSON-LD)
        (Zod schema checks every file at build)            ├─> /api/places (JSON)
                                                           ├─> /austin/*.md (Markdown)
                                                           └─> /mcp (MCP tools)

waitlist form ──> server action ──> src/data/waitlist ──> Supabase
```

## Decisions

**Places are files, not database rows.** There are a few dozen, they change by review, and git records who changed what and when. Move to Postgres when there are several cities or venues edit their own entries.

**One set of rules, four ways out.** Filtering and ordering live in `src/domain`, so a person and an agent asking the same question get the same answer.

**Unknown is a value.** `null` and `not_stated` are shown as "we couldn't confirm this" on the page and sent as-is to agents.

**No venue photos.** We have no rights to them. The light is drawn in WebGL from each place's mood, with a CSS gradient behind it for browsers without WebGL.

**No user accounts or tracking.** Leaving quickly is the goal, so there is nothing to bring people back to.

## What can go wrong

| Risk | Handling |
|---|---|
| A venue changes its rule or price | Every record shows the date checked; `pnpm check:sources` finds quotes that have disappeared |
| Supabase is down or not configured | The form says so and keeps the address typed in; the guide is unaffected |
| Agents send heavy traffic | API responses are cached at the CDN; rate limits belong in the Vercel Firewall |
