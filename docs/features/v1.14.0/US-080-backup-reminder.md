[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-080

# US-080 — Backup Reminder

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [Backup reminder spec](../../initiatives/backup-reminder/spec.md). Decided: the gap is a setting. Open questions taken as proposed: no **Never** choice, the reminder is a card (not the Mascot), and a restore does not count as a backup.

As a **fitness user**, I want the app to remind me to back up when my records have not left the phone for a while, so that a lost or reset phone doesn't take months of training with it.

---

## Requirements

1. Last backup
   a. The app shall record the time of each file export and each QR backup that it sends.
   b. Settings › Data shall show "Last backup: N days ago", "Last backup: today", or "Never backed up".
   c. The times shall stay on the device: a backup shall not carry them, and a restore shall not change them.
2. The card
   a. The Overview shall show the reminder card when the chosen gap has passed since the last backup (or since the first record, with no backup), at least one record was added since then, and the card is not snoozed.
   b. The card shall read "Your records are only on this phone. Last backup: N days ago."
   c. **Back up now** shall open Settings › Data.
   d. **Later** shall hide the card for 7 days.
   e. A file export or a QR backup shall hide the card at once.
3. The gap
   a. Settings › Data shall have **Remind me after**, with 7, 14, 30, or 60 days. It shall start at 14.
   b. A backup shall carry the gap, like every other setting.

---

## Acceptance Criteria

1. Last backup
   a. Given no backup before, when the user exports a file, then Settings › Data reads "Last backup: today".
   b. Given a fresh device, when the user opens Settings › Data, then it reads "Never backed up".
   c. Given a phone that last backed up 3 days ago, when the user restores a file from another phone, then its line still reads "Last backup: 3 days ago".
2. The card
   a. Given a gap of 14 days, the last backup 15 days ago, and a set logged since, when the Overview opens, then the card shows.
   b. Given a gap of 14 days and the last backup 15 days ago, with no record since, when the Overview opens, then no card shows.
   c. Given the card, when the user taps **Back up now**, then Settings › Data opens.
   d. Given the card, when the user taps **Later**, then it is gone, and it shows again 7 days later if still due.
   e. Given the card, when the user sends a QR backup and returns to the Overview, then the card is gone.
3. The gap
   a. Given **Remind me after** at 7 days and the last backup 8 days ago with a new record, when the Overview opens, then the card shows. At 30 days, it does not.
   b. Given **Remind me after** at 30 days, when the user restores that backup on a second phone, then its **Remind me after** is 30 days.

---

## Tests

- **When the card shows:** a pure function. The last backup, the first record, the newest record, the snooze, the gap, and today go in; show or hide comes out. A wrong answer means a user loses data and never knew to export.

---

## Related Docs

- [Data and backup](../../architecture/data-and-backup.md)
- [File backup](../../architecture/file-backup.md)
- [QR backup](../../architecture/qr-backup.md)
- [Local storage keys](../../architecture/local-storage-keys.md)
- [Overview screen](../../architecture/overview-screen.md)
- [Settings](../../architecture/settings.md)
- [Settings object](../../architecture/settings-object.md)
