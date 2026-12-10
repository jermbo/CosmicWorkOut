---
name: Training guidelines
description: 'The published sources that the built-in plans and exercises follow, and the checks that each template must pass.'
altitude: exact
tags:
  - workout
  - plans
  - sources
parent: built-in-templates.md
---

[Wiki](../README.md) / [Workout](workout.md) / [Built-in templates](built-in-templates.md) / Training guidelines

# Training guidelines

The app gives general strength advice to healthy adults. It is not medical or coaching advice. This page lists the sources behind the built-in plans, and the checks that a template must pass before it ships.

## The sources

| Source                                                                                                                                                                                                                                                    | What we take from it                                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ACSM 2026 position stand: Currier, Phillips et al., _Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults_, MSSE 58(4):851–872. [PMC12965823](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823) | 2+ sessions a week. 2–3 sets per exercise, done early in the session. About 10+ sets per muscle a week for growth. Machines, free weights, and bodyweight all work. Training to failure and complex periodization are not needed. |
| ACSM 2009 position stand: Ratamess et al., _Progression Models in Resistance Training for Healthy Adults_, MSSE 41(3):687–708. [PubMed 19204579](https://pubmed.ncbi.nlm.nih.gov/19204579/)                                                               | Novices train 2–3 days a week at an 8–12 rep max. Intermediates train 3–4 days a week. Add 2–10% load when you beat the target by 1–2 reps.                                                                                       |
| WHO 2020, _Guidelines on Physical Activity and Sedentary Behaviour_. [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK566048/)                                                                                                                      | Strength work for all major muscle groups, 2+ days a week.                                                                                                                                                                        |
| US HHS 2018, _Physical Activity Guidelines for Americans_, 2nd ed. [Executive summary](https://health.gov/sites/default/files/2019-10/PAG_ExecutiveSummary.pdf)                                                                                           | The same: all major muscle groups, 2+ days a week.                                                                                                                                                                                |
| NSCA, _Essentials of Personal Training_. [Excerpt](https://canada.humankinetics.com/blogs/excerpt/strength-training-program-essentials)                                                                                                                   | Beginners 2–3 days a week, intermediates 3–4.                                                                                                                                                                                     |
| Schoenfeld, Ogborn, Krieger 2016, Sports Med 46:1689–1697. [PubMed 27102172](https://pubmed.ncbi.nlm.nih.gov/27102172/)                                                                                                                                   | Each muscle twice a week beats once a week.                                                                                                                                                                                       |
| [ACE Exercise Library](https://www.acefitness.org/resources/everyone/exercise-library/), [ExRx.net](https://exrx.net/Lists/Directory)                                                                                                                     | How each exercise is done. We check form cues here.                                                                                                                                                                               |

## The checks for a template

1. **Every major area, twice a week.** Chest, back, and legs each get work on at least two of the three days, and each week has an overhead press and core work. A deadlift counts for legs and back.
2. **Every pattern, each week.** Squat or lunge, hinge, horizontal push and pull, vertical push and pull, and core.
3. **Sets and reps fit the level, as a range.** Beginner plans use 3 sets with ranges from 6–10 to 12–15 (5 for a deadlift). Intermediate plans open with a heavy main lift at 4–6 or 6–10, then 3–4 sets up to 12–15. A range, such as `8-12`, lets you add reps before you add weight.
4. **Exercises fit the level.** Beginner 101 and 102 use only `beginner` items. Beginner 103 adds the `intermediate` barbell lifts. No template uses an `advanced` item.
5. **Big lifts first.** Each day opens with a multi-joint lift, and no isolation move comes before a compound move that works the same muscle.
6. **Effort and progression.** Each description ends: "Pick a weight that leaves 2–3 reps in the tank. When every set reaches the top of its range, add one weight step next time." The session suggests that step when the last session earned it, so you do not have to remember the rule.

## What a session shows

**Before the first session** on a device, the app shows a note called "Before you start": this is general guidance and not medical advice, how to warm up, how heavy to go, how to progress, and when to stop. It shows once, when you tap **Got it, start**. **Not now** closes it, and it comes back next time.

**Each exercise** shows a rest time under its cue, and the [rest timer](set-logging.md#the-rest-timer) counts the middle of it after each set. The first exercise also says "Warm up: 1–2 light sets first" when it uses a weight.

| The exercise                                         | Rest    |
| ---------------------------------------------------- | ------- |
| A compound lift with a top target of 6 reps or fewer | 2–3 min |
| Any other compound lift                              | 1–2 min |
| An isolation, core, or timed exercise                | 60–90 s |

**The session time** on a template day is worked out, not typed in. It adds 5 minutes of warm-up, then for each exercise 1 minute to set up, 3 minutes of lighter sets before a heavy lift, and for each set about 3 seconds a rep plus the rest above. It rounds to the nearest 5 minutes. The code is in `src/lib/training/guidance.ts`.

## Further reading

- [Training audit, December 2026](../initiatives/training-audit-2026-12/README.md): how the templates were graded and changed.
- [Item library](item-library.md): what a form cue is.
