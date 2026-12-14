[Wiki](../../README.md) › [Features](../README.md) › [v1.15.0](./README.md) › US-082

# US-082 — One Spelling: Cosmic Workout

> **Status:** Built · **Persona:** Fitness user · **Depends on:** —
>
> **Scope:** [App reopen spec](../../initiatives/app-reopen/spec.md), in scope 9. Reasons: [decision log](../../initiatives/app-reopen/decision-log.md), decision 7.

As a **fitness user**, I want the app's name spelled "Cosmic Workout" everywhere I read it, with the short "Cosmic" kept under the home-screen icon, so that the app looks like one finished product.

---

## Requirements

1. Where the name changes to "Cosmic Workout"
   a. Every page title shall end in "— Cosmic Workout".
   b. The loading screen's label for screen readers shall read "Loading Cosmic Workout".
   c. Each backup error message that names the app shall read "Cosmic Workout".
   d. The manifest `name` shall be "Cosmic Workout".
   e. The icon's label for screen readers shall be "Cosmic Workout", drawn by `npm run icons`.
   f. Every docs page that names the app shall spell it "Cosmic Workout".
2. What stays
   a. The label under the home-screen icon shall stay "Cosmic": the manifest `short_name` and the Apple web app title.
   b. Names in code shall not change: `cosmic-workout`, the repository folder, the IndexedDB name, the `cwout:` keys, and the backup file name.

---

## Acceptance Criteria

1. Where the name changes
   a. GIVEN the app is open WHEN the user opens Habits THEN the browser tab reads "Habits — Cosmic Workout".
   b. GIVEN the user opens Year wrap for 2026 WHEN the wrap is open THEN the tab reads "2026 Year wrap — Cosmic Workout".
   c. GIVEN a JSON file that is not a backup WHEN the user restores it in Data & backup THEN the error reads "This file is not a Cosmic Workout backup."
   d. GIVEN the app is installed fresh on a phone WHEN the user looks at the app in the phone's app settings THEN its name reads "Cosmic Workout".
   e. GIVEN `npm run icons` has run WHEN `static/icon.svg` is read THEN its label is "Cosmic Workout".
   f. GIVEN the change is done WHEN the user searches `docs/` and `src/` for "CosmicWorkOut" and "CosmicWorkout" THEN only names in code from requirement 2 b, and the records of past releases and initiatives, remain.
2. What stays
   a. GIVEN the app is installed fresh WHEN the user looks at the home screen THEN the label under the icon reads "Cosmic".
   b. GIVEN a backup made before this change WHEN the user restores it THEN it restores as before.

---

## Tests

The backup check already has a test for its error message (`backupPayload.test.ts`); its expected text changes with the message. No new test.

---

## Related Docs

- [Code names](../../architecture/code-names.md): the names in code that stay.
- [Data and backup](../../architecture/data-and-backup.md): the error messages of a restore.
- [Offline](../../architecture/offline.md): the manifest.
- [Glossary](../../glossary.md): Cosmic Workout.
