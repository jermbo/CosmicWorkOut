---
name: Settings
description: 'How Settings is laid out: one hub row for each feature and each app area, a page behind each row, and where the rare and risky actions live.'
altitude: part
tags:
  - settings
parent: ../README.md
---

[Wiki](../README.md) / Settings

# Settings

Settings is the place where you decide what the app tracks and how it feels. It has few options on purpose: each one costs attention, so an option must earn its row.

## One row for each feature

You reach Settings from the **More** tab at the bottom; it opens a flyout with a Settings row (see [navigation](navigation.md)). Settings is not a tab of its own. The row opens a hub, like the Settings app of a phone. It has two groups.

**Features** has one row each for Habits, Baselines, Workout, Activity, and Health. Each row shows On or Off, and some show a count, such as "4 active". You tap a row, and the page of that feature opens. The page holds the switch of the feature and everything that you manage for it: the list of habits with their order and colours, the list of baselines with their metrics, your activity types with hide, show, and rename. A feature page is never hidden, because it holds the switch that turns the feature on. While Workout is on, its page also holds **Rest timer** and **Overload suggestions**, which change the session. The [feature toggles](feature-toggles.md) page tells what a switch does.

**App** has three rows: Insights, Personalization, and Data & backup. Insights holds a switch for each chart. [Personalization](personalization.md) holds the weight unit, the density, haptics, sound, Mascot motion, and the order of the Overview cards.

## Why each feature has its own page

The design rule is "one row per feature; everything about it, one tap away". Each page stays short, and the hub shows at a glance what is on and what is off.

## Rare and risky actions live apart

Backups, restores, and clears are rare, and a clear cannot be undone. So they are not next to the switches that you use often. They are all on one page, Data & backup, which the [data and backup](data-and-backup.md) page tells about. Each clear asks for confirmation. The page also shows the date of the last backup and holds **Remind me after**, the gap of the backup reminder.

## Changes apply at once

There is no Save button. A switch or an option changes the app as soon as you tap it, and the app writes your settings to localStorage at once. A file backup and a full QR backup carry your settings. A QR backup of recent days does not, so each phone keeps its own feel when you only sync new records.

### Example

You want to start tracking your weight. You open Settings. Under Features, Health shows Off. You tap it, turn on the switch, and go back. The hub now shows Health On, a Health card appears on the Overview, and the Health Summary chart appears in Insights.

## Further reading

- [Routes](routes.md): the address of each Settings page.
- [Settings object](settings-object.md): every stored setting and its default.
