---
name: Insights
description: 'What the Insights tab shows: seven cards for the trackers that are on, one date range for all charts, and how you hide a chart.'
altitude: part
tags:
  - insights
  - charts
parent: ../README.md
---

[Wiki](../README.md) / Insights

# Insights

Insights is where you look back. Logging tells you about today; Insights tells you about the month. It is always on, and it shows the charts of each tracker that is on.

## One range for all charts

A bar at the top picks the date range: This week, Last 7d, MTD (month to date), YTD (year to date), or Custom. Every chart uses the same range, so you compare like with like. A day chart keeps about seven days on the screen of a phone; a longer range scrolls sideways, as [chart scrolling](chart-scrolling.md) tells.

## The charts

| Chart                  | It answers                                                         | Shows while                   |
| ---------------------- | ------------------------------------------------------------------ | ----------------------------- |
| Mood vs Habits         | Does mood follow coffee and water?                                 | Habits                        |
| All Habits             | Which habits did I log each day? Tap one for its weeks             | Habits                        |
| This Week vs Last Week | Am I ahead of the same days last week?                             | Habits, Baselines, or Workout |
| Weekly Volume          | How much weight did I lift each week?                              | Workout                       |
| Records                | Which bests did I set, and what did each one beat?                 | Workout                       |
| Activity Mix           | What kinds of activity did I do?                                   | Activity log                  |
| Health Summary         | Where do my weight and blood pressure stand, and how do they move? | Health metrics                |

Health Summary is one card for both health metrics, with three views of blood pressure. The [Health card](health-card.md) page tells how it works.

Activity Mix has one slice for each of your activity types, named after it, so Mowing is its own slice and not part of Other. A hidden type has no slice; its entries still count everywhere else. The [Activity log](activity-log.md) page tells how the list of types is made.

Records lists the personal records set in the range, newest first, one line for each exercise of a session: "Sep 18 · Bench Press · 135 lb × 6 (was 135 lb × 5)". A set is a best when no earlier set of the same exercise was at least as heavy and had at least as many reps; a bodyweight or band set when it has more reps than ever. The first session of an exercise sets the starting point and shows no best, and timed holds have none. "Was" is the best earlier set at the same weight, or else the heaviest earlier set. Bests are worked out from the saved sessions each time, so an edit or a delete changes them, and there is nothing extra to store or back up. Bests are kept by exercise, so one that came in by a swap has its own. With no best in the range, the card says so.

These seven cards are the ones that use showed to be helpful; trial charts that did not help were removed. A chart can carry an "Experimental" label while it is on trial, and none does now.

## Layout

The cards fit the space with no breakpoints. Each card asks for a width and grows to fill its row, so a row never has a gap. All Habits and Health Summary take a full row. This Week vs Last Week asks for about 30rem, and the others ask for about 20rem. Cards in one row have the same height. On a phone every card takes a full row.

## Hide a chart

Each chart has a menu, ⋯, with **Hide chart**. Settings → Insights has a switch for each chart, to bring it back. A new chart is visible by default. If you hide every chart, the page says so and links to Settings, so it never looks empty by mistake.

## Colours

Each chart uses the colour of its part from the [design system](design-system.md): Weekly Volume is blue, and the Health card is yellow, apart from its blood-pressure zones. A habit chart uses the colour of each habit, and Mood uses its good and bad colours.

### Example

You select MTD on 20 November. Weekly Volume shows three weeks of bars. All Habits shows 20 columns, and you scroll left to see the first days of the month. You hide Mood vs Habits, because you do not drink coffee; it no longer shows, until you turn it on in Settings.

## Further reading

- [What each toggle hides](toggle-surfaces.md): the exact chart list for each toggle.
- [Logging date](logging-date.md): how you fix a gap that a chart shows.
