[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-070

# US-070 — Year Home and Year Wrap

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** [US-069](./US-069-more-flyout.md) (More flyout)
>
> **As built:** `/year` and `/year/[year]/wrap`; slide rules in `src/lib/year/wrap.ts` (tested). More flyout has Year + Settings.
>
> **Scope:** [Year rituals spec](../../initiatives/year-rituals/spec.md), in scope 1–10, 19, 21, 28 (Year home access after December).

As a **fitness user**, I want a Year home under More and a Year wrap slideshow built from my logs when I open it, so that I can look back at a year as a story, not only as charts.

---

## Requirements

1. Year in More
   a. The More flyout shall include Year and Settings only (for this release).
   b. Year shall open Year home.
2. Year home
   a. Year home shall list calendar years the user can open a wrap for: each past year that has any logs, and the current year when today is 1–31 December (the year ending).
   b. For each listed year, the user shall be able to open Year wrap.
   c. Year wrap and Year audit shall be separate entries (audit arrives in US-071); this story shall not combine them into one flow.
   d. The product words on screen shall be **Year wrap** and **Year home** (and **Year audit** when that door exists).
3. Year wrap slideshow
   a. Year wrap shall be a slideshow for one calendar year, fun to tap through.
   b. It shall build from the logs at the moment the user opens it. Opening again shall rebuild so the numbers match that day.
   c. It shall tell what the user logged that year for trackers that are on — not a plan for next year.
   d. Starting slide topics, in order, skipping a slide when that tracker is off or has no data for the year: Hello / your year; Workouts logged; Biggest lift or volume highlight; Habits highlight; Activity mix peek; Mood or streak highlight; Closing line from the star.
   e. A thin year (almost no logs) shall still open a short honest wrap with no fake stats.
   f. There shall be no share, export card, or social post on wrap.
4. No mid-year wrap product
   a. Year home shall not offer a mid-year check-in wrap for the current year outside December.

---

## Acceptance Criteria

1. Year in More
   a. Given US-069 is built, when the user opens More, then the flyout shows Year and Settings.
   b. Given More is open, when the user taps Year, then Year home opens.
2. Year home
   a. Given debug data with sessions and habit logs in 2026, and today is 5 December 2026, when Year home opens, then 2026 is listed and the user can open Year wrap for 2026.
   b. Given logs only in 2026, and today is 15 March 2027, when Year home opens, then 2026 is listed as a past year and 2027 is not offered for wrap.
   - **Needed data:** at least one calendar year of logs (extend debug data if the last 180 days are not enough for the year under test).
3. Year wrap slideshow
   a. Given Workout and Habits on, with sessions and Water logs in 2026, when the user opens Year wrap for 2026, then slides include Hello, Workouts, a lift or volume highlight, Habits, and a closing line, and there is no share control.
   b. Given Activity off for the whole look-back, when the user opens that year's wrap, then there is no Activity mix slide.
   c. Given a year with almost no logs, when the user opens wrap, then they see a short honest message and no invented workout totals.
   d. Given wrap showed 40 workouts, when the user logs another session for that year and opens wrap again, then the workout count is 41.
4. No mid-year wrap
   a. Given today is 15 July 2026, when Year home opens, then 2026 is not offered as a wrap year.

---

## Tests

- **Wrap slides for a year:** logs + toggles + calendar year in; ordered slide list out (skips empty/off). Cases: thin year, workout-only, all trackers on with data.

---

## Related Docs

- [Navigation](../../architecture/navigation.md)
- [Routes](../../architecture/routes.md)
- [Insights](../../architecture/insights.md) (existing year-range charts; wrap is separate)
- [Debug data](../../architecture/debug-data.md)
- [Year rituals spec](../../initiatives/year-rituals/spec.md)
