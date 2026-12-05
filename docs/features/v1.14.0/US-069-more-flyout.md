[Wiki](../../README.md) › [Features](../README.md) › [v1.14.0](./README.md) › US-069

# US-069 — More Flyout

> **Status:** Built — waiting on hands-on testing · **Persona:** Fitness user · **Depends on:** none
>
> **As built:** More tab opens `MoreFlyout.svelte` with Settings; bottom bar is Overview · Workout · Insights · More.
>
> **Scope:** [Year rituals spec](../../initiatives/year-rituals/spec.md), in scope 20, 20 a. Year joins the flyout in [US-070](./US-070-year-home-and-wrap.md) (spec 21).

As a **fitness user**, I want a More tab that opens a flyout for Settings, so that the bottom bar stays short for daily logging and rare destinations have room to grow.

---

## Requirements

1. Bottom bar
   a. The bottom bar shall show Overview, Workout (while Workout is on), Insights, and More.
   b. Settings shall not be a bottom tab.
2. More flyout
   a. A tap on More shall open a flyout.
   b. The flyout shall include a Settings row that opens the Settings hub.
   c. The Settings hub and every Settings page shall work the same as before, reached from More.
3. Workout off
   a. With Workout off, the bar shall show Overview, Insights, and More (no Workout tab), as today hides Workout.

---

## Acceptance Criteria

1. Bottom bar
   a. Given Workout is on, when the user looks at the bottom bar, then it shows Overview, Workout, Insights, and More, and not Settings.
   b. Given Workout is off, when the user looks at the bottom bar, then it shows Overview, Insights, and More.
2. More flyout
   a. Given the user is on Overview, when they tap More and then Settings, then the Settings hub opens.
   b. Given the Settings hub is open from More, when they open Personalization and change density, then the change applies at once, as today.
   c. Given an old link to `/settings`, when the user opens it, then the Settings hub still opens.

---

## Related Docs

- [Navigation](../../architecture/navigation.md)
- [Routes](../../architecture/routes.md)
- [Settings](../../architecture/settings.md)
- [Year rituals spec](../../initiatives/year-rituals/spec.md)
