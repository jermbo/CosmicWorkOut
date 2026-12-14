[Wiki](../../README.md) › [Backlog](../../features/backlog.md) › QR transfer › Decision log

# Decision log: QR transfer

Send by QR and Receive by QR ([QR Backup](../qr-backup/README.md), v1.12.0) move data between two screens with no network. The owner added the same code to another app and found that they were copying it. This page records the decisions about pulling the transfer out into one module that any app can use, while each app keeps its own data. The words are in the [glossary](glossary.md), and the scope in the [spec](spec.md).

## Before v1.15.0 the transfer was mostly generic already

This table is the state that the decisions started from. The last column says where each part is since [v1.15.0](../../features/v1.15.0/README.md).

| Part              | Fact before v1.15.0                                                                                                                                            | Where it was                                                           | Where it is now                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Frames            | Deflate, base45, CRC-32, split into frames, and a collector that takes frames in any order. No DOM, no app types. Tested in Node                               | `src/lib/qrBackup/frames.ts`, `frames.test.ts` (removed)               | `src/lib/qrTransfer/core.ts`, `core.test.ts`                                                          |
| Frame prefix      | `CW1` is fixed in a constant and again in the parse regex. Another app must use the same prefix or fork the file                                               | `frames.ts` (removed)                                                  | `QT1:<namespace>:` in `core.ts`; the `CW1` reader in `src/lib/qrBackup/transfer.ts`                   |
| Payload type      | None. A receiver assumes every transfer is a Cosmic Workout backup                                                                                             | `frames.ts`, receive page                                              | The payload header in `core.ts`; `backup` in `transfer.ts`                                            |
| Compression       | Always on. A tiny payload can come out larger after deflate                                                                                                    | `frames.ts` (removed)                                                  | Only when smaller, in `core.ts`                                                                       |
| Camera and reader | The browser's `BarcodeDetector` where it reads QR, else `jsqr` loaded on demand. Camera open, list, stop, mirror. Error messages are English copy for this app | `src/lib/qrBackup/camera.ts` (removed)                                 | `src/lib/qrTransfer/browser.ts`; the words in `src/lib/qrBackup/messages.ts`                          |
| Drawing           | `uqr` makes the module grid; a Svelte component loops the frames on a canvas                                                                                   | `qrMatrix.ts` (removed), `src/lib/components/AnimatedQr.svelte`        | `codeMatrix` in `core.ts`, `drawCode` and `playCodes` in `browser.ts`; `AnimatedQr.svelte` wraps them |
| Scan loop         | Reads each video frame, feeds the collector, tracks progress, stops when complete. Written inside the page, so every app copies it                             | `src/routes/settings/data/receive/+page.svelte`                        | `startScanner` in `browser.ts`                                                                        |
| Send settings     | Density, speed, and the date of the last send, under `cwout:` keys                                                                                             | `src/lib/qrBackup/sendPrefs.ts`                                        | Unchanged; the presets come from `core.ts`                                                            |
| App data          | What a backup holds, its checks, a date range, and how it is applied                                                                                           | `summary.ts`, `src/lib/db/backupPayload.ts`, `backup.ts`, `restore.ts` | Unchanged                                                                                             |

## Decisions

### What moves out

1. **The transfer becomes its own module that any app can use.** It covers the frames, the camera and reader, the scan loop, and drawing the codes. The reason: the owner uses it in a second app and was copying the code, and sees more uses for it, such as backups, moving data between devices, and sharing one thing. (Owner, 2026-12-13.)
2. **The data stays in each app.** What an app sends, how it checks it, and how it applies or merges it on the receiver are the app's. The module hands back bytes and a type, and nothing more. The reason: QR goes one way, so "sync" is each device sending in turn, and the merge rules only the app can know. Cosmic Workout keeps its backup envelope, its date range, and its restore as they are. (Owner, 2026-12-13.)
3. **Plain TypeScript, with no framework.** The module works in any app, whatever it is built with. Each app writes its own small wrapper; in Cosmic Workout the Svelte component stays as that wrapper. (Owner, 2026-12-13.)

### Where and when

4. **The module lives in this repo first, in its own folder, and moves out once its shape settles.** The folder imports nothing from the app. The reason: one repo is easier to change while the shape is still moving. Options that were rejected: a separate repo and package from the start; it counts as a new dependency under the [working agreement](../../standards/working-agreement.md), and each change would need a release. (Owner, 2026-12-13.)
5. **It ships in v1.15.0, with App reopen.** Options that were rejected: its own v1.16.0. (Owner, 2026-12-13.)
6. **The extraction, plus a better wire format; no new feature for the user.** The format gains a namespace for each app, a content type, and a flag for compression. Cosmic Workout still reads codes in the old `CW1` format. Options that were rejected: a pure move of the code, with `CW1` kept as the format; it leaves the copying problem for the second app. Sharing one routine or one habit by QR in the same release; a feature for later, once the format can carry it. (Owner, 2026-12-13.)

