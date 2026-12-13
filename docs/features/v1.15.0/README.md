[Wiki](../../README.md) › [Features](../README.md) › v1.15.0

# v1.15.0 — App reopen

> **Status:** Ready — no story built yet.

A fresh load of the app stamps the name **Cosmic Workout** onto the screen, and the name is spelled one way everywhere. Scope: [App reopen spec](../../initiatives/app-reopen/spec.md). Reasons: [decision log](../../initiatives/app-reopen/decision-log.md). Words: [glossary](../../initiatives/app-reopen/glossary.md).

---

## Stories

| Story                                  | Title                        | Persona      | Depends on | Status |
| -------------------------------------- | ---------------------------- | ------------ | ---------- | ------ |
| [US-081](./US-081-fresh-load-intro.md) | Fresh-load Intro             | Fitness user | —          | Ready  |
| [US-082](./US-082-one-spelling.md)     | One Spelling: Cosmic Workout | Fitness user | —          | Ready  |

In scope 10 and 11 of the spec (the logging date, and a workout past midnight) change nothing, so they have no story.

## Steps of the work

The stories of one step can be built at the same time. Each story changes its architecture pages before its code, per the [user story standards](../../standards/user-story-standards.md#the-page-comes-first).

1. US-081, US-082. They share one line: the loading label in the root layout. Built at the same time, expect a small conflict there.

## Architecture pages to change

- [Boot](../../architecture/boot.md): the intro plays over the startup steps (US-081)
- [Mascot](../../architecture/mascot.md): the daily welcome comes after the intro (US-081)
- [Personalization](../../architecture/personalization.md): Mascot motion does not change the intro (US-081)
- [Glossary](../../glossary.md): Cosmic Workout, fresh load, return, intro (US-081, US-082)
- Every docs page that names the app: "Cosmic Workout" (US-082)
