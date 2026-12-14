[Wiki](../../README.md) › Initiatives › Year rituals › Decision log

# Decision log: Year rituals

Two separate seasonal experiences — Year wrap (what you logged) and Year audit (guided thinking) — plus a More flyout so they have a home. This page records the decisions.

## The state of today

| Part                   | Fact                                                                                                            | Where                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Look-back UI           | Insights has six charts, one shared range (This week, Last 7d, MTD, **YTD**, Custom). No narrative or slideshow | [Insights](../../architecture/insights.md), `src/lib/chart-utils.ts`  |
| Headline stats         | **This month** card (workouts, streak, habit days, new records) is designed but not built                       | [US-054](../../features/v1.10.0/US-054-this-month-card.md)            |
| Personal bests         | **Personal records** (strength) are designed but not built                                                      | [US-053](../../features/v1.10.0/US-053-personal-records.md)           |
| Streaks                | One streak per tracker (T/H/A/P/B), shown on Overview only; star can talk about them                            | [Streaks](../../architecture/week-streak.md)                          |
| Daily hook             | First Overview open of the day: in-place Mascot wave + one line; no full-screen takeover                        | [Mascot](../../architecture/mascot.md), US-067                        |
| Bottom bar             | Four tabs: Overview, Workout (while on), Insights, Settings. Trackers open from Overview cards                  | [Navigation](../../architecture/navigation.md)                        |
| "Goal" in the glossary | A **goal** is a focus lift on a workout plan, not a life resolution                                             | [Glossary](../../glossary.md)                                         |
| Habit targets          | Each habit may have an optional **daily goal** (counter or toggle)                                              | [Glossary](../../glossary.md), [Habits](../../architecture/habits.md) |
| Year boundaries        | Streak math uses ISO weeks across year boundaries (tested)                                                      | `src/lib/streak.test.ts`                                              |
| Data scope             | All records stay on the device; no accounts, no feed, no server                                                 | [Vision](../../vision.md)                                             |
| Product shape          | Small surface area: remove before you add; logging must stay under five seconds                                 | [Principles](../../principles.md)                                     |

## Decisions

### Two experiences

1. **Year wrap and Year audit are two different things.** They do not share one flow. The reason: look-back tells a story; the audit is a check of what matters next. Mixing them confuses both jobs. An option that was rejected: one seasonal ritual with two acts (wrap then audit in the same session).

### Names

2. **The two words are Year wrap and Year audit.** The reason: clear, and "goal" already means a lift target in the glossary. An option that was rejected: calling the audit "resolutions" or "goals" in the UI.

### Year wrap

3. **Year wrap is a slideshow-style look at a year.** It is fun and engaging. The reason: Insights already shows charts, but charts are not a story. An option that was rejected: only a new chart range or a static summary card.
4. **You can open any past year's wrap at any time.** Years stack as history, so the app stays useful for many years. The reason: the owner wants to look back as years go by.
5. **No mid-year wrap.** Year wrap is the end-of-year look-back (from December for the full year), and past years anytime. The reason: a mid-year check-in risks noise more than encouragement. An option that was rejected: a mid-year check-in for the current year (same slideshow, year-to-date).
6. **Year wrap is built when you open it, from the logs at that moment.** Opening again rebuilds it so the numbers match that day. Nothing is frozen ahead of time. The reason: logs change; a stored slideshow would go stale. An option that was rejected: generate once and keep a fixed copy until next year.
7. **Year wrap tells what you did** — the year's logged work across the trackers that were on. It is the story of the record, not a plan for next year.
8. **Starting slide topics (copy later):** Hello / your year; Workouts logged; Biggest lift or volume highlight; Habits highlight; Activity mix peek; Mood or streak highlight; Closing line from the star. Skip a slide when that tracker is off or has no data for the year. Exact numbers and wording wait for spec / prototype. An option that was rejected: a fixed slide count that shows empty or fake stats.
9. **A thin year still opens wrap**, short and honest ("not much logged yet") — no fake stats. The nudge can still fire; the slideshow stays short. Options that were rejected: hide wrap until a minimum of logs; nudge only when there is enough data.
10. **No share, no export card, no social post.** Wrap stays on the device. The reason: the vision forbids a feed and social fitness product. An option that was rejected: Instagram-style share images.