### The format and the module

Claude proposed these while writing the spec; the owner approved all of them on 2026-12-13.

7. **The frame format is `QT1:<namespace>:<id>:<index>:<total>:<data>`.** `QT1` marks a QR transfer code, version 1, and is the same in every app. The namespace names the app: 1 to 8 characters, `A`–`Z` and `0`–`9`, since lowercase falls out of the QR alphanumeric set. `id`, `index`, `total`, and the base45 data work as they do today. The reason: a fixed marker lets a receiver tell a code for another app from a code that is not a transfer at all, and say so. An option that was rejected: `<namespace><version>:…`, like `CW1` today; a namespace that ends in a digit reads two ways.
8. **The type and the compression flag go once, at the start of the payload, not on every frame.** The payload is one flags byte (bit 0: deflated; the other bits must be 0 in version 1), one byte for the length of the type, the type itself (1 to 32 characters, `a`–`z`, `0`–`9`, `-`, `.`), then the body. The CRC-32 covers all of it. The reason: every frame stays as small as it is today, and the checksum protects the header too.
9. **The sender compresses only when it makes the payload smaller.** The flag tells the receiver which. A one-line share stays one small code.
10. **Cosmic Workout sends the new format: namespace `CW`, type `backup`.** Its receiver reads the new format and the old `CW1`. A receiver on v1.14.0 or older does not read the new codes, and shows nothing while it scans. The reason: the app updates itself on the next load, so both devices are on the new version within a day. An option that was rejected: keep sending `CW1` for one release; it leaves the new format unused in the app that defines it.
11. **The `CW1` reader lives in the app, not in the module.** The module knows only its own format. A later release can drop the old reader without touching the module.
12. **A receiver says why it cannot use a code.** A transfer code for another app: "These codes are from another app." A newer format version, or a type that the app does not know: "These codes were made by a newer version. Update the app, then scan again." The module reports which case it is; the app writes the words.
13. **The module has no storage and no words for the user.** Density, speed, and the date of the last send stay in the app, under the same `cwout:` keys. Camera errors come back as kinds (refused, no camera, busy, insecure page, no camera access), and each app writes its own message. The reason: the module must not choose another app's keys or language.
14. **No new dependency.** The module uses `uqr` and `jsqr`, already in `package.json`, and the browser's own deflate.
15. **A lint rule keeps the folder apart.** ESLint refuses an import of `#lib`, `$lib`, `$app`, or `svelte` from inside it. The reason: nothing else stops an app import from creeping in, and one import would make the move out harder.
16. **The folder is `src/lib/qrTransfer/`, in two parts.** A pure part (the format, frames, and collector), which the tests reach in Node, and a browser part (camera, reader, scan loop, and drawing to a canvas).

### Defaults

17. **The module ships the density and speed presets as defaults, and an app may pass its own numbers.** Density: low 250, medium 450, high 800 bytes per code. Speed: slow 500, normal 250, fast 150 ms per code. The presets are the numbers tested in QR backup, so another app gets them without copying. An app overrides one by passing a number where it would pass a preset; nothing more. The reason: the owner expects no app to change them, so the override must cost almost no logic. (Owner, 2026-12-13.)

### Build choices

Recorded at the reconcile of v1.15.0, 2026-12-13. Each one adds to an earlier decision, which stays as written.

18. **The lint rule also refuses a relative import out of the folder, and it is written as a regex.** Changes decision 15. Besides `#lib`, `$lib`, `$app`, and `svelte`, an import that starts with `../` fails, since that is the other way to reach the app. The rule uses a regex, because in the simpler pattern form `#` starts a comment, so `#lib` was never matched. The reason: found while checking the rule; without it the rule passed an import of `#lib/app`.
19. **Camera problems have a fifth kind, `unknown`, for any error that is not one of the other four.** Changes decision 13. Cosmic Workout shows it as "Could not start the camera." The reason: a browser can fail with an error that has no known name, and the app still needs a message for it.

## Choices that are not confirmed

_None._

## Grill status

Opened 2026-12-13 from a talk about reusing QR backup in other apps. The owner confirmed decisions 1 to 6. Decisions 7 to 16 were proposed in the spec, and the owner approved them the same day. Spec agreed. The owner then settled who owns the presets (decision 17). [US-083](../../features/v1.15.0/US-083-shared-qr-transfer.md) and [US-084](../../features/v1.15.0/US-084-codes-the-receiver-cannot-use.md) were built and tested in v1.15.0. Closed.
