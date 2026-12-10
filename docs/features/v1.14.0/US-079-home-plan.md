[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-079

# US-079 — Home Plan

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Home plan spec](../../initiatives/home-plan/spec.md), with its draft plan. Decided: no pull-up. Open question taken as proposed: the name is **Home 101**. Changed in the build: Day C uses Goblet Squat in place of the draft's Split Squat, because the catalog grades Split Squat as intermediate and requirement 2b asks for beginner only.

As a **fitness user** who trains at home, I want a built-in plan that needs only a pair of dumbbells, so that I can follow a sound plan without a gym or building one by hand.

---

## Requirements

1. New items
   a. The library shall have **DB Floor Press** (Chest, compound, Dumbbells, beginner, 3 × 10, step 5).
   b. The library shall have **DB Bent-Over Row** (Back, compound, Dumbbells, beginner, 3 × 10, step 5).
   c. Each shall have a one-line form cue, per the working agreement.
2. The template
   a. The template list shall have **Home 101**: 3 days a week, 4 weeks, with the days of the spec's draft plan.
   b. Every exercise in it shall be beginner level and need no equipment beyond dumbbells and the floor.
   c. Its description shall end with the same progression line as the other built-in plans.
3. Training guidelines
   a. Home 101 shall pass the six checks of the training guidelines.
   b. Its session time shall be worked out like the other templates.

---

## Acceptance Criteria

1. New items
   a. Given the library, when the user searches "floor press", then DB Floor Press shows under Chest with a cue.
   b. Given the library, when the user searches "bent-over row", then DB Bent-Over Row shows under Back with a cue.
   c. Given a session with either item, when its card shows, then the cue is one line.
2. The template
   a. Given the template list, when the user opens it, then Home 101 is there, and Activate starts it with days A, B, and C.
   b. Given Home 101, when the user reads its exercises, then none needs a bench, a bar, a cable, or a machine.
   c. Given the template card, when the user reads it, then the description ends with "add one weight step next time."
3. Training guidelines
   a. Given the seed check, when it runs, then every item of Home 101 exists, all are beginner, and chest, back, and legs are each on at least 2 days.
   b. Given Home 101 active, when Today opens, then it shows a time of about 45 minutes.

---

## Tests

None new. The seed checks of the [training audit](../../initiatives/training-audit-2026-12/README.md) cover it.

---

## Related Docs

- [Built-in templates](../../architecture/built-in-templates.md)
- [Item library](../../architecture/item-library.md)
- [Training guidelines](../../architecture/training-guidelines.md)
