[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-072

# US-072 — Year Audits in Backups and Clearing

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** [US-071](./US-071-year-audit-and-keep-this.md) (kept Year audit records)
>
> **Scope:** [Year rituals spec](../../initiatives/year-rituals/spec.md), in scope 18.

> **As built:** `yearAudits` is in the file-backup lists and the QR upsert stores (done with US-071), so a file backup and a QR backup carry it, and a restore brings it back. A backup with no store restores with none kept; the confirm warns "has no kept Year audits". `clearYearAudits` in `database.ts` empties the store, and Settings › Data & backup has an always-visible **Year audits** row. Clear everything clears every store. Tested in `backupPayload.test.ts` and `restore.test.ts`.

As a **fitness user**, I want kept Year audit records to travel in file and QR backups and to be clearable, so that a new phone still has last year's thinking and I can wipe test data.

---

## Requirements

1. Backups
   a. A file backup (JSON) and a QR backup shall carry kept Year audit records.
   b. Restoring a backup that has kept audits shall restore them as they were.
   c. Restoring a backup from before this version, with no Year audit store, shall leave the user with no kept audits (empty store), and shall not fail.
2. Clearing
   a. Settings › Data & backup shall offer a clear path for Year audit records (its own row, and they go with Clear everything).
   b. Clearing Year audits shall delete kept audit records only; it shall not delete habits, baselines, plans, or wrap (wrap stores nothing).

---

## Acceptance Criteria

1. Backups
   a. Given a kept Year audit for 2026, when the user saves a file backup and restores it on a clean device, then Year home can open that 2026 kept audit.
   b. Given a kept Year audit for 2026, when the user sends a QR backup (Everything) to a second device, then the second device can open that kept audit.
   c. Given a backup file from v1.13.0 with no Year audit data, when the user restores it, then the app opens with no kept audits and no restore error.
2. Clearing
   a. Given kept audits for 2025 and 2026, when the user clears Year audits, then Year home shows no kept audits, and Water and sessions remain.
   b. Given a kept audit for 2026, when the user chooses Clear everything, then the kept audit is gone after reload.

---

## Tests

- **Backup payload:** kept Year audit records round-trip through the file/QR payload; a payload with no audits restores cleanly with an empty set.

---

## Related Docs

- [Data and backup](../../architecture/data-and-backup.md)
- [File backup](../../architecture/file-backup.md)
- [QR backup](../../architecture/qr-backup.md)
- [Data clearing](../../architecture/data-clearing.md)
- [IndexedDB stores](../../architecture/indexeddb-stores.md)
- [Year rituals spec](../../initiatives/year-rituals/spec.md)