### Year audit

11. **Year audit is a guided thinking flow about the year ahead**, using the things the app already tracks (habits, baselines, workout goal). It helps you decide what to change or keep. It is not an official commitment, not a scorecard, and not something the rest of the app enforces. The reason: a helper for reflection, not a second product. Options that were rejected: free-form life resolutions the app cannot measure; a new daily logging surface; marks that drive Overview or Insights all year.
12. **A past year's audit stays viewable and does not change the new year.** You can look back at how you thought then; live habits, baselines, and plans stay the one source of truth for logging. The reason: history without last year's reflection fighting this year. An option that was rejected: carrying last year's audit forward as active focus until you change it.
13. **An early-January nudge points to Year audit, and you can run or revisit the audit at any time.** The reason: New Year is the natural moment, but the tool is available whenever you want it. An option that was rejected: audit only once at the start of the year; audit only when you find it yourself with no nudge.
14. **Starting audit steps:** (1) habits — keep / tweak / add; (2) baselines — same; (3) workout goal — set / on track / change; (4) optional Keep this summary. Choosing to change something deep-links into the real Settings or plan screens. Exact copy later. Options that were rejected: drop baselines from the audit; invent a new resolution type.
15. **Year audit saves a record only when you choose Keep this.** If you leave without that, nothing lasting is stored for the audit itself — only any real edits you made to habits, baselines, or plans. The reason: optional save matches "helper, not official". Options that were rejected: always save a light record; never save any audit history.

### Where they live

16. **Year wrap and Year audit share one home** — one place in the app for year stuff, with years listed over time. The reason: one home is easy to find; seasonal nudges can deep-link there.
17. **The bottom bar gains a More tab that opens a flyout.** Year and Settings live in the flyout. The reason: the bar stays short for daily use, and More has room for later rare destinations. This changes [Navigation](../../architecture/navigation.md). Options that were rejected: Year only inside Settings with no flyout; replacing an existing main tab with Year; leaving Settings as a main tab and putting only Year in More.
    - a. The main tabs stay **Overview**, **Workout** (while on), **Insights**, and **More**.
    - b. Settings is reached from the flyout, not as its own bottom tab.
18. **The first More flyout holds only Year and Settings.** Other rows wait until those features exist. The reason: ship the overflow pattern without stuffing it.

### Seasonal nudges

19. **The December Year wrap nudge is the Mascot:** a **new dance** (not reused from session-done) and a **noticeable speech bubble** that points you to the wrap. The reason: seasonal and fun, still opt-in. This extends [Mascot](../../architecture/mascot.md). Options that were rejected: a soft dismissible banner only; a full-screen takeover; no nudge (More only).
20. **The January Year audit nudge is the same idea:** a **unique Mascot animation** (different from the wrap dance and from everyday actions) and a **noticeable speech bubble** that points you to the audit. Options that were rejected: soft banner only; full-screen takeover; no nudge.
21. **A tap on the seasonal speech bubble or the star during that nudge opens the matching flow.** An option that was rejected: text only, with More → Year as the only path.
22. **Each seasonal nudge plays on every app open in its window until you open that flow once.** After you open wrap (or audit), that nudge stops for the rest of the season. Options that were rejected: once per day until opened or dismissed; only once ever for that season.
23. **With Mascot motion off or reduced motion, the seasonal nudge still shows a static pose and the speech bubble** (no dance). Tap still opens the flow. Options that were rejected: bubble only with no special pose; no seasonal nudge when motion is off.
24. **On an open that is also in a seasonal window, the seasonal nudge runs instead of the usual morning wave.** The daily welcome date still advances so a later open the same day does not double-greet. The reason: one mascot moment per open; season wins.
25. **Wrap nudge window: December 1–31** for the year that is ending. You can still open that year's wrap from More anytime after.
26. **Audit nudge window: January 1–31** for the new year.

### Scope

