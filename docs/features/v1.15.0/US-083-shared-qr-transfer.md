[Wiki](../../README.md) › [Features](../README.md) › [v1.15.0](./README.md) › US-083

# US-083 — QR Backup on a Shared QR Transfer

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [QR transfer spec](../../initiatives/qr-transfer/spec.md), in scope 1–7, 9, 10. Reasons: [decision log](../../initiatives/qr-transfer/decision-log.md), decisions 1–11, 13–17. The messages for codes it cannot use: [US-084](./US-084-codes-the-receiver-cannot-use.md). As built: `src/lib/qrTransfer/` (`core.ts` pure, `browser.ts` camera, reader, scan loop, drawing), `src/lib/qrBackup/transfer.ts` (namespace, type, the `CW1` reader), and `messages.ts` (the words). Checked in the browser with a fake camera fed from a canvas: the send loop decodes as `QT1:CW:`; new codes and `CW1` codes of the same 30 days both reach the confirm with the same counts. Sending and receiving today: [US-057](../v1.12.0/US-057-send-backup-by-qr.md), [US-058](../v1.12.0/US-058-receive-backup-by-qr.md).

As a **fitness user** who backs up my phone to my laptop by QR, I want backups to keep working, the same as before, when one device has updated before the other, so that a backup is never lost to an update.

---

## Requirements

1. The transfer stands alone
   a. The QR transfer shall live in its own folder, in plain TypeScript, with no framework.
   b. The QR transfer shall import nothing from the rest of the app, and the lint check shall fail if it does.
   c. The QR transfer shall store nothing and show no words to the user; the app shall write every message.
   d. The QR transfer shall need no package that is not already in the project.
   e. The QR transfer shall offer the density presets (low 250, medium 450, high 800 bytes per code) and the speed presets (slow 500, normal 250, fast 150 ms per code) as defaults, and shall take a number of an app's own in place of either.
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

---

## Acceptance Criteria

1. The transfer stands alone
   a. GIVEN the QR transfer folder WHEN a file in it imports from the app THEN `npm run lint` fails.
   b. GIVEN the project WHEN `npm test` runs THEN the transfer's tests run in Node and pass.
   c. GIVEN this story is built WHEN `package.json` is compared with v1.14.0 THEN it has no new dependency.
   d. GIVEN a payload of 2,000 bytes WHEN it is encoded at the medium preset THEN it makes 5 codes, AND encoded with 1,000 bytes per code in its place THEN it makes 2.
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

---

## Tests

Automatic, in the pure part of the transfer and in the app's reader of the old format, per the [spec](../../initiatives/qr-transfer/spec.md#how-you-test-it): criteria 2 a–d, and 3 c (old `CW1` frames give the same bytes as today). The rest by hand, phone to laptop.

---

## Related Docs

- QR transfer (new architecture page, under [Data and backup](../../architecture/data-and-backup.md)): the module, its two parts, the format, and how another app uses it.
- [QR backup](../../architecture/qr-backup.md): what Cosmic Workout sends over the transfer, and the old format.
- [Tech stack](../../architecture/tech-stack.md): `uqr` and `jsqr` now sit behind the transfer.
- [Glossary](../../glossary.md): QR transfer.
- [Testing](../../standards/testing.md): why the format is worth a test.
