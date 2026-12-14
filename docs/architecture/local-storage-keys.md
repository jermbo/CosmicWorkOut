---
name: localStorage keys
description: 'The exact list of localStorage keys in Cosmic Workout, what each one holds, and whether a backup carries it.'
altitude: exact
tags:
  - storage
  - local-storage
parent: storage.md
---

[Wiki](../README.md) / [System](system.md) / [Storage](storage.md) / localStorage keys

# localStorage keys

The app keeps a few small values in localStorage, because it must read them before the first screen. Each key starts with `cwout:`. This page is the contract for those keys. The names are defined once, in `src/lib/storageKeys.ts` (`STORAGE_KEYS`); code reads that object and never types a key. A test fails if a `cwout:` name appears anywhere else.

## The keys

| Key                                | What it holds                                                           | In a backup |
| ---------------------------------- | ----------------------------------------------------------------------- | ----------- |
| `cwout:prefs`                      | Your settings and the five feature toggles, as one JSON object          | Yes         |
| `cwout:activeProgramIds`           | The id of the active plan, in a list of at most one                     | Yes         |
| `cwout:lastActivityType`           | The id of the last activity type that you logged                        | Yes         |
| `cwout:lastWelcome`                | The date of the Mascot's last daily welcome on this device              | No          |
| `cwout:wrapOpened`                 | The year whose Year wrap you opened in its December nudge window        | No          |
| `cwout:auditOpened`                | The year whose Year audit you opened in its January nudge window        | No          |
| `cwout:trainingNoteSeen`           | That this device has shown the "Before you start" training note         | No          |
| `cwout:activeSession`              | The session in progress, for crash recovery                             | No          |
| `cwout:lastQrBackupAt`             | The date on which this device last sent a QR backup                     | No          |
| `cwout:lastFileBackupAt`           | The time this device last exported a backup file                        | No          |
| `cwout:backupReminderSnoozedUntil` | The last date on which the backup reminder stays hidden after **Later** | No          |
| `cwout:qrSendOptions`              | The QR size and speed that this device uses to send                     | No          |
| `cwout:activeProgramId`            | An old form of the active plan. A restore or a clear removes it         | No          |
| `cwout:habitDay`                   | Today's date, written when habits load. Nothing reads it                | No          |

One more key, `cwout:qrReceived`, is in sessionStorage. It shows one message after the reload that follows a QR restore.

## Why some keys stay on the device

A session in progress belongs to the phone in your hand. If a backup carried it, a restore on a second phone would offer a session that you never started there. The QR settings fit the camera and the screen of one device. The welcome is a hello on each device that you open, the two season flags say whether this device's star has been answered, and the training note is shown once on each device. The two backup dates tell what this device has saved, so a restore on a second phone must not copy them. So these keys never leave the device.

An older `cwout:lastActivityType` holds a type name, such as `Run`, not an id. The app still reads it: it picks the type of that name.

## The rule that keeps the list complete

The backup code has two lists: keys that a backup carries, and keys that it never carries. A unit test fails when a key in `STORAGE_KEYS` is in neither list, so you cannot add a key and forget to decide about it. A second test fails when a `cwout:` name is written anywhere except `src/lib/storageKeys.ts`. When you add a key: add it to `STORAGE_KEYS`, add it to one backup list, and add a row to this page.

The fields inside `cwout:prefs` are in the [settings object](settings-object.md).

## Further reading

- [File backup](file-backup.md): how a backup reads and writes these keys.
- [IndexedDB stores](indexeddb-stores.md): the records that are not in localStorage.
