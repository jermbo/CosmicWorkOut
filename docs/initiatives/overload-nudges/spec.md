---
name: Overload nudges — spec
description: 'On a plain plan, suggest one weight step more when every set reached the top of its range last time.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Overload nudges › Spec

# Spec: Overload nudges

**Story:** [US-076](../../features/v1.14.0/US-076-overload-suggestions.md), planned for v1.14.0 (part 2).

## The problem

Every built-in plan now says: "When every set reaches the top of its range, add one weight step next time." But the next session starts at the weight that you last lifted, so you must remember the rule and raise the weight by hand. Most people forget, and they stall at one weight for weeks.

A plan with a goal already sets each week's weight for its focus lift. A plain plan does not.

## The solution

When the last session of an exercise had every planned set logged, each at the top of the range or more, at one weight, the card suggests one weight step more: "Try 45 lb — you hit 12 on every set last time." A **Use 45** button sets that weight on every open set of the exercise. If you ignore it, the session starts at your last weight, as today, and a tap on a set logs that weight.

### Example

Dumbbell Bench, 3 × 8-12, step 5. Last session: 40 × 12, 40 × 12, 40 × 12. Today starts at 40, with the line "Try 45 lb — you hit 12 on every set last time." You tap **Use 45**, and the three sets show 45. Had one set been 40 × 11, there would be no line.

## In scope

1. The rule: every planned set logged, all at one weight, each with reps at or above the top of the target range
2. The card shows the suggestion, one weight step above the last weight. The start weight does not change
   - a. **Use 45** sets the suggested weight on every open set of that exercise, and the line goes away
   - b. The button shows only until the first set of that exercise is logged
3. Only items with a number weight (lb or kg). Not bodyweight, band, or timed holds
4. Only on a plain plan, or on the items of a goal plan that are not its focus lift
5. A plain target with no range, such as "5", uses that number as the top
6. A setting in Settings › Workout turns the nudge off. It is on by default

## Out of scope

1. A lighter weight when you missed reps. The training guidelines give no clear rule, and a drop that the user did not ask for feels like a scold
2. More reps for bodyweight items
3. Changing the plan itself, or the start weight
4. Filling in the heavier weight with no tap. Decided: suggest for now, and look again after people use it

## Open questions

1. Should the line also show on Today, before the session starts?

## What changes in the system

| Page                                                             | The change                                                                                     |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [Set logging](../../architecture/set-logging.md)                 | "The app remembers" gains the suggestion, and **Use 45** moves the weight like an adjusted set |
| [Training guidelines](../../architecture/training-guidelines.md) | The app now suggests the rule, not only tells it                                               |
| [Settings object](../../architecture/settings-object.md)         | A new setting: overload nudges on or off                                                       |

**Stored data.** One setting. The rule reads the last saved session of each item, so no schema upgrade.

## How you test it

| Scope | How you know that it works                                                 |
| ----- | -------------------------------------------------------------------------- |
| 1, 2  | Log 40 × 12 on all three sets; the next session starts at 40 with the line |
| 2 a   | Tap **Use 45**; the open sets show 45, and the line is gone                |
| 2 b   | Log one set at 40; the button is gone                                      |
| 1     | Log 40 × 12, 40 × 12, 40 × 11; the next session shows no line              |
| 3     | Do every set of Push-Ups at the top; no change                             |
| 4     | In a goal plan, the focus lift follows the wave; the other items can nudge |
| 6     | Turn the setting off; no line shows                                        |

**Worth an automatic test:** the rule, as a pure function. The last sets, the target, and the step go in; the suggested weight, or none, comes out. A wrong rule suggests weight too soon, which a user feels only as a hard session.
