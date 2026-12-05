[Wiki](../../README.md) › [Features](../README.md) › v1.14.0

# v1.14.0 — Year rituals

> **Status:** Built — waiting on hands-on testing. All five stories (US-069 to US-073) are checked with unit tests (186), type check, and docs:links.

Seasonal Year wrap and Year audit, with a More flyout so Year and Settings have a home without crowding the bottom bar.

Scope: [Year rituals spec](../../initiatives/year-rituals/spec.md) (initiative [home](../../initiatives/year-rituals/README.md)). Reasons: [decision log](../../initiatives/year-rituals/decision-log.md). Words: [glossary](../../initiatives/year-rituals/glossary.md).

---

## Stories

| Story                                          | Title                               | Persona            | Depends on     | Status |
| ---------------------------------------------- | ----------------------------------- | ------------------ | -------------- | ------ |
| [US-069](./US-069-more-flyout.md)              | More Flyout                         | Fitness user       | —              | Built — waiting on hands-on testing |
| [US-070](./US-070-year-home-and-wrap.md)       | Year Home and Year Wrap             | Fitness user       | US-069         | Built — waiting on hands-on testing |
| [US-071](./US-071-year-audit-and-keep-this.md) | Year Audit and Keep This            | Growth-minded user | US-070         | Built — waiting on hands-on testing |
| [US-072](./US-072-year-audits-backup.md)       | Year Audits in Backups and Clearing | Fitness user       | US-071         | Built — waiting on hands-on testing |
| [US-073](./US-073-seasonal-mascot-nudges.md)   | Seasonal Mascot Nudges              | Growth-minded user | US-070, US-071 | Built — waiting on hands-on testing |

## Steps of the work

The stories of one step can be built at the same time.

1. US-069
2. US-070
3. US-071
4. US-072, US-073

Each story changes its architecture pages before its code, per the [user story standards](../../standards/user-story-standards.md#the-page-comes-first). US-070 writes the new Year rituals architecture page.

## Architecture pages to change

- [Navigation](../../architecture/navigation.md) — More tab and flyout; Settings leaves the bottom bar
- [Routes](../../architecture/routes.md) — Year home, wrap, and audit addresses
- Year rituals (new) — Year home, wrap, audit, Keep this, seasonal windows
- [Mascot](../../architecture/mascot.md) — seasonal actions and nudge vs daily welcome
- [Settings](../../architecture/settings.md) — reached from More
- [Data and backup](../../architecture/data-and-backup.md), [File backup](../../architecture/file-backup.md), [QR backup](../../architecture/qr-backup.md) — kept audits travel
- [Data clearing](../../architecture/data-clearing.md) — clear path for Year audit records
- [IndexedDB stores](../../architecture/indexeddb-stores.md), [Schema upgrades](../../architecture/schema-upgrades.md) — store for kept audits
- [Local storage keys](../../architecture/local-storage-keys.md) — seasonal opened flags
- [Glossary](../../glossary.md) — Year wrap, Year audit, Keep this, More, Year home
- [Debug data](../../architecture/debug-data.md) — enough history for a full calendar year wrap, if missing
