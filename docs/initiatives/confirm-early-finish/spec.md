---
name: Confirm an early finish — spec
description: 'Ask before a finish that drops sets that are not logged.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Confirm an early finish › Spec

# Spec: Confirm an early finish

**Story:** [US-074](../../features/v1.14.0/US-074-confirm-early-finish.md), planned for v1.14.0 (part 2).

## The problem

The footer button says **Finish early · 9/12 sets** when some sets are not logged. One tap saves the session and drops the open sets, with no question. The button sits where your thumb rests, so a stray tap ends the session. The back arrow asks before it throws work away, but Finish does not.

## The solution

When sets are open, **Finish early** asks: "Finish with 9 of 12 sets? The 3 open sets will not be saved." The buttons are **Finish** and **Keep going**. When every set is logged, **Finish session** asks nothing, as today.

## In scope

1. **Finish early** with at least one logged set asks the question above, with the real counts
2. **Keep going** closes the question, and the session is as it was
3. **Finish** saves the session as today
4. **Finish early** with no logged set asks "Nothing is logged. End without saving?", and **End** does what the back arrow does
5. **Finish session**, with every set logged, asks nothing

## Out of scope

1. Listing which exercises have open sets
2. A setting to turn the question off

## Open questions

None. The backlog already named this item and its shape.

## What changes in the system

| Page                                                         | The change                                                |
| ------------------------------------------------------------ | --------------------------------------------------------- |
| [Session lifecycle](../../architecture/session-lifecycle.md) | Finish early asks; the line "It asks no question" changes |

**Stored data.** None.

## How you test it

| Scope | How you know that it works                                                     |
| ----- | ------------------------------------------------------------------------------ |
| 1, 2  | Log 9 of 12, tap **Finish early**, then **Keep going**; you are back at set 10 |
| 3     | Tap **Finish early**, then **Finish**; the session saves with 9 sets           |
| 4     | Log nothing, tap **Finish early**, then **End**; nothing is saved              |
| 5     | Log all 12 and tap **Finish session**; the result screen shows at once         |

**Worth an automatic test:** none. Each case shows on screen.
