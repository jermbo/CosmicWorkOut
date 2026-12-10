[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-078

# US-078 — Template Preview

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Template preview spec](../../initiatives/template-preview/spec.md). Builds [US-001](../v1.1.0/US-001-program-library.md) requirement 1c. Open question taken as proposed: a tap on an exercise shows its form cue.

As a **fitness user**, I want to see what a template asks of me before I start it, so that I can pick a plan that fits my level, my equipment, and my time.

---

## Requirements

1. Opening the preview
   a. Each template card, in the new plan flow and in the template list, shall open a preview.
2. Header
   a. The preview shall show the level, days a week, weeks, and the time of a session, such as "Beginner · 3 days · 4 weeks · about 45 min".
   b. When the routines differ in time, it shall show the range, such as "about 45–55 min".
   c. Each built-in template shall carry its level as data (beginner or intermediate; Home 101 is beginner), not only in its name.
3. Days
   a. The preview shall list each routine, with its exercises in order and their sets × reps.
   b. When every week is the same, it shall say "Same every week" once. When weeks differ, it shall show each week.
   c. A tap on an exercise shall show its form cue.
4. Equipment
   a. The preview shall list the equipment of every exercise in the plan, each once.
5. Start
   a. **Start this plan** shall go on as picking the template does today.
   b. Closing the preview shall leave nothing picked.
6. Offline
   a. The preview shall work with no network.

---

## Acceptance Criteria

1. Opening the preview
   a. Given the new plan flow, when the user taps Beginner 101, then its preview opens. The same holds in the template list.
2. Header
   a. Given the preview of Beginner 101, when it opens, then the header reads Beginner, 3 days, 4 weeks, and a session time.
   b. Given a template whose routines take 45, 50, and 55 minutes, when the preview opens, then the header reads "about 45–55 min".
   c. Given the preview of Intermediate 102, when it opens, then the header reads Intermediate.
3. Days
   a. Given the preview of Beginner 101, when the user scrolls, then days A, B, and C each list six exercises with sets × reps.
   b. Given a template with the same routines each week, when the preview opens, then "Same every week" shows once.
   c. Given the preview, when the user taps Leg Press, then its form cue shows.
4. Equipment
   a. Given the preview of Beginner 103, when the user reads the equipment list, then Barbell and Squat rack each show once.
5. Start
   a. Given the preview of Beginner 101, when the user taps **Start this plan**, then the flow goes on with Beginner 101 picked.
   b. Given the preview, when the user closes it, then no template is picked.
6. Offline
   a. Given no network, when the user opens a preview, then it shows in full.

---

## Tests

None. Everything on the sheet is read from the template, and a fault shows on screen.

---

## Related Docs

- [Built-in templates](../../architecture/built-in-templates.md)
- [Workout](../../architecture/workout.md)
- [Training guidelines](../../architecture/training-guidelines.md)
