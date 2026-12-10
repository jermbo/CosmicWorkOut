---
name: Template preview — spec
description: 'Show what a template asks of you before you start it: its days, exercises, equipment, and time.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Template preview › Spec

# Spec: Template preview

**Story:** [US-078](../../features/v1.14.0/US-078-template-preview.md), planned for v1.14.0 (part 2).

## The problem

You pick a template from its name and one paragraph. You do not see the exercises, the equipment, or how long a session takes until the plan is started. A beginner may start Beginner 103 and find a barbell deadlift on day C. [US-001](../../features/v1.1.0/US-001-program-library.md) asked for this preview in its requirement 1c, and it was never built.

## The solution

Tapping a template opens a preview sheet. At the top: the level, days a week, weeks, and the time of a session, such as "Beginner · 3 days · 4 weeks · about 45 min". Then each day with its exercises, sets, and reps. At the end, the equipment that the plan needs. The sheet has **Start this plan**, which goes on as the template pick does today.

## In scope

1. The preview opens from each template card, in the new plan flow and in the template list
2. The header shows the level, days a week, weeks, and the session time
3. Each day lists its exercises with sets × reps, in order
4. When every week is the same, the sheet says "Same every week" once; when weeks differ, it shows each week
5. The equipment list joins the equipment of every exercise, with no repeats
6. **Start this plan** goes on as picking the template does today
7. The preview works offline, like every screen

## Out of scope

1. A preview of a plan that you built yourself. The plan screen already shows it
2. Editing from the preview
3. A filter of templates by equipment or level

## Open questions

1. Should each exercise in the preview open its form cue? The proposal is yes, with a tap, since it costs nothing to show

## What changes in the system

| Page                                                           | The change                          |
| -------------------------------------------------------------- | ----------------------------------- |
| [Built-in templates](../../architecture/built-in-templates.md) | Templates have a preview            |
| [Workout](../../architecture/workout.md)                       | The new plan flow opens the preview |

**Stored data.** None.

## How you test it

| Scope | How you know that it works                                                |
| ----- | ------------------------------------------------------------------------- |
| 1, 2  | Tap Beginner 101; the header says Beginner, 3 days, 4 weeks, about 45 min |
| 3, 4  | It lists days A, B, and C, and says "Same every week"                     |
| 5     | Beginner 103 lists Barbell and Squat rack once each                       |
| 6     | Tap **Start this plan**; the flow goes on with Beginner 101 picked        |
| 7     | Turn off the network and open the preview; it shows                       |

**Worth an automatic test:** none. Everything on the sheet is read from the template, and a fault shows on screen.
