[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › App reopen › Decision log

# Decision log: App reopen

When you come back to the app, it does nothing to mark the return, and after midnight it can still log to yesterday. This page records the decisions about what the app does when you open it again: after you closed it, or when it returns from the background. The words are in the [glossary](glossary.md), and the scope in the [spec](spec.md).

## Today the app notices only a fresh start

| Part | Fact | Where |
| ---- | ---- | ----- |
| Fresh start | Closing the app (swiped away), or the phone dropping it from memory, gives a full load. The root layout loads every store, then draws the app. Until then the screen is the dark background | `src/routes/+layout.svelte` |
| Return from the background | No reload. Only `visibilitychange` fires | — |
| The phone drops apps | iOS in particular drops a background web app to free memory, sometimes within minutes. So a fresh start does not always mean that the user closed the app | — |
| Launch screen | The manifest has a name, icons, and a dark background, so Android draws its own launch screen. iOS has no startup image, so it shows a blank screen | `static/manifest.webmanifest`, `src/app.html` |
| The logging date | Set once, when the app loads (`todayIso()`). Nothing moves it to the new day on a return. `resetToToday()` exists, but nothing calls it | `src/lib/stores/loggingContext.svelte.ts` |
| Streak counts | Move to the new day on a return (`streakStore.refreshToday()` on `visibilitychange`) | `src/lib/components/OverviewMascot.svelte` |
| Daily welcome | The first Overview open of each calendar day: the star waves and names the longest streak. `cwout:lastWelcome` keeps it to once a day. It runs when Overview mounts, so a return to an Overview that is already open, on a new day, gives no welcome | [Mascot](../../architecture/mascot.md), `OverviewMascot.svelte` |
| Seasonal nudges | In December and January the nudge replaces the welcome for that open | [Year rituals](../../architecture/year-rituals.md) |
| Calm switches | Mascot motion off, or reduced motion on, stops the welcome and every celebration | [Mascot](../../architecture/mascot.md) |
| An active session | Survives a fresh start: the app offers to resume it | `src/routes/+layout.svelte` |
| A session past midnight | Keeps the date that it started on | `src/lib/stores/session.svelte.ts` |
| Year home | Reads today when it is drawn. Left open across midnight, it keeps the old day until you leave the screen | `src/routes/year/+page.svelte` |
| Other reads of today | About 19 files read `todayIso()`: the week strip, the page header, Overview, Workout today, the Insights week chart, the backup reminder, the Year screens, and several stores. Most read it once, when they are drawn | `grep todayIso()` |
| The name | "CosmicWorkOut" in 27 places in the app and 26 in the docs; "CosmicWorkout" in the manifest name; "Cosmic" under the home-screen icon (`short_name`, `apple-mobile-web-app-title`); `cosmic-workout` in `package.json` | `src/`, `docs/`, `static/manifest.webmanifest`, `src/app.html` |
| Gym use | Open, log a set, lock the phone, open again a minute later. Most of these are returns, but some are fresh starts when the phone dropped the app | — |

## Decisions

### The intro

1. **A short intro animation plays on a fresh load, and only then.** A fresh load is when the app starts from nothing: you closed it, or the phone dropped it. A return from the background plays nothing. The daily welcome on Overview stays as it is. The reason: the owner wants a fun intro, kept simple; a fresh load is the one moment that the app already knows, with no clock and no rules about gaps. Options that were rejected: extend the daily welcome to also play on a return on a new day. It answered a problem that the owner does not have, and it was not the fun intro that was asked for. An intro on a fresh load only after a gap of about 30 minutes. More rules than the idea is worth.
2. **The intro is the app name, not the star.** A short reveal of the name, over the dark background. The star stays on Overview, so the daily welcome comes after the intro as it does today. The reason: the owner's choice; the intro reads as the app's title, apart from the star's own moments. An option that was rejected: the star drops in and lands in the Overview header. It would run into the daily welcome, which is the star's moment.
3. **The intro is a stamp: a yellow card with "COSMIC" small above a big "Workout" drops in and sinks into its hard shadow, then holds.** The card is the Health yellow (`--field-health`) with a paper border. "Cosmic" is small, in wide-spaced capitals, as a label; "Workout" is the big word in the display font. It drops in large, lands in whole steps (`steps()`), presses past its place, and settles on `--shadow-hard`, like a button that you press. Then it holds about 1.3 s on the name, and fades in steps. The reason: it matches the rest of the app, which is built from cards with a hard shadow that sink when pressed; the owner wants the name to stay long enough to read. Chosen from a prototype of six variants. Options that were rejected: letters that type in, like the star's speech lines. Pixel blocks that build the name; they look good, but nothing else in the app is drawn that way. Blocks that build the card, then a stamp, and blocks that build the name in a hand-drawn pixel font, then a stamp; the same reason. The same stamp with "Cosmic" big over "Workout"; the owner wants "Workout" to lead.
4. **No intro on a fresh load with a workout to resume.** The resume prompt shows, with no intro first. The reason: the gym is where the phone drops the app between sets, and the app already knows that a session is waiting. An option that was rejected: the intro on every fresh load, with a tap to skip it. A tap to skip is one more tap between sets.
5. **The intro takes about 2.2 s in all, and a tap skips it at any point.** About 0.7 s for the stamp, 1.3 s on the name, and 0.25 s to fade. It starts at once on a fresh load, while the app loads its data underneath. The reason: the timing that the owner approved in the prototype; a tap to skip keeps it out of the way.
6. **Reduced motion on means no intro. The Mascot motion switch does not change it.** With reduced motion the app opens as it does today. The reason: the intro is not the star, so the star's switch is not its switch. An option that was rejected: Mascot motion off also turns the intro off, as it does every star action.

### The name

7. **The app's name is "Cosmic Workout": two words, a capital C and W.** Every place that a person reads the name uses it: the intro, page titles, the manifest name, and the docs. Under the home-screen icon the label stays "Cosmic". Names in code, such as `cosmic-workout` and the repository folder, do not change. The reason: "workout" is one word in English, and two plain words read best in a short reveal; iOS cuts a home-screen label at about 12 characters. Options that were rejected: "CosmicWorkOut", as the app spells it today; the capital O reads as the verb "work out". "CosmicWorkout", as the manifest spells it.

### The date

8. **The logging date does not move on a return.** It stays as it is today: set when the app loads. The reason: the owner sees the date in the page header ("Wed · Dec 31") and notices when it is not today, and logging to a day other than today is rare. Options that were rejected: move the logging date to the new today on a return on a new day. One shared today that every screen reads, moved by the same check. Both add work for a case that the owner already sees.
9. **A workout that runs past midnight stays on the day it started.** A session that starts at 11:45 pm and ends at 1 am is logged on the first day. The reason: people expect a workout to belong to the day that they started it. This is how the app works today; no change.

## Choices that are not confirmed

_None._

## Grill status

Opened 2026-12-11 from a talk about testing the year boundary. Round 1 (questions 1 and 2) and round 2 (questions 3 and 4) answered. Round 2 changed the intro to a fresh load only, and the date to no change. Round 3 (questions 5 and 6) answered: decisions 2 and 3. Round 4 (questions 7 and 8) answered: decision 4, and a prototype of the name reveal before the grill ends. The prototype is up (A: letters type in, B: name stamps down, C: pixel blocks build it; after the owner liked B and C, D: blocks build the card, then it stamps, and E: blocks build the name, then it stamps); the owner then asked for F: the stamp with a small Cosmic, held longer. Question 9 answered: F wins, decision 3. The prototype is removed. Questions 10 and 11 confirmed the last two choices (decisions 5 and 6). Owner agreed the scope on 2026-12-12 (question 12): decisions 1 to 9; the new code is the intro, plus a change of the name to "Cosmic Workout" wherever a person reads it. Grill complete. Next step: `to-spec`.
