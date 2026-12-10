---
name: Built-in templates
description: 'The exact list of plans that ship with the app, the three routines of each, and the rule that every template follows.'
altitude: exact
tags:
  - workout
  - plans
parent: workout.md
---

[Wiki](../README.md) / [Workout](workout.md) / Built-in templates

# Built-in templates

When you make a plan, you can start from a template instead of from scratch. This page is the contract for the templates that ship with the app.

## The templates

| Template         | Day A             | Day B                    | Day C              | What it teaches                                         |
| ---------------- | ----------------- | ------------------------ | ------------------ | ------------------------------------------------------- |
| Beginner 101     | Machine Full Body | Bodyweight & Cables      | Hinge & Machines   | Squat, hinge, push, and pull on machines and cables     |
| Beginner 102     | DB Push & Pull    | Unilateral Legs          | Hinge & Press      | Dumbbell presses, rows, hinges, and one-leg work        |
| Beginner 103     | Barbell Basics    | Hinge & Overhead         | Deadlift & Incline | The bar: squat, bench, press, row, and deadlift         |
| Home 101         | Home Full Body    | Lunge & Push-Ups         | Hinge & Press      | Squat, hinge, push, and pull with one pair of dumbbells |
| Intermediate 101 | Heavy Bench       | Overhead & Hinge         | Incline & Dips     | Full body, with heavy pressing first                    |
| Intermediate 102 | Heavy Pull        | Row Variations           | Hinge & Lats       | Full body, with deadlifts, rows, and pull-ups first     |
| Intermediate 103 | Squat & Hinge     | Unilateral & Front Squat | Posterior Chain    | Full body, with squats, hinges, and one-leg work first  |

Home 101 needs only a pair of dumbbells and the floor: no bench, bar, cable, or machine. It has rows but no vertical pull, since a pull-up needs a bar. Its Day C uses Goblet Squat, not Split Squat, because the catalog grades Split Squat as intermediate and every item of a beginner template is beginner.

Every template is full body: each day trains the whole body, and the name says which lifts lead. The app runs one plan at a time, so a plan that trained only one region would leave the rest untrained for four weeks.

## The preview

Tapping a template card opens a preview before anything is picked. Its header gives the level, the days a week, the weeks, and the time of one session, such as "Beginner · 3 days · 4 weeks · about 45 min", or a range such as "about 45–55 min" when the days differ. Then each day lists its exercises in order with sets × reps; a tap on an exercise shows its form cue. When every week is the same, the preview says "Same every week" once; otherwise it shows each week. At the end, it lists the equipment of every exercise, each once. **Start this plan** picks the template, as a tap on the card did before; closing the preview picks nothing. The preview reads only the template and the item library on the device, so it works offline.

Each template carries its level as data, `beginner` or `intermediate`, not only in its name. Home 101 is beginner.

## Rules

- Every template has 4 weeks and 3 days per week: 12 sessions in all.
- Each template id starts with `st-`, such as `st-beginner-101`.
- A template is read-only. When you start from one, the app makes a copy, and you edit the copy.
- Every template passes the checks in [Training guidelines](training-guidelines.md): each major area twice a week, every movement pattern, sets and exercises that fit the level, big lifts first, and a progression rule in the description.
- The app writes the templates again on each start. So a fix to a template reaches every device with the next update, and a plan that you made from it does not change.

## Further reading

- [Item library](item-library.md): the exercises that the routines list.
- [Next routine](next-routine.md): how the 12 sessions advance.
- [Training audit, December 2026](../initiatives/training-audit-2026-12/README.md): the templates graded against published exercise guidelines.
