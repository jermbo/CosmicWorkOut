[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-076

# US-076 — Overload Suggestions

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Overload nudges spec](../../initiatives/overload-nudges/spec.md). Decided: the app suggests the heavier weight and does not fill it in. Open question taken as proposed: the line shows on the exercise card only, not on Today.

As a **fitness user**, I want the app to suggest a heavier weight when I hit the top of my rep range on every set, so that I keep progressing without having to remember the rule.

---

## Requirements

1. The rule
   a. An exercise shall earn a suggestion when its last saved session had every planned set logged, all at one weight, each with reps at or above the top of the target range.
   b. A target with no range, such as "5", shall use that number as the top.
   c. Only items with a number weight (lb or kg) shall earn a suggestion. Bodyweight, band, and timed items shall not.
   d. The focus lift of a goal plan shall not earn a suggestion. Its other items can.
2. The suggestion
   a. The exercise card shall show "Try W — you hit R on every set last time", where W is the last weight plus one weight step and R is the top of the range.
   b. The start weight of the session shall not change.
   c. **Use W** shall set W on every open set of that exercise, and the line shall go away.
   d. The line and the button shall show only until the first set of that exercise is logged.
3. Setting
   a. Settings › Workout shall have an **Overload suggestions** switch, on by default. Off, no suggestion shows.

---

## Acceptance Criteria

1. The rule
   a. Given DB Bench at 3 × 8-12, step 5, last session 40 × 12, 40 × 12, 40 × 12, when the next session opens, then the card shows the suggestion. Given 40 × 12, 40 × 12, 40 × 11, then it shows none.
   b. Given Deadlift at 3 × 5, last session 225 × 5 on every set, when the next session opens, then the card suggests 230.
   c. Given Push-Ups done at the top of the range on every set, when the next session opens, then no suggestion shows.
   d. Given a goal plan on Bench, when the next session opens, then Bench shows no suggestion, and another item that earned one shows it.
   e. Given only 2 of 3 sets logged last time, all at the top, when the next session opens, then no suggestion shows.
2. The suggestion
   a. Given the case in 1a, when the next session opens, then the card reads "Try 45 lb — you hit 12 on every set last time".
   b. Given that suggestion, when the user taps set 1 without **Use 45**, then the set logs at 40.
   c. Given that suggestion, when the user taps **Use 45**, then the three open sets show 45 and the line is gone.
   d. Given that suggestion, when the user logs set 1 at 40, then the line and the button are gone.
3. Setting
   a. Given **Overload suggestions** off, when the next session opens after the case in 1a, then no suggestion shows.

---

## Tests

- **The rule:** a pure function. The last sets, the target, the unit, and the step go in; the suggested weight, or none, comes out. It covers a range, a plain number, mixed weights, a short set, and a bodyweight item. A wrong rule suggests weight too soon, and a user feels that only as a hard session.

---

## Related Docs

- [Set logging](../../architecture/set-logging.md)
- [Training guidelines](../../architecture/training-guidelines.md)
- [Goal wave](../../architecture/goal-wave.md)
- [Settings object](../../architecture/settings-object.md)
