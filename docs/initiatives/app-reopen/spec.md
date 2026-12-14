---
name: App reopen — spec
description: 'Scope for the intro on a fresh load (a stamp of the name), the one spelling "Cosmic Workout", and what does not change on a return.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › App reopen › Spec

# Spec: App reopen

Reasons are in the [decision log](decision-log.md). Words are in the [glossary](glossary.md).

## The problem

You open the app from the home screen, and it goes from a dark screen straight to Overview: nothing marks the start, and nothing says the app's name. The name itself is spelled three ways across the app, the manifest, and the docs.

## The solution

On a fresh load, the name **Cosmic Workout** stamps onto the screen as a yellow card, holds for a moment, and fades into the app. A return from the background plays nothing, and a workout to resume goes straight to its banner. Every place that a person reads the name spells it one way.

You swipe the app away at night. In the morning you tap the icon: a yellow card with a small "COSMIC" over a big "Workout" drops in, sinks into its hard shadow, and holds; then Overview fades in, and the star waves as it does today. At the gym you lock the phone between sets and open it again: no intro. If the phone dropped the app and a session is waiting, you see the resume banner at once.

## In scope

1. On a fresh load, the intro plays (decision 1)
   - a. A fresh load is a start from nothing: you closed the app, or the phone dropped it
2. On a return from the background, nothing plays (decision 1)
3. The daily welcome on Overview stays as it is, and comes after the intro (decisions 1, 2)
4. The intro shows the name, not the star (decision 2)
5. The intro is a stamp (decision 3):
   - a. A Health-yellow card with a paper border
   - b. "COSMIC" small, in wide-spaced capitals, above a big "Workout" in the display font
   - c. The card drops in large, lands in whole steps, presses past its place, and settles on the hard shadow
   - d. It holds about 1.3 s on the name, then fades in steps
6. With a workout to resume, there is no intro; the resume banner shows at once (decision 4)
7. The intro takes about 2.2 s in all (decision 5)
   - a. A tap skips it at any point
   - b. It starts at once, while the app loads its data underneath
8. With reduced motion on, there is no intro; the app opens as it does today (decision 6)
   - a. The Mascot motion switch does not change the intro
9. The app's name is spelled "Cosmic Workout" wherever a person reads it (decision 7)
   - a. Page titles, the manifest name, and every docs page
   - b. The label under the home-screen icon stays "Cosmic"
10. The logging date stays as it is: set when the app loads (decision 8)
11. A workout that runs past midnight stays on the day that it started (decision 9)

## Out of scope

1. An intro, or any animation, on a return from the background (decision 1)
2. The daily welcome playing on a return on a new day (decision 1)
3. A rule about the time since the app was last seen, such as a gap of 30 minutes (decision 1)
4. The star as the intro, or the star landing in the Overview header (decision 2)
5. The intro on a fresh load with a workout to resume, with a tap to skip (decision 4)
6. Letters that type in, pixel blocks, or a hand-drawn pixel font for the name (decision 3)
7. "Cosmic" as the big word on the card (decision 3)
8. The Mascot motion switch turning the intro off (decision 6)
9. Names in code: `cosmic-workout`, the repository folder, and the backup file name (decision 7)
10. A new label under the home-screen icon (decision 7)
11. Moving the logging date to the new day on a return (decision 8)
12. One shared "today" that every screen reads and that moves on a return (decision 8)

## What changes in the system

| Page                                                     | The change                                                                                                                                                                                               |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Boot](../../architecture/boot.md)                       | The intro plays from the start of a fresh load, over the steps; "the app shows no screen until every step is done" becomes "no screen of the app". With a session to resume, or reduced motion, no intro |
| [Mascot](../../architecture/mascot.md)                   | The daily welcome comes after the intro; the intro is not a star action, so "Calm it down" does not turn it off                                                                                          |
| [Personalization](../../architecture/personalization.md) | Mascot motion does not change the intro                                                                                                                                                                  |
| [Glossary](../../glossary.md)                            | Cosmic Workout, fresh load, return, intro                                                                                                                                                                |
| Every docs page that names the app                       | "CosmicWorkOut" becomes "Cosmic Workout"                                                                                                                                                                 |

**Stored data.** None changes. The intro stores nothing: no localStorage key, no IndexedDB store, and no field. Nothing goes in a backup.

## How you test it

| Scope      | How you know that it works                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1, 4, 5, 7 | Swipe the installed app away and open it: the yellow card stamps down, holds on the name, and fades into Overview                                                              |
| 2          | Open the app, switch to another app, and come back: nothing plays                                                                                                              |
| 3          | First fresh load of the day: the intro plays, then the star waves on Overview                                                                                                  |
| 6          | Start a session, close the app, and open it: the resume banner shows with no intro                                                                                             |
| 7 a        | Tap during the intro: it ends at once                                                                                                                                          |
| 7 b        | The app is ready when the intro ends, with no blank wait after it                                                                                                              |
| 8          | Turn on reduced motion on the device and reload: no intro. Turn Mascot motion off with reduced motion off: the intro plays                                                     |
| 9          | Page titles read "… — Cosmic Workout"; the installed app's name reads "Cosmic Workout"; the label under the icon reads "Cosmic"; a search of the docs finds no "CosmicWorkOut" |
| 10, 11     | No change: log on a date and finish a session past midnight as today                                                                                                           |

**Worth an automatic test:** none. The intro shows on screen the moment it is wrong, it touches no stored data, and its rules (fresh load, a session to resume, reduced motion) are visible on each open; [Testing](../../standards/testing.md) keeps tests for what a user would not see.
