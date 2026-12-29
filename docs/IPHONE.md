# The iPhone app

`mobile/` is an Expo app. It imports the places, rules, wording and the sun's shader straight from `content/` and `src/`, so it can't disagree with the website. Only screens and iPhone behaviour live in `mobile/`.

## What it does that the website can't

- Turns the real screen down as the light goes out, then puts it back on waking, on leaving the card and on leaving the app.
- Holds the whole guide from the first launch, with no signal needed.
- Opens the iPhone's own calendar sheet, and Apple Maps for directions.

With Reduce Motion or VoiceOver on, the light only goes out when asked.

## Run it

`pnpm --filter kite-ios start`, then open it in Expo Go or a simulator. `pnpm --filter kite-ios bundle` builds the iOS bundle without Xcode.

## Send it to TestFlight

Needs a paid Apple Developer membership and an Expo account. Builds run on Expo's servers, so Xcode is optional.

1. `cd mobile && npx eas-cli login`
2. `npx eas-cli init` (once: links the app to the Expo account)
3. `npx eas-cli build --platform ios --profile production --auto-submit` (asks for the Apple sign-in)

Internal testers get the build once Apple has processed it. The first build for outside testers is reviewed by Apple.

The bundle identifier is `engineering.xavier.kite`. It can't change after the first upload.

## Limits

Places are fixed at build time. A changed phone rule reaches the app with the next build; every place shows the date it was checked.
