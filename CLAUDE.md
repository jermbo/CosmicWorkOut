# Cosmic Workout

A client-only, offline-first SvelteKit fitness tracker. No backend, no accounts, no sync — all data lives on the device (IndexedDB + localStorage).

## The docs are the project's memory

Everything durable lives in [`docs/`](docs/README.md) — vision, architecture, per-feature stories, and the glossary. Treat that wiki as the **single source of truth**.

- **Start at** [`docs/README.md`](docs/README.md) (the wiki home: one page per part of the app).
- **Project facts and doc rules:** [`docs/standards/project.md`](docs/standards/project.md). Wiki pages follow the docs-wiki rules; the docs check enforces them.
- **Vocabulary:** [`docs/glossary.md`](docs/glossary.md) — Discipline, Routine, Item, Activity, Habit, and where new movement types belong.
- **How we work:** [Working agreement](docs/standards/working-agreement.md).

**Do not keep project knowledge in tool-specific or session memory.** When a decision is locked or behavior changes, write it into the relevant `docs/` page in the same change — see [Project facts](docs/standards/project.md). If it isn't in the docs, it doesn't persist.

## Run it — in Docker only

**Never run `npm`, `npx`, or `node` for this project on the host.** Packages install and run only in the container. If Docker is not running, stop and ask the user to start it. Do not fall back to the host.

| Task                           | Command                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------- |
| Start (localhost:5678)         | `docker compose up --build -d`                                                    |
| Stop                           | `docker compose stop`                                                             |
| Log                            | `docker compose logs --tail 50 app`                                               |
| Test                           | `docker compose exec -T app npm test`                                             |
| Type check                     | `docker compose exec -T app npm run check`                                        |
| Build                          | `docker compose exec -T app npm run build`                                        |
| Docs check                     | `docker compose exec -T app npm run docs:links`                                   |
| Lint and format, then copy out | `docker compose exec -T app npm run lint`, `docker compose cp app:/app/src/. src` |
| Add a package (ask first)      | `docker compose run --rm packages add <name>`, then start again                   |

Saved files reach the container by themselves. After a change to a file in the project root, run the start command again. How it works: [Docker setup](docs/standards/docker.md). Every script: [Project facts](docs/standards/project.md).
