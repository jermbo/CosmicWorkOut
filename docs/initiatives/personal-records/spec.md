---
name: Personal records — spec
description: 'Tell the user when a set beats every earlier set of that exercise, on the result screen and in Insights.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Personal records › Spec

# Spec: Personal records

The design was agreed in [US-053](../../features/v1.10.0/US-053-personal-records.md) and never built. This spec keeps that design and adds what changed since: exercise swaps, and the new rep ranges in the built-in plans.

**Story:** [US-053](../../features/v1.10.0/US-053-personal-records.md), planned for v1.14.0 (part 2).

## The problem

You get stronger, but you see it only if you scroll through old sessions. The plans now say "add one weight step when every set reaches the top of the range", so progress happens often. Nothing in the app marks it.

## The solution

When you finish a session, the result screen lists **New bests**: "Bench Press — 135 × 6". Insights has a **Records** card that lists the bests in the selected range, each with what it beat: "Sep 18 · Bench Press · 135 × 6 (was 135 × 5)".

A set is a best when no earlier set of the same exercise was at least as heavy **and** had at least as many reps. A bodyweight or band set is a best when it has more reps than ever. The first session of an exercise sets the starting point and shows no best.

## In scope

1. The rule for a best, as in US-053, with its six examples
2. A best is found by exercise, so a swapped exercise has its own bests (see [Exercise swap](../exercise-swap/spec.md))
3. Bests are worked out from the saved sessions each time. To edit or delete a session changes them
4. The result screen shows **New bests**, one line for each exercise, with its best set. No section when there are none
5. Insights has a **Records** card: newest first, with the range picker and the show or hide setting of every card
6. Weights show in the unit of the item

## Out of scope

1. A "Best: 135 × 6" hint while you log
2. A table of all-time bests
3. Bests for activities, baselines, or timed holds
4. An estimated one-rep max. US-033 chose weight × reps

## Open questions

1. Should a best also buzz or stamp the set tile at the moment you log it? US-053 said no, to keep logging plain. The rest timer now shows after a set, so a short "New best" line there costs no extra tap
2. Should the [year wrap](../../architecture/year-rituals.md) count bests?

## What changes in the system

| Page                                                         | The change                             |
| ------------------------------------------------------------ | -------------------------------------- |
| [Session lifecycle](../../architecture/session-lifecycle.md) | The result screen shows New bests      |
| [Insights](../../architecture/insights.md)                   | The Records card                       |
| [Glossary](../../glossary.md)                                | "Personal record" (best) is a new word |

**Stored data.** None. Bests are worked out from sessions, so there is nothing to upgrade or back up.

## How you test it

| Scope | How you know that it works                                                        |
| ----- | --------------------------------------------------------------------------------- |
| 1     | With Bench 115 × 8 and 135 × 5 on record, log 135 × 6; the result screen shows it |
| 1     | Log 130 × 5; no best                                                              |
| 3     | Delete the session with the best; the Records card drops it                       |
| 4     | Finish a session with no best; no New bests section                               |
| 5     | Pick last month on Insights; the card lists only last month's bests               |

**Worth an automatic test:** the rule, as a pure function, with the six examples of US-053, a bodyweight item, and a first session. A wrong rule shows false bests, and a user cannot see why by using the app.
