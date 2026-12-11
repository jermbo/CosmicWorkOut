---
name: Backup reminder — spec
description: 'A quiet reminder to back up when the records on this device have not left it for a while.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › Backup reminder › Spec

# Spec: Backup reminder

**Story:** [US-080](../../features/v1.14.0/US-080-backup-reminder.md), planned for v1.14.0 (part 2).

## The problem

Every record lives only on the phone. A lost phone, a reset, or cleared browser data deletes months of training, and nothing in the app asks you to export. The app already asks the browser for persistent storage, but that does not help when the phone itself is gone. Today, the app records only when this device last sent a QR backup. It records nothing for a file export.

## The solution

The app remembers when you last backed up, by file or by QR. When you have new records and the last backup is older than the gap that you chose (14 days unless you change it), the Overview shows a small card: "Your records are only on this phone. Last backup: 23 days ago." It has **Back up now**, which opens Settings › Data, and **Later**, which hides the card for a week. Settings › Data shows the date of the last backup at all times.

## In scope

1. The app records the time of each file export and each QR backup that it sends
2. Settings › Data shows "Last backup: 23 days ago", or "Never backed up"
3. The Overview shows the reminder card when all of these are true:
   - a. The chosen gap has passed since the last backup, or since the first record when there was never a backup
   - b. At least one record was added since the last backup
   - c. The card was not snoozed in the last 7 days
4. **Back up now** opens Settings › Data
5. **Later** hides the card for 7 days
6. A backup hides the card at once
7. The times are for this device only: a backup does not carry them
8. Settings › Data has **Remind me after**, with 7, 14, 30, or 60 days. It starts at 14
   - a. The gap is a setting, so a backup carries it like every other setting

## Out of scope

1. Automatic backups with no tap. A browser cannot write a file in the background without a server or a saved folder grant, and the File System Access API is not on iPhone
2. Push notifications. They need a server, which the [vision](../../vision.md) rules out
3. Backups to a cloud drive

## Open questions

1. Should **Remind me after** also offer **Never**? It suits a user who backs up by habit, but it removes the one guard against a lost phone
2. Should the [Mascot](../../architecture/mascot.md) give the reminder in place of a card?
3. Should a restore count as a backup? The proposal is no: the device now holds the restored data, and that data is backed up only in the file that you restored from

## What changes in the system

| Page                                                           | The change                                                                         |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Data and backup](../../architecture/data-and-backup.md)       | The rule for the reminder                                                          |
| [File backup](../../architecture/file-backup.md)               | Export records its time                                                            |
| [Local storage keys](../../architecture/local-storage-keys.md) | New device-only keys: `cwout:lastFileBackupAt`, `cwout:backupReminderSnoozedUntil` |
| [Overview screen](../../architecture/overview-screen.md)       | The reminder card                                                                  |
| [Settings](../../architecture/settings.md)                     | The last backup line and **Remind me after** in Settings › Data                    |
| [Settings object](../../architecture/settings-object.md)       | A new setting: the reminder gap in days                                            |

**Stored data.** Two new localStorage keys, both device-only, and one setting. No schema upgrade.

## How you test it

| Scope | How you know that it works                                                                                                   |
| ----- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1, 2  | Export a file; Settings › Data says "Last backup: today"                                                                     |
| 3 a   | Set the last backup to 15 days ago and log a set; the card shows                                                             |
| 3 b   | Set the last backup to 15 days ago with no new records; no card                                                              |
| 4     | Tap **Back up now**; Settings › Data opens                                                                                   |
| 5     | Tap **Later**; the card is gone, and it comes back after 7 days                                                              |
| 6     | Send a QR backup; the card is gone                                                                                           |
| 7     | Restore a backup on a second phone; its last backup line is its own                                                          |
| 8     | Set **Remind me after** to 7 days, with the last backup 8 days ago and a new record; the card shows. At 30 days, it does not |

**Worth an automatic test:** the rule in scope 3, as a pure function. The times, the gap, and the record count go in; show or hide comes out. A wrong answer means a user loses data and never knew to export.
