---
name: Year rituals
description: 'Year home, Year wrap, and Year audit: which years are listed, how the wrap is built from your logs, the audit steps, and what Keep this stores.'
altitude: part
tags:
  - year
  - wrap
  - audit
  - navigation
parent: navigation.md
---

[Wiki](../README.md) / [System](system.md) / [Navigation](navigation.md) / Year rituals

# Year rituals

Insights draws charts of a range, but a year is easier to feel as a story. **Year home** lists the years that you can look back on, **Year wrap** is a slideshow of one calendar year, and **Year audit** is a short guided think about the year ahead. You reach Year home from the Year row in the More flyout. The addresses are in [routes](routes.md), and the reasons are in the [decision log](../initiatives/year-rituals/decision-log.md).

## Year home lists years

A past year is listed when it has any record of a tracker that is on. The current year is listed only in December, from the 1st to the 31st, because that is the year ending. Years are listed newest first, and each row opens that year's Year wrap. Outside December the current year is not offered, so there is no mid-year wrap, and an address for it shows a short message instead of a slideshow.

## Year wrap is built when you open it

Nothing is stored. Each open reads the logs at that moment, so a session that you log tonight is in the count when you open the wrap again. The wrap tells what you logged in that year, for the trackers that are on. It is not a plan for next year. It has no share control, no export card, and no post.

You tap or press the right side to go on, the left side to go back, and Close to leave. A bar of segments at the top shows where you are. With reduced motion, the numbers show at once. On a phone the wrap is full-screen: the bottom bar and the peek star hide, so the slides use the whole viewport.

## How the slides are chosen

A slide shows only when its tracker is on and has data in that year. The order is fixed.

| Slide          | Shows while                            | What it tells                                                    |
| -------------- | -------------------------------------- | ---------------------------------------------------------------- |
| Hello          | Always                                 | The year and the days on which you logged something              |
| Workouts       | Workout on, one session or more        | Sessions, hours, and sets                                        |
| Biggest lift   | Workout on, a weighted set or volume   | The heaviest set, or the biggest session by volume               |
| Habits         | Habits on, one habit logged            | The days with a habit, and the habit that you kept most          |
| Activity mix   | Activity log on, one entry or more     | Entries, minutes, and the types that you did most                |
| Mood or streak | Mood logged; else a run of two or more | Your average mood, or your longest run of days or weeks in a row |
| Closing line   | Always                                 | One line from the star                                           |

## A thin year stays honest

A year with fewer than three days of logs is thin. It shows only Hello and the closing line, says how little was logged, and gives no totals. So a year with a single session never shows "1 workout" as a fake highlight.

### Example

On 5 December 2026, Workout and Habits are on. Year home lists 2026, and 2025 if it has logs. You open 2026: Hello says that you logged on 118 days, Workouts counts 41 sessions, Habits names Water as the habit that you kept most, Activity is off so it has no slide, and the star closes. You log one more session and open the wrap again: it says 42.

## Year audit is a guided helper

Year audit is its own flow, apart from Year wrap. Year home has a Year audit group above the wrap years. It has one row for this year, which runs at any time of year, and in December a row for the year ahead. A past year does not run, because today's habits, baselines, and plans are not that year's. The words on screen are "Year audit", never "resolutions" or "goals".

The flow has four steps, and each step has its own address query (`?step=habits`, `baselines`, `goal`, `keep`):

| Step         | You see                                            | You choose              | How you change it                                      |
| ------------ | -------------------------------------------------- | ----------------------- | ------------------------------------------------------ |
| Habits       | Your habits, with a daily goal where set           | Keep, Tweak, or Add     | Edit or Add on this screen (HabitForm)                 |
| Baselines    | Your baselines, with each metric and its floor     | Keep, Tweak, or Add     | Edit or Add on this screen (BaselineForm)              |
| Workout goal | The goal of the active plan, or that there is none | On track or Change; Set | The plan for Change, or New plan for Set (short wizard) |
| Keep this    | Your three choices                                 | Keep this, or leave     | —                                                      |

A step whose tracker is off offers its toggle on this screen. The audit enforces nothing: Overview and Insights never read it. Habit and baseline edits stick whether or not you keep the audit. The mood habit is not listed, because it is not one that you choose.

Your choices wait in memory while you open a plan wizard and come back. Starting the audit from Year home begins with a fresh set. Leaving the flow, or a reload, drops them, and nothing is stored.

## Keep this saves one snapshot a year

Keep this is the one thing that the audit stores. It writes a record to the `yearAudits` store, keyed by the calendar year, so a second Keep this for the same year replaces the first, and a different year adds a second record. The record is a snapshot of what the three steps showed and what you chose, and when you kept it. It is not a free-form note.

| Part        | What it holds                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------- |
| `year`      | The calendar year. It is the key                                                                              |
| `keptAt`    | The date and time of the last Keep this                                                                       |
| `habits`    | `choice` (keep, tweak, add) and `items`: each active habit's name, type, unit, and daily goal                 |
| `baselines` | `choice` and `items`: each active baseline's name and its metrics (name, measure, floor, unit, label)         |
| `goal`      | `choice` (set, on-track, change) and `current`: the active plan's name, focus lift, target, and unit, or none |

A step that you did not choose on is kept as the quiet one: keep for habits and baselines, and on-track for the goal (set when there is no plan).

Year home lists a kept audit in its own row, under the Year audit group, for any year that has one. The kept page is read-only. It reads the saved record and never the live trackers. So when you delete Water in Settings, the audit that you kept last year still says Water, and your live habits follow Settings. Opening Year audit again for the same year runs the flow, and keeping it again overwrites that year.

Kept audits travel with you. A [file backup](file-backup.md) and a [QR backup](qr-backup.md) carry the `yearAudits` store, and a restore brings each record back as it was. A backup from before Year audit has none, so the restore leaves you with no kept audits. In Settings › Data & backup, the **Year audits** row clears the kept audits and nothing else, and Clear everything clears them too. See [data clearing](data-clearing.md).

### Example

On 4 January 2027 you open Year home and tap the 2027 Year audit row. Habits lists Water; you tap Edit, set the daily goal to 5 cups in the sheet, and close it (the choice becomes Tweak). Baselines lists Daily 10; you keep it. The goal step shows Bench Press at 225 lb × 5; you choose On track. You tap Keep this, and Year home now has a row, "2027 kept audit". In June you run the audit again and keep it: there is still one 2027 record. You close the app on step two of a third run: nothing changes.

## Seasonal windows

The [star](mascot.md) points at both flows. From **1 to 31 December** it invites you to Year wrap for the year that is ending, and from **1 to 31 January** to Year audit for the new year. The wrap window is the same as the December rule for listing the current year; after it, the wrap stays openable from Year home. The audit can run at any time, so January is only when the star asks.

Each window has one flag on the device, the year that you opened, kept in `cwout:wrapOpened` and `cwout:auditOpened` ([keys](local-storage-keys.md)). Opening Year wrap for the ending year in December, or Year audit for the new year in January, sets it, however you got there. Until then the star nudges on every open; after, it is quiet for that season. Opening another year, or the audit in December, does not count. The flags are not in a backup.

## Further reading

- [Insights](insights.md): the charts of a range, apart from the wrap.
