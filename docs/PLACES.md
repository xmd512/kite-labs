# Adding or rechecking a place

One JSON file per place in `content/austin/`. The build fails if a file doesn't match `src/domain/place.ts`.

1. Read the venue's own site first. Use press only when the venue is silent, and name it in `saidBy`.
2. Copy the phone rule word for word into `phone.quote`, with the page it came from.
3. Choose the level:

| Level | Use when |
|---|---|
| `phone_free` | Phones aren't allowed in the main space |
| `phone_free_zones` | They aren't allowed in some areas |
| `discouraged` | The venue asks or suggests you put it away |
| `allowed` | The venue says phones are fine. A limit on calls alone doesn't count: use `not_stated` and quote it |
| `not_stated` | You looked and found no rule on phones themselves |

4. Leave anything you couldn't confirm as `null`. `visitPriceUsd` is the cheapest confirmed visit for one adult; where it depends on season or residency, use the higher figure.
5. Set both `checkedAt` dates to today, then run `pnpm check` and `pnpm check:sources`.

## Left out so far

| Place | Why |
|---|---|
| Kuya Wellness | Its website didn't load on 2026-12-28, so nothing could be checked |
| Contrast Collective | No street address on its own site |
| Evolve Oak Hill | Prices on its page contradict each other |
| Sensa Padel | Its site no longer lists an Austin club |
| The Ice Bath Club | Its site lists no Austin club yet |
