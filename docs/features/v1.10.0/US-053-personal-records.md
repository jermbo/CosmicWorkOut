[Wiki](../../README.md) › [Features](../README.md) › [v1.10.0](README.md) › US-053

# US-053 — Personal Records

> **Status:** Built in [v1.14.0](../v1.14.0/README.md) — waiting on hands-on testing. Decided in [v1.10.0 — Topic 13](./README.md#topic-13--personal-records); v1.10.0 shipped without it. The design below still stands, with requirement 1e and the acceptance criteria added in v1.14.0. Depends on [US-052](./US-052-one-workout-section.md) (built).
>
> **Scope:** [Personal records spec](../../initiatives/personal-records/spec.md). Open questions taken as proposed: no buzz or stamp at the moment of logging, and the Year wrap does not count bests yet. Decided in the build: a weighted best shows its unit, such as "135 lb × 6", to meet requirement 4; the Records card has one line for each exercise of a session, like New bests; and timed holds have no bests.

As a **fitness user**, I want the app to tell me when I've done something I've never done before
so that I can see I'm getting stronger without digging through old sessions.

---

## Design North Star

> "A record means you beat something."

---

## Key Decisions

| Topic                 | Decision                                                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What counts**       | A set is a record if you have **never lifted at least that weight for at least that many reps** on that exercise. 135 × 6 counts when your best at 135 was 5 reps; 140 × 3 counts when you've never done 140. |
| **No numeric weight** | Bodyweight and band sets count **reps only** — more reps than ever on that exercise.                                                                                                                          |
| **Scope**             | **Strength only.** No records for activities or baselines (Baselines already rings their best day).                                                                                                           |
| **First time**        | The first session with an exercise **sets the baseline silently** — no records until the second time.                                                                                                         |
| **Where**             | The **completion screen** and an Insights **Records** card. Not on the logging screen for now.                                                                                                                |
| **Not chosen**        | Heaviest-weight-only (ignores reps) and estimated 1-rep max (abstract — lift plans already chose weight × reps).                                                                                              |

---

## Examples

History for Bench Press: 115 × 8, then 135 × 5.

| Next set | Record? | Why                                            |
| -------- | ------- | ---------------------------------------------- |
| 135 × 6  | Yes     | Never done 135 for 6+                          |
| 140 × 3  | Yes     | Never done 140 at all                          |
| 130 × 5  | No      | 135 × 5 already covers "≥130 for ≥5"           |
| 115 × 9  | Yes     | Never done 115 or more for 9+                  |
| 120 × 8  | Yes     | 115 × 8 is too light; 135 × 5 has too few reps |
| 115 × 8  | No      | Done exactly that before                       |

A set is only "covered" by an earlier set that is **both** at least as heavy **and** at least as many reps.

---

## Requirements

1. Detection
   a. A logged strength set with a numeric weight shall be a record when no earlier set of the same exercise has both weight ≥ and reps ≥ it.
   b. A bodyweight or band set shall be a record when its reps are more than any earlier set of that exercise.
   c. An exercise's first logged session shall produce no records.
   d. Records shall be computed from logged sessions — editing or deleting a session shall update them.
   e. Records shall be kept by exercise, so an exercise that came in by a swap ([US-077](../v1.14.0/US-077-exercise-swap.md)) has its own records.
2. Completion screen
   a. After Finish, the completion screen shall list the session's records under **New bests**, one line per exercise (the best set), e.g. "Bench Press — 135 × 6".
   b. With no records, the section shall not appear.
3. Insights — Records card
   a. Insights shall have a **Records** card listing records set in the selected range, newest first.
   b. Each line shall show the date, exercise, the record, and what it beat, e.g. "Sep 18 · Bench Press · 135 × 6 (was 135 × 5)".
   c. The card shall follow the range picker and the show / hide setting like every other card, and show an empty state when there are none.
4. Units
   a. Weights shall display in the user's weight unit label, as everywhere else.

> **"What it beat"** is the best earlier set at the same weight when there is one (135 × 5 → 135 × 6); otherwise the heaviest earlier set (135 × 5 → 140 × 3).

---

## Acceptance Criteria

1. Detection
   a. Given Bench Press history 115 × 8 and 135 × 5, when the user logs 135 × 6, 140 × 3, 115 × 9, or 120 × 8, then each is a record; when the user logs 130 × 5 or 115 × 8, then it is not.
   b. Given Push-Ups with a best of 15 reps, when the user logs 16, then it is a record; when the user logs 15, then it is not.
   c. Given an exercise never logged before, when the user finishes its first session, then no record shows for it.
   d. Given a session with a record, when the user deletes that session, then the record is gone from the Records card.
   e. Given Goblet Squat swapped in for Leg Press, when the user logs a Goblet Squat set heavier than any earlier Goblet Squat set, then it is a Goblet Squat record, whatever Leg Press weighed.
2. Completion screen
   a. Given a session with records on Bench Press at 135 × 6 and 140 × 3, when the result screen shows, then New bests has one line for Bench Press with its best set.
   b. Given a session with no record, when the result screen shows, then there is no New bests section.
3. Insights — Records card
   a. Given records in September and October, when the user picks September, then the card lists only September's records, newest first.
   b. Given the 135 × 6 record, when the user reads its line, then it reads "Sep 18 · Bench Press · 135 × 6 (was 135 × 5)".
   c. Given a range with no record, when the card shows, then it shows its empty state; given the card hidden in Settings, then it does not show.
4. Units
   a. Given an item in kg, when its record shows, then the weight reads in kg.

---

## Tests

- **The rule:** a pure function, with the six examples above, a bodyweight item, and a first session. A wrong rule shows false records, and a user cannot see why by using the app.

---

## Out of Scope

- A "Best: 135 × 6" hint on the logging screen during a session.
- All-time bests table ("what's my best bench, ever?").
- Records for activities, baselines, or time-based items.

---

## Related Docs

- [Session lifecycle](../../architecture/session-lifecycle.md)
- [Insights](../../architecture/insights.md)
- [US-052 — One Workout Section](./US-052-one-workout-section.md)
- [US-054 — This Month Card](./US-054-this-month-card.md)
- [US-033 — Goal Progression Plans](../v1.9.0/US-033-goal-progression-plans.md) — why weight × reps, not 1RM
