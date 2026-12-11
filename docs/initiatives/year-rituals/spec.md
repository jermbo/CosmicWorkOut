---
name: Year rituals — spec
description: 'Agreed scope: More flyout, Year home, Year wrap slideshow, Year audit helper, and seasonal Mascot nudges.'
status: agreed
---

[Wiki](../../README.md) › Initiatives › Year rituals › Spec

# Spec: Year rituals

Reasons are in the [decision log](decision-log.md). Words are in the [glossary](glossary.md).

## The problem

You log all year in a quiet notebook. In December you want a fun look at what you did, and in January you want a short guided think about habits, baselines, and your workout goal. Today Insights has charts, not a story, and the bottom bar has no room for a Year place without crowding daily logging.

## The solution

**More** opens a flyout with Year and Settings. **Year home** lists years. **Year wrap** is a slideshow built from your logs when you open it. **Year audit** walks you through habits, baselines, and workout goal; **Keep this** optionally saves that year's thinking for later. In December and January the Mascot invites you with a unique move and a speech bubble.

In December you open the app; the star does its wrap dance and says the year is ready. You tap the bubble, tap through your workouts and habits, and close. In January the star invites the audit. You tweak Water in Settings from a deep link, then tap Keep this so next year you can reread how you thought.

## In scope

1. Year wrap and Year audit are separate flows (decision 1)
2. The product words are **Year wrap** and **Year audit** (decision 2)
3. Year wrap is a fun slideshow of one calendar year (decision 3)
4. You can open any past year's wrap at any time from Year home (decision 4)
5. There is no mid-year wrap (decision 5)
6. Wrap rebuilds from logs each time you open it; numbers match that moment (decision 6)
7. Wrap shows what you logged that year for trackers that were on — not a plan for next year (decision 7)
8. Starting slide topics, skipping empty or off trackers (decision 8):
   - a. Hello / your year
   - b. Workouts logged
   - c. Biggest lift or volume highlight
   - d. Habits highlight
   - e. Activity mix peek
   - f. Mood or streak highlight
   - g. Closing line from the star
9. A thin year still opens a short honest wrap; no fake stats (decision 9)
10. No share, export card, or social post for wrap (decision 10)
11. Year audit is a guided helper for habits, baselines, and workout goal — not an official commitment and not enforced elsewhere in the app (decision 11)
12. A past year's kept audit is viewable and does not change the new year's live trackers (decision 12)
13. You can run or revisit Year audit at any time; an early-January nudge points to it (decision 13)
14. Audit steps, with deep links into real Settings or plan screens when you choose to change something (decision 14):
    - a. Habits — keep / tweak / add
    - b. Baselines — keep / tweak / add
    - c. Workout goal — set / on track / change
    - d. Optional Keep this summary
15. Keep this saves a Year audit record; leaving without it stores no audit record (live edits still stick) (decisions 15, 28)
16. One kept audit per calendar year; Keep this again overwrites that year (decision 29)
17. A kept audit is a structured snapshot of the three steps plus when you kept it — not a free-form essay (decision 31)
18. Kept audits go in file backup (JSON) and QR backup; restore brings them back (decision 30)
19. Year wrap and Year audit share one **Year home** that lists years over time (decision 16)
20. Bottom bar: **Overview**, **Workout** (while on), **Insights**, **More**; More opens a flyout (decision 17, 17 a)
    - a. Settings moves into the flyout; it is not its own bottom tab (decision 17 b)
21. First More flyout rows: Year and Settings only (decision 18)
22. December wrap nudge: new Mascot dance (not session-done) + noticeable speech bubble (decision 19)
23. January audit nudge: unique Mascot animation (different from wrap and everyday) + noticeable speech bubble (decision 20)
24. Tap on the seasonal bubble or star opens the matching flow (decision 21)
25. Each seasonal nudge plays on every open in its window until you open that flow once, then stops for the season (decision 22)
26. Mascot motion off or reduced motion: static pose + speech bubble; tap still works (decision 23)
27. In a seasonal window, the seasonal nudge replaces the usual morning wave for that open; the welcome date still advances (decision 24)
28. Wrap nudge window: 1–31 December for the year ending; wrap for that year stays openable from Year home after (decision 25)
29. Audit nudge window: 1–31 January for the new year (decision 26)
30. One ship: More + Year home + Year wrap + Year audit + both seasonal nudges (decision 27)

## Out of scope

