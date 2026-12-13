---
name: Navigation
description: 'How you move around Cosmic Workout: the four tabs and the More flyout, the cards that open each tracker, and the overlays that a session uses.'
altitude: part
tags:
  - navigation
  - screens
parent: system.md
---

[Wiki](../README.md) / [System](system.md) / Navigation

# Navigation

The app has few tabs and many cards. This page tells how you reach each screen, and why a session never makes you leave the screen that you are on. The exact list of addresses, and which toggle each one needs, is in [routes](routes.md).

## Four tabs at the bottom

The bottom bar has four tabs: **Overview**, **Workout**, **Insights**, and **More**. The Workout tab shows only while Workout is on, so with Workout off the bar has three tabs. Settings is not a tab; you reach it from More. The bar keeps few permanent places on purpose. Habits, Activity log, Health, and Baselines have no tab; you reach each one from its card on the Overview. **Year wrap** hides the bar (and the peek star) so the slideshow can fill the phone.

## More opens a flyout

More is the only tab that is not a page. A tap on More opens a flyout, a sheet that rises from the bottom, with one row for each rare destination. It has two rows: **Year**, which opens Year home, and **Settings**, which opens the Settings hub. A tap on the backdrop, the close button, or a row closes the flyout. The More tab shows as current on a Year or Settings page. The [Year rituals](year-rituals.md) page tells what the Year row opens. A new destination adds a row to the flyout, not a tab. The old address `/settings` still opens the hub.

## Cards open the trackers

Each card on the Overview is a door. You tap the Habits card, and the Habits screen opens for the logging date. You tap Back, and you are on the Overview again. So the bottom bar stays short, and each tracker is one tap away. The [Overview screen](overview-screen.md) page tells what each card shows.

## Overlays for the session

A session is not a page. When you start a routine, the session opens as an overlay above the app. The result screen and the crash-recovery banner are overlays too. They live in the root layout, so they work above any screen, and a tap on a tab cannot end a session by accident. The [session lifecycle](session-lifecycle.md) page tells how a session starts and ends.

## Page changes

When you change the page, the old page drops away and the new one rises in, and the bottom bar holds still. The motion is short, so it shows where you went without making you wait. Only the paper block of the current tab moves: it glides from the old tab to the new one and settles with a small spring, so your eye follows it to the place that you chose. With reduced motion, the page and the block change at once.

## Settings is a hub

The Settings row in the More flyout opens a hub with one row for each feature and each app area. Each row opens its own page. The [settings](settings.md) page tells what is on each one.

## Further reading

- [Feature toggles](feature-toggles.md): why a tab or a card can be hidden.
