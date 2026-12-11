[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-077

# US-077 — Exercise Swap

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Exercise swap spec](../../initiatives/exercise-swap/spec.md). Open questions taken as proposed: a match is the same body part and kind of lift, and the question at finish is asked each time, not a setting.

As a **fitness user**, I want to swap an exercise for a similar one during a session, so that a taken machine or a sore joint doesn't cost me the sets or spoil the history of a lift I didn't do.

---

## Requirements

1. When a swap is offered
   a. Each exercise card shall have **Swap** until a set of that exercise is logged.
   b. The focus lift of a goal plan shall have no **Swap**.
2. The list
   a. The list shall show the items with the same body part and the same kind of lift (compound, isolation, or hold) as the exercise.
   b. The list shall run from easiest to hardest (beginner, intermediate, advanced), and each line shall show its equipment.
   c. **Show all** shall open the full library, with search.
3. After a swap
   a. The new exercise shall take the place of the old one, with the same sets and target reps.
   b. Its weight shall come from its own last session; with none, the sheet shall ask, as on the first time of any exercise.
   c. The swap shall survive a crash or a reload.
   d. The saved session shall record the new exercise, so its history is its own.
4. At finish
   a. For each swap, the app shall ask once: "Use Leg Press → Goblet Squat for the rest of the plan?", with **Rest of the plan** and **This session only**.
   b. **Rest of the plan** shall change the user's copy of the plan from the next session on. A template shall never change.
   c. **This session only** shall leave the plan as it was.

---

## Acceptance Criteria

1. When a swap is offered
   a. Given Leg Press with no set logged, when the session opens, then its card shows **Swap**. Given one set logged, then it does not.
   b. Given a goal plan on Bench, when the session opens, then Bench has no **Swap**.
2. The list
   a. Given a swap of Leg Press, when the list opens, then it has Goblet Squat and Squat, and not Leg Curl.
   b. Given a swap of Leg Press, when the list opens, then Goblet Squat (beginner) comes before Squat (intermediate), each with its equipment.
   c. Given the list, when the user taps **Show all** and types "curl", then every curl in the library shows.
3. After a swap
   a. Given Leg Press at 3 × 8-12, when the user picks Goblet Squat, then the card shows Goblet Squat at 3 × 8-12.
   b. Given Goblet Squat last done at 35, when it comes in by a swap, then its sets show 35. Given it was never done, when the user taps a set, then the sheet asks for a weight.
   c. Given a swap to Goblet Squat, when the app reloads and the user taps Resume, then Goblet Squat is still in the session.
   d. Given the session saved with Goblet Squat at 40, when Goblet Squat next comes up, then it starts at 40; and when Leg Press next comes up, it starts at its own earlier weight.
4. At finish
   a. Given one swap, when the user finishes, then the question names both exercises.
   b. Given **Rest of the plan**, when the next week's same routine opens, then it has Goblet Squat; and a new plan from the same template has Leg Press.
   c. Given **This session only**, when the next week's same routine opens, then it has Leg Press.

---

## Tests

- **The list of similar exercises:** a pure function. An item and the library go in; the ordered list comes out. A wrong list sends a beginner to an advanced lift, and that is hard to notice by using the app.

---

## Related Docs

- [Set logging](../../architecture/set-logging.md)
- [Session lifecycle](../../architecture/session-lifecycle.md)
- [Workout records](../../architecture/workout-records.md)
- [Item library](../../architecture/item-library.md)
- [Goal wave](../../architecture/goal-wave.md)
