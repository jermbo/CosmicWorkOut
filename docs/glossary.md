---
name: Glossary
description: 'The one word for each thing in Cosmic Workout, and the test that sorts a new movement type.'
altitude: overview
tags:
  - glossary
  - words
parent: README.md
---

[Wiki](README.md) / Glossary

# Glossary

Each page and each screen uses one word for one thing. This page gives that word. When a page uses a different word for a thing here, the page is wrong.

## Three ways to record movement

Each record of movement in the app is one of three kinds. A new idea does not get a new design; it goes into one of these kinds.

| Kind       | What it is                                      | How you log it                                  | Examples        |
| ---------- | ----------------------------------------------- | ----------------------------------------------- | --------------- |
| Structured | A multi-week plan that guides you, step by step | Start a session, work through the items, finish | Strength        |
| Quick-log  | A thing that you did and want on the record     | One short entry: type, duration, intensity      | Run, Pickleball |
| Habit      | A value that recurs each day                    | Tap a counter, a toggle, or the mood scale      | Water, Mood     |

## The test for a new movement type

Ask one question: do you want the app to guide you through a routine that repeats, or do you only want to record that you did it? A guided routine is a new Discipline, which is configuration and seed data. A record is a new activity type, which you add by typing its name once with Other. Pickleball is an activity type, and it cost no design work. Baselines and health metrics are not movement kinds; they are separate trackers.

## The words

| Word                 | Meaning                                                                                                              |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Discipline           | The configuration of one structured practice: its sections, metrics, and built-in content. Strength is the only one  |
| Section              | An ordered part of a routine. Strength has one section, the exercise list                                            |
| Metric               | In a Discipline, the rule for how you log an item: sets × reps × weight, a measured value, or done / not done        |
| Item                 | One movement, such as Bench Press. In Workout, prose and screens call a strength item an exercise                    |
| Category             | The body part of a strength item, such as Chest or Legs. The item library filters by it                              |
| Plan                 | Routines over a number of weeks that you follow in the Workout section. One plan is active at a time                 |
| Template             | A built-in plan. You start from a copy, so the template never changes                                                |
| Program              | The stored record of a plan. Use "plan" in prose; "program" names only the record                                    |
| Routine              | One training day of a plan, shown as Day A, B, or C                                                                  |
| Session              | One finished routine on one date, with what you logged                                                               |
| Active session       | A session in progress. It becomes a session when you finish                                                          |
| Goal                 | An optional target on a plan: one focus lift at a weight × reps                                                      |
| Focus lift           | The one exercise that a goal is about. It follows the progression blocks                                             |
| Supporting exercise  | Each other exercise in a plan with a goal. It climbs by its weight step each week                                    |
| Progression block    | Four weeks of a goal: build, build, peak, deload                                                                     |
| Personal record      | A best: a set that no earlier set of the same exercise matched in both weight and reps. Prose may say "best"         |
| Weight step          | The amount by which an item's weight goes up or down: 2.5, 5, or 10                                                  |
| Activity             | One quick-log entry: a type, a duration, and an intensity                                                            |
| Activity type        | One entry of your own list of types, such as Cardio or Mowing. Other with a new name adds one                        |
| Hidden activity type | A type that you hid: it leaves the picker and Activity Mix, and its entries stay                                     |
| Habit                | A daily value with a type, an optional daily goal, a unit, and a colour                                              |
| Mood                 | The protected habit on a scale of −5 to +5. It hides with Habits                                                     |
| Habit log            | One day's value for one habit                                                                                        |
| Baseline             | A daily floor that you set, with one or more baseline metrics                                                        |
| Baseline metric      | One measure of a baseline: a duration, a distance, or a count, with its floor                                        |
| Baseline log         | One entry toward a baseline. A day can have many                                                                     |
| Health metric        | A measurement that the app defines: weight or blood pressure                                                         |
| Health reading       | One logged measurement                                                                                               |
| Logging date         | The one date that every tracker reads and writes                                                                     |
| Feature toggle       | The switch that shows or hides one tracker. It never deletes data                                                    |
| Streak               | One for each tracker: the days or weeks in a row with a record. Today, or this week, only adds                       |
| More                 | The last tab of the bottom bar. It opens a flyout with a row for Year and a row for Settings                         |
| Year home            | The one place under More that lists the years that have a Year wrap, and the door to Year audit                      |
| Year wrap            | A slideshow look-back at one calendar year, built from your logs each time you open it. On the device only; no share |
| Year audit           | A guided walk through your habits, baselines, and workout goal, for this year. A helper: it enforces nothing         |
| Keep this            | The optional last step of Year audit. It saves a snapshot of the three steps, one for each calendar year             |
| Mascot               | The pixel star that is the face of the app: the icon, the Overview header, and the celebrations                      |
| Cosmic Workout       | The name of the app, as a person reads it: two words, a capital C and W. "Cosmic" is the label under the icon        |
| Fresh load           | The app starts from nothing: you closed it, or the phone dropped it. The only time the intro plays                   |
| Return               | The app comes back from the background with no new start. Nothing plays                                              |
| Intro                | The stamp of the name Cosmic Workout on a fresh load. Not the daily welcome, which is the star's                     |
| QR transfer          | The module that moves bytes from one screen to a camera as a loop of QR codes, for any app. QR backup runs on it     |
| Built-in             | Content that ships with the app and comes back on each start                                                         |
| Custom               | Content that you make. The app never changes it                                                                      |

The code and the stored data keep a few names that differ from these words. [Code names](architecture/code-names.md) maps each one to its word. Prose always uses the word on this page.

## Further reading

- [Workout](architecture/workout.md): plans, routines, and sessions in use.
- [Vision](vision.md): why a new movement type must be configuration.
