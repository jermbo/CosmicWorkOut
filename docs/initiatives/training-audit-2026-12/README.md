[Wiki](../../README.md) › [Maintenance](../../README.md) › Training Audit — December 2026

# Training Audit — December 2026

> A check of the six built-in plans and the 72 built-in exercises against published exercise guidelines.
> Goal: the app gives **sound general advice**, not expert coaching, and the docs cite where that advice comes from.
>
> **Status:** all seven fixes **done** on 2026-12-10, then a [second round](#second-round--devils-advocate) after a critical review. See [What changed](#what-changed). Parts 1–4 record the state _before_ the fixes.
>
> Date: 2026-12-10 · Reviewed: `src/lib/db/seeds/strength-programs.ts`, `src/lib/db/seeds/strength-exercises.ts` on `feature/1.14.0`

---

## TL;DR

1. **The beginner plans are mostly sound.** Beginner 101 and 103 earn a B. Beginner 102 earns a C: it has too little back work, too much arm work, and no hip hinge.
2. **The intermediate plans fail as single plans.** Each one trains only one region: push, pull, or legs. The app runs [one plan at a time](../../architecture/workout.md), so someone on Intermediate 101 trains no legs and no back for four weeks. Every source asks for **all major muscle groups, at least twice a week**. Each one earns a D.
3. **No plan says how to progress.** The four weeks are identical, and nothing tells you when to add weight. ACSM gives a simple rule: add 2–10% when you beat the top of your rep target by 1–2 reps.
4. **The exercises are real.** All 72 are standard movements. But the `cue` field is a description ("King of compound lifts"), not a form cue. One entry is wrong (Pendlay row), and several difficulty tags disagree with the plans that use them.

---

## Part 1 — My rubric and grades

Five criteria, each scored 0–4. The grade is the average, read like a GPA: **A** 3.5+, **B** 2.5–3.4, **C** 1.5–2.4, **D** 0.5–1.4, **F** below 0.5.

| #   | Criterion           | 4 looks like                                                                                                      |
| --- | ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 1   | Balance             | Every movement pattern each week: squat, hinge, horizontal push and pull, vertical push and pull, core            |
| 2   | Frequency           | Every major muscle group trained 2+ times a week                                                                  |
| 3   | Volume and reps     | Sets and reps fit the level, no muscle is skipped or buried, and the session fits the stated time                 |
| 4   | Level fit           | The exercises suit the level (technical demand, and the catalog's own difficulty tag)                             |
| 5   | Order and structure | Big compound lifts first, no needless repeats, and the plan tells you how to progress (this is capped at 2 today) |

| Plan             | Balance | Freq. | Volume | Level | Order | Avg | Grade |
| ---------------- | ------- | ----- | ------ | ----- | ----- | --- | ----- |
| Beginner 101     | 2       | 4     | 4      | 4     | 2     | 3.2 | **B** |
| Beginner 102     | 2       | 3     | 2      | 2     | 1     | 2.0 | **C** |
| Beginner 103     | 4       | 4     | 3      | 2     | 2     | 3.0 | **B** |
| Intermediate 101 | 0       | 1     | 1      | 3     | 2     | 1.4 | **D** |
| Intermediate 102 | 0       | 1     | 1      | 3     | 1     | 1.2 | **D** |
| Intermediate 103 | 0       | 1     | 1      | 3     | 2     | 1.4 | **D** |

### Why each grade

- **Beginner 101 (B).** A good machine-based start with 10–12 reps, which is the textbook beginner range. It is missing two patterns: a **hip hinge** and a **vertical press** (nothing goes overhead). Day C opens with leg extension, an isolation move, and has leg curl as well as Day A.
- **Beginner 102 (C).** It has one row in the whole week (cable row on Day A), and the pullover is the only other back move. It has **six arm exercises** a week. There is no hinge. Day C does curls and dips before lunges, which is backwards. Bulgarian split squat, Arnold press, and parallel-bar dips are hard for a second-month lifter.
- **Beginner 103 (B).** The best-built plan. It covers every pattern, puts compounds first, and hits legs and back three times a week. Its weak spots: the squat comes only once a week, and it uses chin-ups at 3 × 6 and deadlift at 4 × 5, which many true beginners can't do yet. The catalog tags the deadlift "advanced".
- **Intermediate 101 / 102 / 103 (D).** Each plan is one day of a push/pull/legs split, run three times a week. The lifts and their order are fine. But taken alone, 101 gives the chest about **27 sets a week** and the legs **zero**. 103 gives the legs about **50 sets** and the upper body **zero**. 102 also ends Day C with chin-ups after preacher curls, so the biceps are tired before the bigger lift.

---

## Part 2 — What the sources say

| Source                                                                                                                                                                                                                                        | What we use from it                                                                                                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ACSM 2026.** Currier, Phillips et al. _Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults_. MSSE 58(4):851–872. [PMC12965823](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823) | ≥2 sessions a week; 2–3 sets per exercise, done at the start of the session; ≥10 sets per muscle a week for growth; heavy loads (≥80% 1RM) for strength. Machines vs free weights, training to failure, and complex periodization made no consistent difference. Its evidence is mostly from novices. |
| **ACSM 2009.** Ratamess et al. _Progression Models in Resistance Training for Healthy Adults_. MSSE 41(3):687–708. [PubMed 19204579](https://pubmed.ncbi.nlm.nih.gov/19204579/)                                                               | Novices: 2–3 days a week and an 8–12 rep max. Intermediates: 3–4 days a week. Progress: add 2–10% load when you do 1–2 reps more than the target. (Superseded by ACSM 2026 for most points. We keep it for the level-specific numbers.)                                                               |
| **WHO 2020.** _Guidelines on Physical Activity and Sedentary Behaviour_. [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK566048/)                                                                                                      | Adults: strength work for **all major muscle groups** on 2+ days a week. Adults over 65: 3+ days that include balance work.                                                                                                                                                                           |
| **US HHS 2018.** _Physical Activity Guidelines for Americans_, 2nd ed. [Executive summary](https://health.gov/sites/default/files/2019-10/PAG_ExecutiveSummary.pdf)                                                                           | The same rule: all major muscle groups, 2+ days a week, at moderate intensity or higher.                                                                                                                                                                                                              |
| **NSCA.** _Essentials of Personal Training_ (excerpt, [Human Kinetics](https://canada.humankinetics.com/blogs/excerpt/strength-training-program-essentials))                                                                                  | Beginners 2–3 days a week, intermediates 3–4, advanced 4–6.                                                                                                                                                                                                                                           |
| **Schoenfeld, Ogborn, Krieger 2016.** Sports Med 46:1689–1697. [PubMed 27102172](https://pubmed.ncbi.nlm.nih.gov/27102172/)                                                                                                                   | Training a muscle twice a week beat once a week. Later work says this is mostly about total weekly sets, which still argues against 0× a week.                                                                                                                                                        |
| **Exercise references:** [ACE Exercise Library](https://www.acefitness.org/resources/everyone/exercise-library/), [ExRx.net directory](https://exrx.net/Lists/Directory)                                                                      | Where to check that an exercise is real and how it is done, for form cues.                                                                                                                                                                                                                            |

### The source rubric

Seven checks drawn from the table above. Each is **✅ meets**, **◐ partly meets**, or **❌ misses**.

| #   | Check                                                                  | Source              |
| --- | ---------------------------------------------------------------------- | ------------------- |
| S1  | Sessions a week fit the level (beginner 2–3, intermediate 3–4)         | ACSM 2009, NSCA     |
| S2  | All major muscle groups, each 2+ times a week                          | WHO, HHS, ACSM 2026 |
| S3  | 2–3 sets per exercise; about 10+ weekly sets per muscle, none buried   | ACSM 2026           |
| S4  | Reps fit the level: beginners 8–12; heavy main lifts for intermediates | ACSM 2009, 2026     |
| S5  | Multi-joint lifts first in the session                                 | ACSM 2009, 2026     |
| S6  | A simple progression rule                                              | ACSM 2009           |
| S7  | Any equipment is fine: machines, free weights, bodyweight              | ACSM 2026           |

## Part 3 — Our plans against the sources

| Check | Beg 101 | Beg 102 | Beg 103 | Int 101 | Int 102 | Int 103 |
| ----- | ------- | ------- | ------- | ------- | ------- | ------- |
| S1    | ✅      | ✅      | ✅      | ✅      | ✅      | ✅      |
| S2    | ✅      | ◐       | ✅      | ❌      | ❌      | ❌      |
| S3    | ✅      | ◐       | ✅      | ❌      | ❌      | ❌      |
| S4    | ✅      | ✅      | ◐       | ✅      | ✅      | ✅      |
| S5    | ◐       | ❌      | ✅      | ✅      | ◐       | ✅      |
| S6    | ❌      | ❌      | ❌      | ❌      | ❌      | ❌      |
| S7    | ✅      | ✅      | ✅      | ✅      | ✅      | ✅      |

**The sources back the beginner design.** Three days a week, 3 sets, 8–12 reps, and starting on machines (ACSM 2026 found no difference between machines and free weights) are all supported. **The intermediate plans break the one rule that every source shares.** Their exercise choices are fine. Their layout is the problem.

---

## Part 4 — The exercise library

All 72 entries are standard, recognized exercises. The issues:

1. **Cues are not form cues.** The page [Item library](../../architecture/item-library.md) says a cue is shown during a session, but today's cues are descriptions, such as "Fundamental lower body pattern; high or low bar variation". A form cue tells you what to do, for example "Brace, sit between your hips, knees track over toes". This applies to all 72 entries.
2. **The Pendlay row is wrong.** Its cue calls it a "chest-supported version of bent-over row", and its equipment lists a bench. A Pendlay row starts each rep from the floor, with the torso about flat and no support.
3. **Difficulty tags disagree with the plans:**
   - Dumbbell bench press is tagged `intermediate`, which is high. It is a common beginner lift.
   - Tricep dips (on parallel bars) are tagged `beginner`, which is low. The bench dip is the beginner version.
   - Barbell deadlift is tagged `advanced` but is used in Beginner 103. Most coached beginner programs teach it, so `intermediate` fits better.
   - Chin-ups are tagged `intermediate` but used at 3 × 6 in Beginner 103.
   - Intermediate plans use four `advanced` items: weighted dips, front squat, Nordic curl, and ab wheel.
4. **Chin-ups are filed under Biceps.** Most references file them under Back.
5. **Beginner gaps.** The catalog has no easy hinge (dumbbell RDL, kettlebell deadlift, back extension, glute bridge), no machine chest press, no machine shoulder press, no assisted pull-up, no bench dip, no step-up, and no dead bug or bird dog. This is why Beginner 101 and 102 can't fill their missing patterns.

---

## Proposed fixes

All seven were approved and done. See [What changed](#what-changed).

| #   | Change                                                                                                                                                                                                                                                                        | Effort |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | **Rebuild the intermediate plans as full-body plans.** Keep their themes as the emphasis (101 upper-push focus, 102 pull and hinge focus, 103 leg focus), but have each day hit all the major groups. Option: add one "Push / Pull / Legs" plan built from today's best days. | Medium |
| 2   | **Add the beginner items** listed in Part 4.5, then give Beginner 101 a hinge and an overhead press, and give Beginner 102 a second row, a pulldown, and a dumbbell RDL in place of two arm moves.                                                                            | Small  |
| 3   | **Fix the order** in Beginner 101 Day C, Beginner 102 Day C, and Intermediate 102 Day C, so that compound lifts come first.                                                                                                                                                   | Small  |
| 4   | **Fix the catalog data**: the Pendlay row, the difficulty tags, and chin-ups under Back.                                                                                                                                                                                      | Small  |
| 5   | **Write a progression line** into each plan description: "When you hit the top of the reps on every set, add the smallest weight step next time."                                                                                                                             | Small  |
| 6   | **Rewrite the 72 cues** as one-line form cues, checked against ACE and ExRx.                                                                                                                                                                                                  | Medium |
| 7   | **Add a permanent page**, `docs/architecture/training-guidelines.md`, with the sources and the rubric, and link it from [Built-in templates](../../architecture/built-in-templates.md).                                                                                       | Small  |

A note on what we can't claim: these sources describe **healthy adults**. The app should keep saying it gives general guidance and is not medical advice.

---

## What changed

1. **Intermediate plans are full body.** Each day trains the whole body. The theme says which lifts lead: 101 pressing, 102 pulling and deadlifts, 103 squats and hinges. Weighted dips, weighted pull-ups, Nordic curls, and the ab wheel left the templates. They stay in the library.
2. **12 new beginner items:** machine chest press, machine shoulder press, one-arm dumbbell row, assisted pull-up, back extension, bench dip, dumbbell RDL, kettlebell deadlift, glute bridge, dumbbell step-up, dead bug, and bird dog. That makes 84 exercises in all.
3. **The beginner plans fill their gaps.** Beginner 101 gains a hinge (kettlebell deadlift, glute bridge) and an overhead press (machine). Beginner 102 gets three rows or pulldowns a week, a dumbbell RDL, three arm moves instead of six, and only beginner items. Beginner 103 drops to 3 sets, swaps chin-ups for assisted pull-ups, and adds a second leg day (leg press).
4. **Order:** each day opens with a compound lift.
5. **Catalog data:** the Pendlay row is fixed, chin-ups moved to Back, and six levels changed: dumbbell bench, incline dumbbell bench, and dumbbell overhead press to `beginner`; tricep dips, deadlift, and front squat to `intermediate`.
6. **All 72 old cues are now form cues**, and the 12 new items have them too.
7. **New page:** [Training guidelines](../../architecture/training-guidelines.md) holds the sources and the checks. Every plan description ends with the progression rule.

### Grades after the fixes

The same rubric as Part 1, applied by the same reviewer. A check by a qualified coach would still be worth doing.

| Plan             | Balance | Freq. | Volume | Level | Order | Avg | Grade |
| ---------------- | ------- | ----- | ------ | ----- | ----- | --- | ----- |
| Beginner 101     | 4       | 4     | 4      | 4     | 4     | 4.0 | **A** |
| Beginner 102     | 4       | 4     | 4      | 4     | 4     | 4.0 | **A** |
| Beginner 103     | 4       | 4     | 4      | 4     | 4     | 4.0 | **A** |
| Intermediate 101 | 4       | 4     | 3      | 4     | 4     | 3.8 | **A** |
| Intermediate 102 | 4       | 4     | 3      | 4     | 4     | 3.8 | **A** |
| Intermediate 103 | 4       | 4     | 3      | 4     | 4     | 3.8 | **A** |

The intermediate plans lose a point on volume on purpose. Each one puts its focus area at 20+ weekly sets and leaves the other areas nearer 6–10. That meets the twice-a-week rule but stays under ACSM's 10-set mark for growth in those areas.

---

## Second round — devil's advocate

A critical review of the rebuilt plans found that the structure was right but the coaching around it was thin. The grades above are the reviewer grading their own work, so "A" was generous. A fair grade was B+. Four gaps were fixed:

1. **No safety note.** The app said nothing about health for workouts. A one-time "Before you start" note now shows before the first session on a device: general guidance only, not medical advice, check with a doctor first if you have a health condition, warm up, pick the weight, progress slowly, stop if you feel pain.
2. **No effort or warm-up guidance.** The note covers both. Every plan description now says "Pick a weight that leaves 2–3 reps in the tank", and the first weighted exercise of a session says "Warm up: 1–2 light sets first".
3. **Fixed reps.** Every template now uses a range, such as `8-12`, so you add reps first and weight second. The progression line says "reaches the top of its range".
4. **No rest times, and guessed session lengths.** Each exercise now shows a rest time, and the session length is worked out from the sets, reps, and rest. See [Training guidelines](../../architecture/training-guidelines.md#what-a-session-shows). The review guessed that an intermediate day takes 65–70 minutes. The worked-out number is 50–60.

Still open from that review:

- No demo links for hard lifts. A one-line cue can't teach a deadlift.
- Every plan needs a full gym. There is no home plan.
- Four weeks a plan may be too short for beginners, who keep progressing on the same lifts for months.
- Older adults, injuries, and pregnancy are covered only by the note.
- A qualified coach has not checked the plans.
