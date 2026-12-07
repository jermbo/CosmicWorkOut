[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-071

# US-071 — Year Audit and Keep This

> **Status:** Built — waiting on hands-on testing · **Persona:** Growth-minded user · **Depends on:** [US-070](./US-070-year-home-and-wrap.md) (Year home)
>
> **Scope:** [Year rituals spec](../../initiatives/year-rituals/spec.md), in scope 11–17. Backup and clearing are [US-072](./US-072-year-audits-backup.md). The January nudge is [US-073](./US-073-seasonal-mascot-nudges.md).

> **As built:** the rules are the pure `src/lib/year/audit.ts` (which years run, the snapshot, Keep this overwrite), tested in `audit.test.ts`. DB version 13 adds `yearAudits` (key `year`). `yearAuditStore` holds the kept audits and the in-memory draft. Routes: `/year/[year]/audit` (`?step=`) and `/year/[year]/audit/kept`. Habits and baselines: tap a row → HabitForm / BaselineForm in place (edit + Remove in the sheet); no Keep/Tweak/Add toggle. Workout goal still deep-links to the plan screens. The store is also registered in the file-backup lists (`DB_STORES` and friends), because the backup coverage guard requires every store to have a decision; US-072 adds the QR window tests, the Data & backup clear row, and the restore wording.

As a **growth-minded user**, I want a Year audit guided walk through my habits, baselines, and workout goal, with optional Keep this, so that I can think about the year ahead without a second tracking system.

---

## Requirements

1. Year audit from Year home
   a. Year home shall offer Year audit as its own flow, separate from Year wrap.
   b. The user shall be able to run or revisit Year audit at any time of year.
   c. On screen, the name shall be **Year audit**, not "resolutions" or "goals".
2. Guided steps
   a. The flow shall walk: (1) habits — keep / tweak / add; (2) baselines — keep / tweak / add; (3) workout goal — set / on track / change; (4) optional Keep this summary.
   b. Choosing to change something shall deep-link into the real Settings or plan screens (habits, baselines, or workout plan / goal).
   c. Year audit shall not enforce anything on Overview or Insights; it is a helper only.
3. Keep this
   a. Keep this shall save a Year audit record: a structured snapshot of the three steps plus when it was kept — not a free-form essay.
   b. Leaving the flow without Keep this shall store no audit record. Edits made through deep links to live habits, baselines, or plans shall still stick.
   c. There shall be one kept record per calendar year. Keep this again for that year shall overwrite it.
   d. A past year's kept audit shall be viewable from Year home and shall not change the new year's live trackers.

---

## Acceptance Criteria

1. Year audit from Year home
   a. Given Year home for 2027, when the user opens Year audit, then the guided flow starts and is not the Year wrap slideshow.
   b. Given today is 20 June 2027, when the user opens Year home and Year audit, then the flow still runs.
2. Guided steps
   a. Given Water is a habit, when the user chooses tweak on the habits step, then Settings › Habits (or the habit editor) opens so they can change Water.
   b. Given "Daily 10" is a baseline from debug data, when the user chooses tweak on the baselines step, then the baselines Settings or Baselines manage screen opens.
   c. Given an active plan with a bench goal from debug data, when the user chooses change on the workout goal step, then the plan or new-plan flow opens.
3. Keep this
   a. Given the user finishes the three steps and taps Keep this for 2027, when they open Year home for 2027 later, then they can view the kept snapshot.
   b. Given a kept audit for 2027, when the user runs Year audit again and taps Keep this, then only one 2027 record remains (the new snapshot).
   c. Given the user leaves Year audit without Keep this, when they open Year home, then there is no kept audit for that year.
   d. Given a kept audit for 2026 that said keep Water, when the user deletes Water in 2027 Settings, then the 2026 kept view still shows what was saved, and live habits follow Settings.

---

## Tests

- **Keep this:** existing record + new snapshot for the same year in; one record out (overwrite). A different year adds a second record.

---

## Related Docs

- [Habits](../../architecture/habits.md)
- [Baselines](../../architecture/baselines.md)
- [Routes](../../architecture/routes.md)
- [Debug data](../../architecture/debug-data.md)
- [Year rituals spec](../../initiatives/year-rituals/spec.md)
