[Wiki](../../README.md) › [Features](../README.md) › [v1.15.0](./README.md) › US-083

# US-083 — QR Backup on a Shared QR Transfer

> **Status:** Draft — waits on decisions 7–16 · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [QR transfer spec](../../initiatives/qr-transfer/spec.md), in scope 1–10. Reasons: [decision log](../../initiatives/qr-transfer/decision-log.md), decisions 1–16. Sending and receiving today: [US-057](../v1.12.0/US-057-send-backup-by-qr.md), [US-058](../v1.12.0/US-058-receive-backup-by-qr.md).

As a **fitness user** who backs up my phone to my laptop by QR, I want backups to keep working when one device has updated before the other, and to be told plainly when the codes I point at are not for this app, so that a backup is never lost and I never wait on a scan that cannot finish.

---

## Requirements

1. The transfer stands alone
   a. The QR transfer shall live in its own folder, in plain TypeScript, with no framework.
   b. The QR transfer shall import nothing from the rest of the app, and the lint check shall fail if it does.
   c. The QR transfer shall store nothing and show no words to the user; the app shall write every message.
   d. The QR transfer shall need no package that is not already in the project.
2. The format
   a. Each code shall carry the transfer marker and version, the app's namespace, the transfer id, its index, the total, and its data.
   b. Each transfer shall carry its type and whether it is compressed, once, inside the checked bytes.
   c. The sender shall compress a transfer only when that makes it smaller.
   d. The receiver shall refuse a transfer whose checksum or header does not match, and save nothing.
3. Cosmic Workout on the new format
   a. Send by QR shall send a backup with the namespace `CW` and the type `backup`.
   b. Receive by QR shall accept a backup in the new format and in the old `CW1` format.
   c. The choices, the loop, the confirm, and the result of an apply shall be as they are without this story.
   d. The per-device send settings and the date of the last send shall keep their keys and values.
4. Codes the receiver cannot use
   a. Given codes from another app, the receiver shall say "These codes are from another app." and keep scanning.
   b. Given codes of a newer format version, or a type it does not know, the receiver shall say "These codes were made by a newer version. Update the app, then scan again." and keep scanning.
   c. When codes of this app's backup then come into view, the receiver shall clear the message and collect them.

---

## Acceptance Criteria

1. The transfer stands alone
   a. GIVEN the QR transfer folder WHEN a file in it imports from the app THEN `npm run lint` fails.
   b. GIVEN the project WHEN `npm test` runs THEN the transfer's tests run in Node and pass.
   c. GIVEN this story is built WHEN `package.json` is compared with v1.14.0 THEN it has no new dependency.
2. The format
   a. GIVEN a backup from the debug data WHEN it is encoded and decoded THEN the bytes, the namespace, and the type come back the same, with frames in any order.
   b. GIVEN a payload of 20 bytes WHEN it is encoded THEN it is not compressed, AND it decodes to the same bytes.
   c. GIVEN a complete set of frames with one character changed WHEN it is joined THEN the checksum fails AND nothing is saved.
   d. GIVEN a payload whose header claims a type longer than the payload WHEN it is decoded THEN it is refused.
3. Cosmic Workout on the new format
   a. GIVEN the phone is on Send by QR WHEN a code is scanned with any QR reader THEN its text starts with `QT1:CW:`.
   b. GIVEN the phone sends the last 30 days at medium density WHEN the laptop receives it THEN the confirm shows the same counts as the send screen AND the apply replaces that range.
   c. GIVEN the phone on v1.14.0 sends Everything WHEN the laptop on v1.15.0 receives it THEN the confirm shows AND the apply restores every record.
   d. GIVEN the user set low density and slow speed before the update WHEN Send by QR opens after it THEN low and slow are still chosen, AND "Since last" still shows the same date.
4. Codes the receiver cannot use
   a. GIVEN the laptop is scanning WHEN it sees a `QT1` code with the namespace `XY` THEN it shows "These codes are from another app." AND the camera keeps running.
   b. GIVEN the laptop is scanning WHEN it sees a `QT2:CW:` code THEN it shows the newer-version message AND the camera keeps running.
   c. GIVEN the laptop is scanning WHEN it sees a `QT1:CW:` code of the type `routine` THEN it shows the newer-version message.
   d. GIVEN the another-app message shows WHEN the phone's backup codes come into view THEN the message clears AND the progress counts up.

---

## Tests

Automatic, in the pure part of the transfer and in the app's reader of the old format, per the [spec](../../initiatives/qr-transfer/spec.md#how-you-test-it): criteria 2 a–d, 3 c (old `CW1` frames give the same bytes as today), and 4 a–c (what the collector reports). The rest by hand, phone to laptop.

---

## Related Docs

- QR transfer (new architecture page, under [Data and backup](../../architecture/data-and-backup.md)): the module, its two parts, the format, and how another app uses it.
- [QR backup](../../architecture/qr-backup.md): what Cosmic Workout sends over the transfer, the old format, and the two messages.
- [Tech stack](../../architecture/tech-stack.md): `uqr` and `jsqr` now sit behind the transfer.
- [Glossary](../../glossary.md): QR transfer.
- [Testing](../../standards/testing.md): why the format is worth a test.
