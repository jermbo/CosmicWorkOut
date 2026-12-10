[Wiki](../../README.md) › [Features](../README.md) › v1.15.0

# v1.15.0 — Training helpers and a safer backup

> **Status:** Planned — stories written, nothing built.

Helpers for the session (rest timer, swap, overload suggestions, an early-finish question), personal records, a home plan, a template preview, and a reminder to back up. They came from a review of what the app was missing after the [training audit](../../initiatives/training-audit-2026-12/README.md).

Each story has a spec in `initiatives/`, linked from its story.

---

## Stories

| Story                                           | Title                   | Persona      | Depends on | Status    |
| ----------------------------------------------- | ----------------------- | ------------ | ---------- | --------- |
| [US-053](../v1.10.0/US-053-personal-records.md) | Personal Records        | Fitness user | —          | Not built |
| [US-074](./US-074-confirm-early-finish.md)      | Confirm an Early Finish | Fitness user | —          | Not built |
| [US-075](./US-075-rest-timer.md)                | Rest Timer              | Fitness user | —          | Not built |
| [US-076](./US-076-overload-suggestions.md)      | Overload Suggestions    | Fitness user | —          | Not built |
| [US-077](./US-077-exercise-swap.md)             | Exercise Swap           | Fitness user | —          | Not built |
| [US-078](./US-078-template-preview.md)          | Template Preview        | Fitness user | —          | Not built |
| [US-079](./US-079-home-plan.md)                 | Home Plan               | Fitness user | —          | Not built |
| [US-080](./US-080-backup-reminder.md)           | Backup Reminder         | Fitness user | —          | Not built |

## Steps of the work

The stories of one step can be built at the same time.

1. US-074, US-079, US-080 — small, and each touches its own part of the app
2. US-075, US-078 — the session footer and the template picker
3. US-076 — the exercise card
4. US-077 — the exercise card again, so after US-076
5. US-053 — last, so it can be checked with swapped exercises

Each story changes its architecture pages before its code, per the [user story standards](../../standards/user-story-standards.md#the-page-comes-first).

## Architecture pages to change

- [Session lifecycle](../../architecture/session-lifecycle.md) — early-finish question, timer end time, swaps, New bests
- [Set logging](../../architecture/set-logging.md) — rest timer, overload suggestion, swap
- [Workout records](../../architecture/workout-records.md) — timer end time and swaps on the session in progress
- [Settings object](../../architecture/settings-object.md) — rest timer, overload suggestions, reminder gap
- [Built-in templates](../../architecture/built-in-templates.md) — Home 101, template level, preview
- [Item library](../../architecture/item-library.md) — two new items, the rule for a similar exercise
- [Insights](../../architecture/insights.md) — Records card
- [Data and backup](../../architecture/data-and-backup.md), [Local storage keys](../../architecture/local-storage-keys.md), [Overview screen](../../architecture/overview-screen.md) — backup reminder
