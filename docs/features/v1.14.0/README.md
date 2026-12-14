[Wiki](../../README.md) › [Features](../README.md) › v1.14.0

# v1.14.0 — Year rituals, training helpers, and a safer backup

> **Status:** Built — waiting on hands-on testing. All thirteen stories (US-069 to US-080, and US-053) are checked with unit tests, type check, and docs:links.

Two parts ship in this release.

**Part 1 — Year rituals.** Seasonal Year wrap and Year audit, with a More flyout so Year and Settings have a home without crowding the bottom bar. Scope: [Year rituals spec](../../initiatives/year-rituals/spec.md) (initiative [home](../../initiatives/year-rituals/README.md)). Reasons: [decision log](../../initiatives/year-rituals/decision-log.md). Words: [glossary](../../initiatives/year-rituals/glossary.md).

**Part 2 — Training helpers and a safer backup.** Helpers for the session (rest timer, swap, overload suggestions, an early-finish question), personal records, a home plan, a template preview, and a reminder to back up. They came from a review of what the app was missing after the [training audit](../../initiatives/training-audit-2026-12/README.md). Each story has a spec in `initiatives/`, linked from its story.

---

## Stories

### Part 1 — Year rituals

| Story                                          | Title                               | Persona            | Depends on     | Status                              |
| ---------------------------------------------- | ----------------------------------- | ------------------ | -------------- | ----------------------------------- |
| [US-069](./US-069-more-flyout.md)              | More Flyout                         | Fitness user       | —              | Built — waiting on hands-on testing |
| [US-070](./US-070-year-home-and-wrap.md)       | Year Home and Year Wrap             | Fitness user       | US-069         | Built — waiting on hands-on testing |
| [US-071](./US-071-year-audit-and-keep-this.md) | Year Audit and Keep This            | Growth-minded user | US-070         | Built — waiting on hands-on testing |
| [US-072](./US-072-year-audits-backup.md)       | Year Audits in Backups and Clearing | Fitness user       | US-071         | Built — waiting on hands-on testing |
| [US-073](./US-073-seasonal-mascot-nudges.md)   | Seasonal Mascot Nudges              | Growth-minded user | US-070, US-071 | Built — waiting on hands-on testing |

### Part 2 — Training helpers and a safer backup

| Story                                           | Title                   | Persona      | Depends on | Status                              |
| ----------------------------------------------- | ----------------------- | ------------ | ---------- | ----------------------------------- |
| [US-074](./US-074-confirm-early-finish.md)      | Confirm an Early Finish | Fitness user | —          | Built — waiting on hands-on testing |
| [US-075](./US-075-rest-timer.md)                | Rest Timer              | Fitness user | —          | Built — waiting on hands-on testing |
| [US-076](./US-076-overload-suggestions.md)      | Overload Suggestions    | Fitness user | —          | Built — waiting on hands-on testing |
| [US-077](./US-077-exercise-swap.md)             | Exercise Swap           | Fitness user | —          | Built — waiting on hands-on testing |
| [US-078](./US-078-template-preview.md)          | Template Preview        | Fitness user | —          | Built — waiting on hands-on testing |
| [US-079](./US-079-home-plan.md)                 | Home Plan               | Fitness user | —          | Built — waiting on hands-on testing |
| [US-080](./US-080-backup-reminder.md)           | Backup Reminder         | Fitness user | —          | Built — waiting on hands-on testing |
| [US-053](../v1.10.0/US-053-personal-records.md) | Personal Records        | Fitness user | —          | Built — waiting on hands-on testing |

US-053 was written in v1.10.0 and keeps its page there.

## Steps of the work

The stories of one step can be built at the same time. Each story changes its architecture pages before its code, per the [user story standards](../../standards/user-story-standards.md#the-page-comes-first).

### Part 1

1. US-069
2. US-070
3. US-071
4. US-072, US-073

### Part 2

1. US-074, US-079, US-080 — small, and each touches its own part of the app
2. US-075, US-078 — the session footer and the template picker
3. US-076 — the exercise card
4. US-077 — the exercise card again, so after US-076
5. US-053 — last, so it can be checked with swapped exercises

## Architecture pages to change

### Part 1

- [Navigation](../../architecture/navigation.md) — More tab and flyout; Settings leaves the bottom bar
- [Routes](../../architecture/routes.md) — Year home, wrap, and audit addresses
- [Year rituals](../../architecture/year-rituals.md) (new) — Year home, wrap, audit, Keep this, seasonal windows
- [Mascot](../../architecture/mascot.md) — seasonal actions and nudge vs daily welcome
- [Settings](../../architecture/settings.md) — reached from More
- [Data and backup](../../architecture/data-and-backup.md), [File backup](../../architecture/file-backup.md), [QR backup](../../architecture/qr-backup.md) — kept audits travel
- [Data clearing](../../architecture/data-clearing.md) — clear path for Year audit records
- [IndexedDB stores](../../architecture/indexeddb-stores.md), [Schema upgrades](../../architecture/schema-upgrades.md) — store for kept audits
- [Local storage keys](../../architecture/local-storage-keys.md) — seasonal opened flags
- [Glossary](../../glossary.md) — Year wrap, Year audit, Keep this, More, Year home
- [Debug data](../../architecture/debug-data.md) — enough history for a full calendar year wrap, if missing

### Part 2

- [Session lifecycle](../../architecture/session-lifecycle.md) — early-finish question, timer end time, swaps, New bests
- [Set logging](../../architecture/set-logging.md) — rest timer, overload suggestion, swap
- [Workout records](../../architecture/workout-records.md) — timer end time and swaps on the session in progress
- [Settings object](../../architecture/settings-object.md) — rest timer, overload suggestions, reminder gap
- [Built-in templates](../../architecture/built-in-templates.md) — Home 101, template level, preview
- [Item library](../../architecture/item-library.md) — two new items, the rule for a similar exercise
- [Insights](../../architecture/insights.md) — Records card
- [Data and backup](../../architecture/data-and-backup.md), [Local storage keys](../../architecture/local-storage-keys.md), [Overview screen](../../architecture/overview-screen.md) — backup reminder
