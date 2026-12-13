[Wiki](../../README.md) › [Features](../README.md) › [v1.15.0](./README.md) › US-081

# US-081 — Fresh-load Intro

> **Status:** Ready · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [App reopen spec](../../initiatives/app-reopen/spec.md), in scope 1–8. Reasons: [decision log](../../initiatives/app-reopen/decision-log.md), decisions 1–6.

As a **fitness user**, I want the name Cosmic Workout to stamp onto the screen when I open the app fresh, but not when I come back from the background, have a workout to resume, or have reduced motion on, so that a new start feels like a start and never slows me down between sets.

---

## Requirements

1. When the intro plays
   a. The system shall play the intro on a fresh load: a start from nothing, after the user closed the app or the phone dropped it.
   b. The system shall play nothing on a return from the background.
   c. The system shall play no intro when a workout is waiting to resume; the resume banner shall show at once.
   d. The system shall play no intro when reduced motion is on for the device; the app shall open as it does without this story.
   e. The Mascot motion switch shall not change whether the intro plays.
2. What the intro shows
   a. The intro shall show a card in Health yellow with a 3 px paper border, on the dark background.
   b. The card shall show "COSMIC" in wide-spaced capitals at 1.1 rem above "Workout" at 2.4 rem, both in the display font.
   c. The intro shall show the name only, not the star.
3. How the intro moves
   a. The card shall drop in from 1.25 times its size, land in 7 whole steps over 0.7 s, press past its place, and settle on the hard shadow.
   b. The card shall hold on the name for 1.3 s.
   c. The intro shall fade in 4 steps over 0.25 s, so it ends 2.25 s after it starts.
   d. A tap anywhere on the intro shall end it at once.
4. The app underneath
   a. The intro shall start at once on a fresh load, before the startup steps are done.
   b. The startup steps shall run under the intro; when the intro ends and the steps are done, the first screen shall show at once.
   c. When the steps take longer than the intro, the loading screen of today shall show after the intro until they are done.
   d. The intro shall store nothing: no localStorage key, no IndexedDB record, nothing in a backup.
5. The daily welcome
   a. The daily welcome on Overview shall start only after the intro has ended.
   b. The rules of the daily welcome shall not change: first open of the day, and `cwout:lastWelcome`.

---

## Acceptance Criteria

1. When the intro plays
   a. GIVEN the installed app was swiped away WHEN the user opens it from the home screen THEN the intro plays.
   b. GIVEN the app is open on Overview WHEN the user switches to another app and comes back THEN nothing plays and Overview shows as it was.
   c. GIVEN a session of "Home 101" is in progress and the app was swiped away WHEN the user opens it THEN no intro plays AND the "Resume session?" banner shows at once.
   d. GIVEN reduced motion is on for the device WHEN the user opens the app fresh THEN no intro plays.
   e. GIVEN Mascot motion is off and reduced motion is off WHEN the user opens the app fresh THEN the intro plays.
2. What the intro shows
   a. GIVEN a fresh load WHEN the card has settled THEN it reads "COSMIC" small above "Workout" large, on yellow with a paper border, and no star shows.
3. How the intro moves
   a. GIVEN a fresh load WHEN the intro plays THEN the card drops in large, lands in steps, and sits on its hard shadow.
   b. AND it holds on the name, then fades out in steps, and is gone 2.25 s after it started.
   c. GIVEN the intro is playing WHEN the user taps the screen THEN the intro ends at once.
4. The app underneath
   a. GIVEN the debug data is loaded WHEN the intro ends THEN Overview shows at once, with its data, and no loading spinner shows between the intro and Overview.
   b. GIVEN the user taps the intro at 0.3 s WHEN the startup steps are not done yet THEN the loading screen shows until they are done.
   c. GIVEN a fresh load WHEN the intro has ended THEN no new `cwout:` key is in localStorage.
5. The daily welcome
   a. GIVEN the user has not opened the app yet today and the Habits streak is 12 days WHEN the user opens it fresh THEN the intro plays first, AND after it ends the star waves with "Morning! Habits: day 12".
   b. GIVEN the star already waved today WHEN the user opens the app fresh again THEN the intro plays AND the star does not wave.

---

## Tests

None automatic, per the [spec](../../initiatives/app-reopen/spec.md#how-you-test-it): a wrong intro shows on each open, and it touches no stored data. Check it by hand on an installed app, on a phone.

---

## Related Docs

- [Boot](../../architecture/boot.md): the intro plays over the startup steps; "no screen" becomes "no screen of the app".
- [Mascot](../../architecture/mascot.md): the daily welcome comes after the intro; "Calm it down" does not turn the intro off.
- [Personalization](../../architecture/personalization.md): Mascot motion does not change the intro.
- [Tap feel](../../architecture/tap-feel.md): reduced motion stops the intro.
- [Design system](../../architecture/design-system.md): Health yellow, paper, the display font, the hard shadow.
- [Glossary](../../glossary.md): Cosmic Workout, fresh load, return, intro.
