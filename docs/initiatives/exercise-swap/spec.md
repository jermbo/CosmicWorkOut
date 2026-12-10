---
name: Exercise swap — spec
description: 'Swap one exercise for a similar one during a session, when the machine is taken or a movement hurts.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Exercise swap › Spec

# Spec: Exercise swap

**Story:** [US-077](../../features/v1.14.0/US-077-exercise-swap.md), planned for v1.14.0 (part 2).

## The problem

The leg press is taken, or your shoulder does not like the overhead press today. The session has no way to swap an exercise. You either skip it, which drops sets, or log the other lift under the wrong name, which spoils its history. The built-in plans now use more machines, so this happens more often.

## The solution

Each exercise card has a **Swap** button until you log its first set. It opens a short list of similar exercises: the same body part and the same kind of lift (compound or isolation). Easier ones come first, and each line shows its equipment. You tap one, and it takes the place of the old one for this session, with the same sets and target reps. It starts at its own last weight. When you finish, the app asks once: "Use Leg Press → Goblet Squat for the rest of the plan?"

## In scope

1. **Swap** shows on an exercise card until a set of it is logged
2. The list shows the exercises with the same body part and the same kind of lift, easiest first
   - a. A **Show all** line opens the full library, with search
3. The new exercise keeps the sets and the target reps of the plan
4. Its weight comes from its own last session, or the sheet asks, as on the first time of any exercise
5. The swap is saved in the session in progress, so a crash or reload keeps it
6. The saved session records the new exercise, so its history and bests are its own
7. At finish, one question for each swap: change the rest of the plan, or this session only
   - a. "The rest of the plan" changes your copy of the plan from the next session on. A template never changes
8. The focus lift of a goal has no **Swap**: the goal's weights belong to that lift

## Out of scope

1. Swapping after a set is logged. A part-done exercise stays as it is
2. Adding an exercise that the plan does not have
3. Removing an exercise from the session without a swap

## Open questions

1. Is the body part plus the kind of lift a good enough match? A better match needs a list of muscles for each item, which is the "Structured muscle data" item in the backlog
2. Should the question in scope 7 be a setting instead, so a user who never wants it is not asked?

## What changes in the system

| Page                                                         | The change                                               |
| ------------------------------------------------------------ | -------------------------------------------------------- |
| [Set logging](../../architecture/set-logging.md)             | The swap, and where the new weight comes from            |
| [Session lifecycle](../../architecture/session-lifecycle.md) | Swaps in the session in progress; the question at finish |
| [Workout records](../../architecture/workout-records.md)     | The session in progress records each swap                |
| [Item library](../../architecture/item-library.md)           | The rule for a similar exercise                          |
| [Goal wave](../../architecture/goal-wave.md)                 | The focus lift cannot be swapped                         |

**Stored data.** The session in progress gains a list of swaps. A saved session already stores each exercise by its item, so no schema upgrade.

## How you test it

| Scope | How you know that it works                                                         |
| ----- | ---------------------------------------------------------------------------------- |
| 1     | Log one set of Leg Press; **Swap** is gone from that card                          |
| 2     | Swap Leg Press; the list has Goblet Squat and Squat, not Leg Curl                  |
| 3, 4  | Pick Goblet Squat; it shows the sets and reps of Leg Press, at its own last weight |
| 5     | Reload in the middle; Goblet Squat is still there                                  |
| 7     | Finish and pick "the rest of the plan"; next week's routine has Goblet Squat       |
| 7 a   | Start a new plan from the same template; it has Leg Press                          |
| 8     | In a goal plan, the focus lift has no **Swap**                                     |

**Worth an automatic test:** the list of similar exercises, as a pure function. An item and the library go in; the ordered list comes out. A wrong list sends a beginner to an advanced lift, and that is hard to notice by using the app.