27. **This initiative ships as one package: More (Settings moves into the flyout) + Year home + Year wrap + Year audit + the two seasonal mascot nudges.** The reason: Year needs a nav door; More without Year is an empty pattern; wrap and audit are the product reason for Year. An option that was rejected: ship Year behind a temporary Settings row and add More later.

### Keep this record

28. **Keep this means: save this Year audit so you can open it again later.** It is optional. Leaving the flow without Keep this stores no audit record (live habit / baseline / plan edits still stick). The reason: helper, not a forced commitment.
29. **One Year audit record per calendar year.** Keep this again for that year overwrites the previous record. The reason: one view of "how I thought that year"; no stack of drafts. An option that was rejected: many saved audits per year.
30. **A saved Year audit record is user data:** it goes in file backup (JSON) and QR backup, and restore brings it back. The reason: years of reflection should survive a new phone. An option that was rejected: device-only audit history like the daily welcome key.
31. **The saved record is a structured snapshot of the three audit steps** (habits, baselines, workout goal — what you noted for each), plus when you kept it. Not a free-form life essay. The reason: enough to reread last year; stays tied to what the app tracks.

## Choices that are not confirmed

_None._

## Grill status

Owner confirmed the decision list and scope (decision 27) on 2026-12-05. Holes H1–H3 closed 2026-12-05 (decisions 28–31). Spec agreed 2026-12-05 — this log is append-only from here. Stories cut approved and written 2026-12-05: US-069 – US-073 in v1.14.0. Next step: `implement` (one story at a time).

## After agreed

32. **Year audit edits habits and baselines in place** (HabitForm / BaselineForm on the audit screen). Tapping a row or Add does not leave the flow. Choosing Keep / Tweak / Add still labels the Keep this snapshot; an edit while on Keep bumps the choice to Tweak or Add. Workout goal still opens the plan or new-plan screens, because that is a multi-step wizard. This changes decision 14's "deep-links into the real Settings" for habits and baselines. The reason: the owner wants a seamless audit on a phone. An option that was rejected: keep every change as a Settings hop.
33. **Year wrap is full-screen on the phone:** the bottom nav and Mascot peek hide on `/year/[year]/wrap`, and the slideshow fills the viewport with safe-area padding. Big numbers stay on one line. The reason: hands-on testing showed clipped text and a cramped stage with the nav still up.
34. **The last Year wrap slide plays a unique Mascot action, wrapFinale** (triple leap, spin, confetti sway), after a random way in, with floating field-colour sparks around the star. Not the session-done dance and not the December invite wrapDance. With Mascot motion off or reduced motion, the star stands idle. The reason: the owner wants a fun year's-end beat inspired by workout complete, but its own move.
35. **Year audit has no Keep / Tweak / Add toggle.** Each step is review + edit/add in place, then Next. Keep this snapshots the live habits, baselines, and goal as they are. This changes decision 14's keep/tweak/add choices as a UI. The reason: with inline edit, the toggle duplicated the action and confused the flow.
36. **Year audit can remove a habit or baseline in place.** The list is tap-to-open; Remove lives in the edit sheet (with a Keep it / Remove confirm). Logs stay on the device as today. The reason: the owner needs to drop things during the yearly check, and row-level Edit/Remove/Sure buttons were confusing on a phone.
37. **Insights gets no "Last year" range.** To look at a past year in charts, you use Custom (1 January to 31 December). The reason: Custom already covers it, and the range bar stays at five choices. An option that was rejected: a "Last year" preset, raised because YTD is almost empty in early January.
38. **The year boundary needs no rollover step.** Every record keeps its own local date, and Year home, Year wrap, and kept audits read those dates each time. On 1 January nothing is moved, copied, or cleared. A kept audit is one record per year, so a 2027 Keep this leaves 2026 as it was. To check it by hand, fake the device date in a private window (so no fake-dated logs reach real data) and step through December, early January, March, and the next December. The reason: the owner has users now and wants to be sure that 2026 stays whole and apart in 2027. What happens when the app returns across a day boundary is in [App reopen](../app-reopen/decision-log.md).
