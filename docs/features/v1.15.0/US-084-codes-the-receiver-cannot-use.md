[Wiki](../../README.md) › [Features](../README.md) › [v1.15.0](./README.md) › US-084

# US-084 — Codes the Receiver Cannot Use

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** [US-083](./US-083-shared-qr-transfer.md) — every code must carry its namespace and format version before the receiver can tell why it cannot use one.
>
> **As built:** checked in the browser with a fake camera: `QT1:XY:` shows the another-app message, `QT2:CW:` and a `routine` transfer show the newer-version message with no confirm, the camera keeps running, and the phone's codes clear the message and count up.
>
> **Scope:** [QR transfer spec](../../initiatives/qr-transfer/spec.md), in scope 8. Reasons: [decision log](../../initiatives/qr-transfer/decision-log.md), decision 12.

As a **fitness user** with more than one app that shows transfer codes, I want Receive by QR to tell me when the codes I point at are from another app or from a newer version, so that I never wait on a scan that cannot finish.

---

## Requirements

1. Codes from another app
   a. Given a transfer code with another namespace, the receiver shall say "These codes are from another app."
   b. The receiver shall save nothing from those codes, and keep scanning.
2. Codes from a newer version
   a. Given a transfer code of a newer format version, the receiver shall say "These codes were made by a newer version. Update the app, then scan again."
   b. Given a Cosmic Workout code of a type that it does not know, the receiver shall show the same message.
   c. The receiver shall save nothing from those codes, and keep scanning.
3. Back to this app's codes
   a. When codes of a Cosmic Workout backup come into view, the receiver shall clear the message and collect them.
   b. A code that is not a transfer code at all shall be ignored with no message, as it is without this story.

---

## Acceptance Criteria

The debug data has no case for these checks. They need three sample codes, which any QR generator makes from text: `QT1:XY:00000000:0:1:` (another app), `QT2:CW:00000000:0:1:` (a newer format), and a one-frame `QT1:CW:` transfer of the type `routine`, made with the transfer's own encoder.

1. Codes from another app
   a. GIVEN Receive by QR is scanning WHEN the camera sees the `QT1:XY:` code THEN it shows "These codes are from another app."
   b. AND the camera keeps running, AND the progress stays at 0.
2. Codes from a newer version
   a. GIVEN Receive by QR is scanning WHEN the camera sees the `QT2:CW:` code THEN it shows "These codes were made by a newer version. Update the app, then scan again."
   b. AND the camera keeps running.
   c. GIVEN Receive by QR is scanning WHEN the camera sees the `routine` transfer THEN it shows the newer-version message AND no confirm shows.
3. Back to this app's codes
   a. GIVEN the another-app message shows WHEN the phone's Send by QR loop of the last 30 days comes into view THEN the message clears AND the progress counts up to the total.
   b. GIVEN Receive by QR is scanning WHEN the camera sees a QR code of a web address THEN no message shows.

---

## Tests

Automatic, in the pure part of the transfer: what the collector reports for 1 a, 2 a, 2 c, and 3 b. A wrong report would keep a real backup from being read on a second device, which only that device shows ([Testing](../../standards/testing.md)). The messages themselves by hand, phone to laptop.

---

## Related Docs

- QR transfer (new architecture page from [US-083](./US-083-shared-qr-transfer.md), under [Data and backup](../../architecture/data-and-backup.md)): what the collector reports for a code it cannot use.
- [QR backup](../../architecture/qr-backup.md): the two messages on Receive by QR.
