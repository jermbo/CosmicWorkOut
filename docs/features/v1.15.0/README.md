[Wiki](../../README.md) › [Features](../README.md) › v1.15.0

# v1.15.0 — App reopen and QR transfer

> **Status:** Built — all four stories, tested phone to laptop.

A fresh load of the app stamps the name **Cosmic Workout** onto the screen, and the name is spelled one way everywhere. Scope: [App reopen spec](../../initiatives/app-reopen/spec.md). Reasons: [decision log](../../initiatives/app-reopen/decision-log.md). Words: [glossary](../../initiatives/app-reopen/glossary.md).

The QR transfer behind Send and Receive by QR becomes its own module, with no framework, that any app can use; Cosmic Workout keeps its backup data and sends it in a new format. Scope: [QR transfer spec](../../initiatives/qr-transfer/spec.md). Reasons: [decision log](../../initiatives/qr-transfer/decision-log.md). Words: [glossary](../../initiatives/qr-transfer/glossary.md).

---

## Stories

| Story                                               | Title                             | Persona      | Depends on | Status |
| --------------------------------------------------- | --------------------------------- | ------------ | ---------- | ------ |
| [US-081](./US-081-fresh-load-intro.md)              | Fresh-load Intro                  | Fitness user | —          | Built  |
| [US-082](./US-082-one-spelling.md)                  | One Spelling: Cosmic Workout      | Fitness user | —          | Built  |
| [US-083](./US-083-shared-qr-transfer.md)            | QR Backup on a Shared QR Transfer | Fitness user | —          | Built  |
| [US-084](./US-084-codes-the-receiver-cannot-use.md) | Codes the Receiver Cannot Use     | Fitness user | US-083     | Built  |

In scope 10 and 11 of the spec (the logging date, and a workout past midnight) change nothing, so they have no story.

## Also in this release

Three changes with no story, made while building, so that each value lives in one place:

- The app's name and code slug come from one file, `src/lib/app.ts`. [Code names](../../architecture/code-names.md)
- Each localStorage key is defined once, in `src/lib/storageKeys.ts`, and a test fails on a key typed anywhere else. [localStorage keys](../../architecture/local-storage-keys.md)
- `npm run tokens` copies the color tokens in `src/app.css` into a file that code reads, so SVG and canvas use the same colors as the CSS. [Design system](../../architecture/design-system.md)

## Steps of the work

The stories of one step can be built at the same time. Each story changes its architecture pages before its code, per the [user story standards](../../standards/user-story-standards.md#the-page-comes-first).

1. US-081, US-082, US-083. US-081 and US-082 share one line: the loading label in the root layout. US-082 and US-083 both touch the Send by QR and Receive by QR pages (US-082 their page titles). Built at the same time, expect small conflicts there.
2. US-084. It needs the namespace and format version that US-083 puts on every code.

## Architecture pages to change

- [Boot](../../architecture/boot.md): the intro plays over the startup steps (US-081)
- [Mascot](../../architecture/mascot.md): the daily welcome comes after the intro (US-081)
- [Personalization](../../architecture/personalization.md): Mascot motion does not change the intro (US-081)
- [Glossary](../../glossary.md): Cosmic Workout, fresh load, return, intro (US-081, US-082)
- Every docs page that names the app: "Cosmic Workout" (US-082)
- QR transfer (new page, under [Data and backup](../../architecture/data-and-backup.md)): the module, its format, and how another app uses it (US-083)
- [QR backup](../../architecture/qr-backup.md): what Cosmic Workout sends over the transfer, the old format (US-083); the two messages on Receive by QR (US-084)
- [Tech stack](../../architecture/tech-stack.md): `uqr` and `jsqr` sit behind the transfer (US-083)
- [Glossary](../../glossary.md): QR transfer (US-083)
