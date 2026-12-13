---
name: QR transfer — spec
description: 'Scope for pulling the QR transfer out of QR backup into a module with no framework, which any app can use, with a namespace, a content type, and a compression flag in the format.'
status: agreed
---

[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › QR transfer › Spec

# Spec: QR transfer

Reasons are in the [decision log](decision-log.md). Words are in the [glossary](glossary.md).

## The problem

QR backup moves data between two screens with no cable and no network, and most of its code knows nothing about workouts. But the frame prefix is fixed to Cosmic Workout, a transfer says nothing about what it holds, and the scan loop is written inside a page. To use it in a second app, the owner had to copy it.

## The solution

The transfer becomes one module, in plain TypeScript, in its own folder that imports nothing from the app. It turns bytes into a loop of QR codes and, on the other side, a camera back into bytes, with the app's namespace and a type attached. Cosmic Workout then uses it like any other app would: it builds its backup, hands the bytes over, and on the receiver checks and applies what comes back.

For the user nothing changes, except two things. A phone on the new version can still send to a laptop on the old one only after the laptop updates; and a receiver that sees codes from another app, or from a newer version, says so instead of scanning forever.

You send your last two weeks from the phone to the laptop, as before: the same screens, the same choices, the same loop. If you point the laptop at a QR transfer from another of your apps, it says "These codes are from another app." and keeps scanning for yours.

## In scope

1. The transfer is one module that any app can use (decisions 1, 3)
   - a. It covers the frame format, splitting and joining, the checksum, compression, the camera and reader, the scan loop, and drawing codes on a canvas
   - b. It is plain TypeScript, with no framework
   - c. It has no storage and no words for the user (decision 13)
   - d. It ships the density and speed presets as defaults; an app may pass its own numbers instead (decision 17)
2. The module lives in this repo, in `src/lib/qrTransfer/`, and imports nothing from the app (decisions 4, 15, 16)
   - a. A lint rule refuses an import of the app from inside the folder
   - b. A pure part, which the tests reach in Node, and a browser part
3. The data stays in each app (decision 2)
   - a. The module hands back the namespace, the type, and the body bytes
   - b. Cosmic Workout's backup envelope, date range, checks, and restore do not change
4. The new frame format: `QT1:<namespace>:<id>:<index>:<total>:<data>` (decision 7)
   - a. The namespace is 1 to 8 characters, `A`–`Z` and `0`–`9`
5. The payload starts with a header: the compression flag and the type (decision 8)
   - a. The CRC-32 covers the header and the body
   - b. The sender compresses only when it makes the payload smaller (decision 9)
6. Cosmic Workout sends the new format, namespace `CW`, type `backup` (decision 10)
7. Cosmic Workout reads both the new format and the old `CW1` codes (decisions 6, 11)
   - a. The old reader lives in the app, not in the module
8. The receiver says why it cannot use a code (decision 12)
   - a. Another app's codes: "These codes are from another app."
   - b. A newer format, or an unknown type: "These codes were made by a newer version. Update the app, then scan again."
   - c. It keeps scanning after either message
9. Density, speed, the loop, and the send and receive screens stay as they are for the user (decision 6)
10. No new dependency (decision 14)

## Out of scope

1. A separate repo or package for the module (decision 4)
2. A Svelte, React, or other framework wrapper shipped with the module (decision 3)
3. Sharing one routine, habit, or other single thing by QR (decision 6)
4. Two-way sync, or merge rules of any kind in the module (decision 2)
5. A passphrase or encryption for a transfer
6. Fountain codes or any other change to how frames repeat
7. A receiver on v1.14.0 or older reading the new codes (decision 10)
8. Changes to the backup envelope, the date range, or restore (decision 2)

## What changes in the system

| Page                                                                                                      | The change                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QR transfer (new page in `architecture/`, under [Data and backup](../../architecture/data-and-backup.md)) | What the module does and does not do, its two parts, the frame format, the payload header, the scan loop, what it reports, and how another app uses it        |
| [QR backup](../../architecture/qr-backup.md)                                                              | The frame format moves to the new page; this page tells what Cosmic Workout sends over it (`CW`, `backup`), that it reads the old `CW1`, and the two messages |
| [Data and backup](../../architecture/data-and-backup.md)                                                  | Links the new page                                                                                                                                            |
| [Tech stack](../../architecture/tech-stack.md)                                                            | `uqr` and `jsqr` are used by the QR transfer module                                                                                                           |
| [Glossary](../../glossary.md)                                                                             | QR transfer                                                                                                                                                   |
| [QR Backup (design)](../qr-backup/README.md)                                                              | A line that points to this initiative for the format after v1.15.0                                                                                            |

**Stored data.** None changes. The `cwout:qrSendOptions` and `cwout:lastQrBackupAt` keys stay, with the same values. Nothing new goes in a backup.

## How you test it

| Scope   | How you know that it works                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2    | `npm run lint` passes; adding `import … from '#lib/date'` to a file in the folder fails it. `npm test` runs the module's tests in Node                  |
| 3, 9    | Send the last 30 days, and then Everything, from the phone to the laptop: the same screens, the same counts on the confirm, the same result after apply |
| 4, 5, 6 | A scanned code from the new sender starts `QT1:CW:`                                                                                                     |
| 5 b     | A tiny payload is sent uncompressed; a backup is sent compressed                                                                                        |
| 7       | A laptop on v1.15.0 receives from a phone still on v1.14.0                                                                                              |
| 8       | Show the laptop codes with another namespace: the message shows and the camera keeps running. The same for a `QT2` code                                 |
| 10      | `package.json` has no new entry                                                                                                                         |

**Worth an automatic test:** yes, in the pure part. A wrong format loses a backup between two devices, and only a second device shows it ([Testing](../../standards/testing.md)). The tests cover: a round trip with and without compression; frames in any order; a misread frame fails the checksum; a payload whose header is broken is refused; another namespace and a newer version are reported, not taken; and the app's reader of the old `CW1` codes gives the same bytes as today's.
