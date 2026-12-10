---
name: Home plan — spec
description: 'A built-in beginner plan that needs only a pair of dumbbells and the floor.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Home plan › Spec

# Spec: Home plan

**Story:** [US-079](../../features/v1.14.0/US-079-home-plan.md), planned for v1.14.0 (part 2).

## The problem

All six [built-in templates](../../architecture/built-in-templates.md) need a gym: machines, cables, a barbell, or at least a bench. Many people start at home with a pair of dumbbells. Today they must build a plan by hand, with no help on what makes a sound week. The [training audit](../training-audit-2026-12/README.md) listed this as an open item.

## The solution

A seventh template, **Home 101**, for a beginner with a pair of adjustable dumbbells and some floor space. No bench, no bar, no machine. It follows the same shape as the other beginner plans: 3 days a week, 4 weeks, full body each day, with the same rep ranges and the same progression line in its description.

Two new items fill the gaps, since every chest press and row in the library needs a bench:

| New item         | Body part | Kind     | Equipment | Default        |
| ---------------- | --------- | -------- | --------- | -------------- |
| DB Floor Press   | Chest     | Compound | Dumbbells | 3 × 10, step 5 |
| DB Bent-Over Row | Back      | Compound | Dumbbells | 3 × 10, step 5 |

## The draft plan

| Day | Exercises (sets × reps)                                                                                                                                     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Goblet Squat 3 × 8-12 · DB Floor Press 3 × 8-12 · DB Bent-Over Row 3 × 8-12 · DB RDL 3 × 8-12 · Lateral Raise 3 × 10-15 · Plank 3 × 30 s                    |
| B   | Reverse Lunge 3 × 8-12 ea · Push-Ups 3 × 6-10 · DB Bent-Over Row 3 × 8-12 · Glute Bridge 3 × 10-15 · DB Curl 3 × 8-12 · Dead Bug 3 × 8 ea                   |
| C   | DB RDL 3 × 8-12 · DB Overhead Press 3 × 8-12 · DB Floor Press 3 × 8-12 · Split Squat 3 × 8-12 ea · Bent-Over Reverse Fly 3 × 10-15 · Side Plank 3 × 20 s ea |

Chest, back, and legs are each trained on at least 2 days. Every item is beginner level.

## In scope

1. The two new items, with a one-line form cue each, as the [working agreement](../../standards/working-agreement.md) asks
2. The template **Home 101**, with the id `st-home-101`
3. It passes the six checks of the [training guidelines](../../architecture/training-guidelines.md)
4. Its session time is worked out like the others

## Out of scope

1. A bodyweight-only plan with no dumbbells. A pull movement needs at least a weight or a bar
2. Band exercises. Bands vary too much to give a weight step
3. A filter for templates by equipment
4. A vertical pull, such as a pull-up. It needs a bar, so the plan uses rows only. Decided: this is fine for a first home plan

## Open questions

1. Is "Home 101" the right name, or "Beginner Home"?

## What changes in the system

| Page                                                           | The change                       |
| -------------------------------------------------------------- | -------------------------------- |
| [Built-in templates](../../architecture/built-in-templates.md) | A new row in the templates table |
| [Item library](../../architecture/item-library.md)             | Two new items                    |

**Stored data.** Seed data only. Built-in content is written again on each start, so no schema upgrade.

## How you test it

| Scope | How you know that it works                                                              |
| ----- | --------------------------------------------------------------------------------------- |
| 1     | The library lists DB Floor Press and DB Bent-Over Row, each with a cue                  |
| 2     | The template list shows Home 101; Activate starts it                                    |
| 3     | The check script from the audit passes: items exist, all beginner, muscles twice a week |
| 4     | Today shows a time of about 45 minutes                                                  |

**Worth an automatic test:** none new. The seed checks of the audit cover it.