1. One combined wrap-then-audit session (decision 1)
2. Calling the audit "resolutions" or "goals" in the UI (decision 2)
3. Mid-year wrap or mid-year check-in slideshow (decision 5)
4. A wrap generated once and stored as a frozen slideshow (decision 6)
5. Share images or social posting for wrap (decision 10)
6. Free-form life resolutions the app cannot measure; a new daily logging surface for resolutions (decision 11)
7. Audit marks that drive Overview or Insights all year (decision 11)
8. Carrying last year's audit forward as active focus (decision 12)
9. Always saving an audit with no Keep this; never allowing any saved audit (decision 15)
10. Many saved audit records for the same calendar year (decision 29)
11. Year only inside Settings with no More flyout; Settings kept as a main tab with only Year in More; replacing a main tab with Year (decision 17)
12. Extra More rows beyond Year and Settings in the first ship (decision 18)
13. Soft banner-only or full-screen seasonal takeover instead of the Mascot nudge (decisions 19, 20)
14. Nudge once ever per season, or once per day with a separate dismiss (decision 22)
15. No seasonal nudge when Mascot motion is off (decision 23)
16. Shipping Year behind a temporary Settings door and adding More later (decision 27)
17. Health metrics as their own wrap slide (not in decision 8)

## What changes in the system

| Page                                                                                                                                                     | The change                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [Navigation](../../architecture/navigation.md)                                                                                                           | More tab and flyout; Settings leaves the bottom bar                    |
| [Routes](../../architecture/routes.md)                                                                                                                   | Year home, Year wrap, Year audit addresses                             |
| Year rituals (new, `architecture/`)                                                                                                                      | Year home, wrap slideshow, audit flow, Keep this, seasonal windows     |
| [Mascot](../../architecture/mascot.md)                                                                                                                   | Two seasonal actions; nudge vs daily welcome; calm static pose         |
| [Settings](../../architecture/settings.md)                                                                                                               | Reached from More, not a bottom tab                                    |
| [Data and backup](../../architecture/data-and-backup.md), [File backup](../../architecture/file-backup.md), [QR backup](../../architecture/qr-backup.md) | Kept Year audit records travel with backups                            |
| [Data clearing](../../architecture/data-clearing.md)                                                                                                     | Clear path for Year audit records (own row and/or Clear everything)    |
| [IndexedDB stores](../../architecture/indexeddb-stores.md), [Schema upgrades](../../architecture/schema-upgrades.md)                                     | Store for kept Year audit records; schema version bump                 |
| [Local storage keys](../../architecture/local-storage-keys.md)                                                                                           | Keys for "opened wrap / audit this season" (device-only, like welcome) |
| [Glossary](../../glossary.md)                                                                                                                            | Year wrap, Year audit, Keep this, More, Year home                      |

**Stored data.** New IndexedDB records for kept Year audits (one per calendar year, overwrite on Keep this). Schema upgrade on devices with real data — a one-way door: upgrade must keep existing stores and add the new one empty. Seasonal "already opened" flags stay in localStorage on the device and are not in backups (same idea as `cwout:lastWelcome`). Wrap itself stores nothing; it reads logs at open time.

## How you test it

| Scope  | How you know that it works                                                                                              |
| ------ | ----------------------------------------------------------------------------------------------------------------------- |
| 20, 21 | Bottom bar shows More; flyout lists Year and Settings; Settings hub still works from More                               |
| 19     | Year home lists years; you can open wrap and audit from it                                                              |
| 3–8    | Open wrap for a year with workouts and habits; slides appear in order; a tracker off has no slide                       |
| 6      | Log more, open wrap again; numbers change                                                                               |
| 9      | Empty-ish year: short honest wrap, no invented totals                                                                   |
| 10     | No share control on wrap                                                                                                |
| 14–17  | Walk audit; change a habit via deep link; Keep this; reopen that year and see the snapshot; Keep this again replaces it |
| 15     | Leave audit with no Keep this; Year home has no kept record for that year                                               |
| 18     | Export JSON / send QR; restore on another profile; kept audit is there                                                  |
| 22–26  | In December (or test clock), every open shows wrap dance + bubble until you open wrap once; then quiet                  |
| 23, 26 | Same for January audit nudge                                                                                            |
| 24     | Tap bubble opens the right flow                                                                                         |
| 26     | Mascot motion off: pose + bubble, no dance                                                                              |
| 27     | First open in season: seasonal nudge, not the usual morning wave                                                        |

**Worth an automatic test** (pure modules):

- **Wrap slides for a year:** logs + toggles + calendar year in; ordered slide list out (skips empty/off). Covers thin year, workout-only, all trackers.
- **Seasonal nudge:** today + last-opened flags in; show wrap nudge / audit nudge / morning wave / nothing out. Covers Dec, Jan, Feb, already opened this season, motion off still eligible for bubble.
- **Keep this:** existing record + new snapshot for same year in; one record out (overwrite). Different year adds a second record.
