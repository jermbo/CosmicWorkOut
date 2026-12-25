---
name: Project facts
description: 'The facts of this project that the doc rules and the tools need: the stack, the commands, the docs folders, and which rules apply.'
altitude: exact
tags:
  - standards
parent: ../README.md
---

[Wiki](../README.md) / Project facts

# Project facts

This page holds the facts about the project that a contributor or a tool must know before the first change. Each fact has one row, so a tool can read it.

## The facts

| Fact                | Value                                                                                                                                                                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product             | Cosmic Workout — an offline-first tracker for training and daily habits, one user per device                                                                                                                                                                     |
| Stack               | Svelte 5, SvelteKit with the static adapter, TypeScript, Vite                                                                                                                                                                                                    |
| Server              | None. The app runs only in the browser                                                                                                                                                                                                                           |
| Data                | IndexedDB and localStorage, on the device                                                                                                                                                                                                                        |
| Install             | `docker compose up --build -d` installs from the lockfile, inside the container. Never run `npm install` on your computer                                                                                                                                        |
| Run                 | `docker compose up --build -d` — http://localhost:5678, this computer only. Stop: `docker compose stop`. Log: `docker compose logs -f app`                                                                                                                       |
| Run a script        | `docker compose exec app npm run <script>`, while the app is up. The rows below name the script                                                                                                                                                                  |
| Add a package       | `docker compose run --rm packages add <name>`, then start again. It changes only `package.json` and the lockfile                                                                                                                                                 |
| Copy results out    | `docker compose cp app:/app/src/. src` — for the scripts that write files. The same form works for `static` and `docs`                                                                                                                                           |
| Build               | `npm run build`. The [README](../../README.md) has the command that serves the result                                                                                                                                                                            |
| Test                | `npm test` — Node's own test runner, pure modules only; runs every `src/**/*.test.ts`                                                                                                                                                                            |
| Type check          | `npm run check`                                                                                                                                                                                                                                                  |
| Lint and format     | `npm run lint` (writes fixes), `npm run format`. Then copy the results out                                                                                                                                                                                       |
| Docs check          | `npm run docs:links` — links, anchors, page parts, and settings coverage. It fails on an error                                                                                                                                                                   |
| App icons           | `npm run icons` — draws the icon files in `static/` from the Mascot's pixel maps. Run it after a change to the star, then copy `static` out                                                                                                                      |
| Colors              | `npm run tokens` — copies the color tokens in `src/app.css` into `src/lib/tokens.generated.ts`. Dev and build run it in the container. After a color change, run it and copy `src` out. Edit colors in `app.css` only; `npm test` fails when the output is stale |
| Where values live   | App name and slug: `src/lib/app.ts`. localStorage keys: `src/lib/storageKeys.ts`. Colors: `src/app.css`. The manifest and `src/app.html` are static files, set by hand                                                                                           |
| Inspect data        | Browser tools → Application → IndexedDB → `cosmic-workout`; localStorage keys start with `cwout:`                                                                                                                                                                |
| Docs root           | `docs/`                                                                                                                                                                                                                                                          |
| Wiki pages          | `docs/README.md`, `docs/vision.md`, `docs/principles.md`, `docs/glossary.md`, `docs/architecture/`, `docs/standards/`                                                                                                                                            |
| Not wiki pages      | `docs/features/` (stories, release lists, backlog), `docs/initiatives/` (work notes), `docs/_inspiration/` (design files)                                                                                                                                        |
| Page rules          | [Page rules](page-rules.md)                                                                                                                                                                                                                                      |
| Story rules         | [User story standards](user-story-standards.md)                                                                                                                                                                                                                  |
| How code is written | [Working agreement](working-agreement.md)                                                                                                                                                                                                                        |

Packages run only in a container, to limit what a bad one can do. The [Docker setup](docker.md) page tells how, and what it does not protect.

## Why the docs are the memory

A contributor can be a person or an agent, and an agent forgets each session. So a decision that is not in `docs/` does not persist. When a rule or a behavior changes, the page that tells it changes in the same commit. A new feature or rule gets its page first, and the code comes after the page.

Run the docs check before each commit. It finds broken links and missing page parts. It also finds a setting in the code that the [settings object](../architecture/settings-object.md) page does not name.

## Where a new page goes

A page that tells what the app does goes in `architecture/`, at the altitude that fits its question. A story goes in `features/<version>/`. A plan for work that is not in a version goes in the [backlog](../features/backlog.md). Notes from one piece of work, such as an audit, go in `initiatives/<slug>/`.

## Further reading

- [Glossary](../glossary.md): the words that every page must use.
