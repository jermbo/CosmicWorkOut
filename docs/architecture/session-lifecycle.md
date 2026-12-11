---
name: Session lifecycle
description: 'How a session starts, is kept safe while you train, and ends: finish, end without saving, edit later, or resume after a crash.'
altitude: mechanism
tags:
  - workout
  - session
parent: workout.md
---

[Wiki](../README.md) / [Workout](workout.md) / Session lifecycle

# Session lifecycle

A session is the one place where you can lose work: the phone locks, the browser closes, a call comes in. This page tells how a session moves from start to saved, and why no set that you saw on screen is lost.

## The states

```mermaid
stateDiagram-v2
  [*] --> Ready
  Ready --> Active: Start
  Active --> Active: log a set
  Active --> Saved: Finish
  Active --> Ready: End session
  Active --> Active: crash, then Resume
  Saved --> Active: Edit
  Saved --> Ready: Delete
```

## Start

You tap **Start** on today's routine. The session opens as an overlay, and the app writes it to localStorage at once. Each item starts with the weight from your last session of that item, or the weight that a goal gives for this week. If the logging date is not today, the app first asks if you want to log on that date.

## While you train

Each set that you log is saved at once, so the stored copy always matches the screen. The copy also holds the end time of the rest timer, so the timer is right after a reload. The [set logging](set-logging.md) page tells what one set writes.

## Finish

The footer button says **Finish session** when every set is done, and **Finish early · 9/12 sets** when some are not. **Finish session** asks no question about sets. After any finish question, each swap of the session asks once: "Use Leg Press → Goblet Squat for the rest of the plan?", with **Rest of the plan** and **This session only**. **Rest of the plan** changes your copy of the plan from the week of this session on; earlier weeks keep what was done, and a template never changes. **This session only** leaves the plan as it was. **Finish early** asks first, because one stray tap would drop the open sets: "Finish with 9 of 12 sets? The 3 open sets will not be saved.", with **Finish** and **Keep going**. With no set logged, it asks "Nothing is logged. End without saving?", and **End** does what the back arrow does. Save changes, when you edit a saved session, asks nothing. The app stores only the completed sets, with the duration, the total sets, and the volume — the sum of weight × reps. Then it removes the copy in progress and shows the result screen. On it, five bars sweep the screen, and then the [Mascot](mascot.md) dances once above the totals, while the totals and the button stay usable. Under the totals, **New bests** lists each exercise that set a personal record in this session, with its best set, such as "Bench Press — 135 lb × 6". With no best, the section does not show. The [Insights](insights.md) page tells the rule for a best. With Mascot motion off or reduced motion, a check mark shows in place of the star.

## End without saving

The back arrow asks "End this session?". If you confirm, the app removes the copy in progress, and nothing goes into IndexedDB. This has a question, because it throws work away.

## Edit and delete later

A saved session shows Edit and Delete on the routine screen for its date. Edit opens it again with its sets filled in. The session keeps its first finish time and duration, so an edit a week later does not make a long session. The back arrow then asks "Discard changes?".

## Resume after a crash

When the app starts with a session in localStorage, it shows a banner with **Resume** and **Discard**, whatever the date of that session. This runs only when Workout is on. Resume opens the overlay with every logged set; Discard removes the copy.

### Example

You log 7 of 12 sets, and the phone dies. You charge it and open the app. The banner asks to resume. You tap Resume, log the last 5 sets, and tap **Finish session**. The session saves with all 12 sets.

## Further reading

- [Boot](boot.md): when the app looks for a session in progress.
- [Workout records](workout-records.md): the fields of a session and of a session in progress.
