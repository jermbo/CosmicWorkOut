---
name: Set logging
description: 'How one tap logs a set: when the app logs at once, when it asks for a weight, how a new weight moves to the next sets, and how the weight is remembered.'
altitude: mechanism
tags:
  - workout
  - session
  - logging
parent: workout.md
---

[Wiki](../README.md) / [Workout](workout.md) / Set logging

# Set logging

You put the bar down, and you have a few seconds. The app must log the set in one tap when it can, and ask only when it must. This page tells how it decides.

## What one tap does

```mermaid
flowchart TD
  T["Tap a set tile"] --> D{"Set already logged?"}
  D -->|yes| S["Open the sheet to adjust"]
  D -->|no| K{"Weight known?"}
  K -->|yes| L["Log at once"]
  K -->|no| E["Open the sheet to enter a weight"]
  S --> C["Save weight and reps"]
  E --> C
  L --> F["Copy weight to the next open sets"]
  C --> F
```

The weight is known when the item uses a band or bodyweight, or when the set already has a weight. A set has a weight when you lifted this item before, when an earlier set of this session set one, or when a goal gives the weight of this week. So only the first time that you ever do an exercise needs the sheet.

## The sheet

The sheet has a field for the weight and one for the reps. It rounds the weight to the weight step of the item — 2.5, 5, or 10 — so 47 with a step of 5 becomes 45. The weight step is set on each item.

## A new weight moves forward

When you log or adjust a set, its weight goes to each later set of the same item that is not logged yet. A logged set keeps its own weight. So when the third set is too heavy and you drop the weight, the fourth and fifth follow, and the first two stay true.

## The app remembers

Each logged set writes two things at once. The session in progress goes to localStorage, so a crash loses nothing. The weight and reps go to the last-used record of the item, so the next session starts there. The next session therefore starts at the weight that you last lifted.

When the last session of an exercise had every planned set logged, all at one weight, each at or above the top of the target range, the card suggests one weight step more: "Try 45 lb — you hit 12 on every set last time." A plain target such as "5" uses that number as the top. The start weight does not change; **Use 45** puts 45 on every open set of that exercise, like an adjusted set, and the line goes away. The line and the button show only until the first set of that exercise is logged. Only items with a number weight earn it: not bodyweight, band, or timed holds, and not the focus lift of a goal plan, whose weights come from its wave. **Overload suggestions** in Settings › Workout turns it off; it is on by default.

## Swap an exercise

Each exercise card has **Swap** until a set of that exercise is logged. It opens a list of similar exercises from the item library: the same body part and the same kind of lift, easiest first, each with its level and equipment. **Show all** lists the whole library, with search. An exercise that is already in the session is not offered, so a session never holds one exercise twice.

The new exercise takes the place of the old one with the same sets and target reps. Its weight comes from its own last session; with none, the first tap opens the sheet, as on the first time of any exercise. The swap is saved in the session in progress, so a reload keeps it, and the saved session records the new exercise, so its history and its bests are its own. The focus lift of a goal plan has no **Swap**, and neither does an edit of a saved session.

## The rest timer

Logging a set starts a rest timer that covers the whole workout area, from the session header to the bottom of the screen. The Training-blue field has four bands with room between them: "Rest" and what comes next, such as "Next · DB Floor Press · Set 1"; the [Mascot](mascot.md) on a floor line, working out with gym props — a bench press, arm curls, sprints, or squats — with a break between two workouts, a water bottle or a towel and a nap, in turn; a huge countdown with a bar that drains; and large **+15 s** and **Skip** buttons. It is big on purpose, so you see it from the bench. The header with its progress stays on top. With Mascot motion off or reduced motion, the star stands still. Its length is the middle of the rest that the card shows, from the [training guidelines](training-guidelines.md): 150 seconds for a heavy compound lift, 90 for other compound lifts, 75 for isolation work and holds. The last set of an exercise starts it too, with the rest of that exercise, so you rest before the next one. The last set of the session starts none, and neither does an edit of a saved session.

Adjusting a set that is already logged does not start or restart it. While it runs, it covers the set tiles and the Finish button, so **Skip** is the way to log the next set early; logging a set then starts a new timer. **+15 s** adds 15 seconds and **Skip** stops it. At zero the phone gives a `success` buzz, where the browser can vibrate, and the clock turns into a huge "Go", under "Up next", for 5 seconds; then the exercises come back. On an iPhone, which cannot vibrate from a browser, "Go" is the signal.

The timer counts from an end time stored in the session in progress, so it is right after the screen locks or the app reloads. **Rest timer** in Settings › Workout turns it off; it is on by default.

## Feedback

A logged set gives a `success` buzz, and the tile stamps down. When the last set of an item is done, a stamp lands and the blue plate moves to the next exercise, with a `win` buzz. The [tap feel](tap-feel.md) page tells the full list.

### Example

Bench Press, three sets of 8, last week at 135 lb. The first open tile says "Now", and the others show "+". You tap set 1, and it logs at once at 135 × 8. You log set 2, but it was hard, so you tap it again, change it to 130, and save. Set 3 now holds 130, and logs at 130 when you tap it. Next week, Bench Press starts at 130.

## Further reading

- [Session lifecycle](session-lifecycle.md): what occurs when you finish or end.
- [Item library](item-library.md): where the weight step of an item is set.
