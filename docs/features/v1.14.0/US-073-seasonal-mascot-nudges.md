[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-073

# US-073 — Seasonal Mascot Nudges

> **Status:** Built — waiting on hands-on testing · **Persona:** Growth-minded user · **Depends on:** [US-070](./US-070-year-home-and-wrap.md) (Year wrap), [US-071](./US-071-year-audit-and-keep-this.md) (Year audit)
>
> **As built:** `wrapDance` / `auditMarch` sprites; nudge rules in `src/lib/mascot/season.ts` (tested); flags `cwout:wrapOpened` / `cwout:auditOpened`.
>
> **Scope:** [Year rituals spec](../../initiatives/year-rituals/spec.md), in scope 13 (nudge), 22–29.

As a **growth-minded user**, I want the star to invite me to Year wrap in December and Year audit in January with its own moves and a clear speech bubble, so that the season feels special and I can open the flow in one tap.

---

## Requirements

1. Wrap nudge (December)
   a. From 1–31 December, for the year ending, the Mascot shall use a **new dance** (not the session-done dance) and a noticeable speech bubble that points to Year wrap.
   b. A tap on the bubble or the star during that nudge shall open Year wrap for that year.
   c. The nudge shall play on every app open in the window until the user opens Year wrap once; then it shall stop for the rest of the season.
   d. After December, that year's wrap shall remain openable from Year home (US-070).
2. Audit nudge (January)
   a. From 1–31 January, for the new year, the Mascot shall use a **unique animation** (different from the wrap dance and from everyday actions) and a noticeable speech bubble that points to Year audit.
   b. A tap on the bubble or the star during that nudge shall open Year audit.
   c. The nudge shall play on every app open in the window until the user opens Year audit once; then it shall stop for the rest of the season.
3. Calm mode and welcome
   a. With Mascot motion off or reduced motion, the seasonal nudge shall still show a static pose and the speech bubble (no dance); tap shall still open the flow.
   b. On an open that falls in a seasonal window, the seasonal nudge shall run instead of the usual morning wave; the daily welcome date shall still advance so a later open the same day does not double-greet.
4. Device flags
   a. The "opened wrap / audit this season" flags shall live on the device (localStorage), not in backups, like the daily welcome date.

---

## Acceptance Criteria

1. Wrap nudge
   a. Given today is 5 December 2026 and the user has not opened Year wrap for 2026 this season, when they open the app, then the star plays the wrap dance (or static pose if motion is off) and a speech bubble about Year wrap.
   b. Given that nudge is showing, when the user taps the bubble, then Year wrap for 2026 opens.
   c. Given the user opened Year wrap once this December, when they open the app again on 20 December 2026, then there is no wrap nudge.
   d. Given the user has not opened wrap, when they open the app on 6 December and again on 7 December, then the wrap nudge shows both times.
2. Audit nudge
   a. Given today is 3 January 2027 and the user has not opened Year audit this season, when they open the app, then the star plays the audit animation (or static pose) and a speech bubble about Year audit.
   b. Given that nudge is showing, when the user taps the star, then Year audit opens.
   c. Given the user opened Year audit once this January, when they open the app again on 15 January 2027, then there is no audit nudge.
3. Calm mode and welcome
   a. Given Mascot motion is off and today is 5 December 2026 with wrap not yet opened, when the user opens the app, then a static pose and the wrap speech bubble show, with no dance.
   b. Given today is 5 December 2026 and wrap not yet opened, when the user opens the app for the first time that day, then the seasonal wrap nudge shows and not "Morning! …".
   c. Given the seasonal nudge already ran this morning, when the user opens the app again the same day, then there is no second morning wave.

---

## Tests

- **Seasonal nudge:** today + last-opened flags in; show wrap nudge / audit nudge / morning wave / nothing out. Cases: 5 Dec, 3 Jan, 15 Feb, already opened this season, motion off still eligible for bubble.

---

## Related Docs

- [Mascot](../../architecture/mascot.md)
- [Local storage keys](../../architecture/local-storage-keys.md)
- [Year rituals spec](../../initiatives/year-rituals/spec.md)
