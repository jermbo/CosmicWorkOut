---
name: Docker setup
description: 'How local development runs inside Docker, what that protects your computer from, and what it does not.'
altitude: part
tags:
  - standards
  - docker
parent: project.md
---

[Wiki](../README.md) / [Project facts](project.md) / Docker setup

# Docker setup

Every package that this project installs is code from a stranger. So packages install and run only inside a container, where a bad one can do little harm. This setup is for local development only; Vercel makes the live site without it.

## How a saved file reaches the browser

```mermaid
flowchart LR
  F["Your files"] -->|"read-only"| S["/source"]
  S -->|"copied each half second"| A["/app"]
  A --> V["Dev server"]
  V -->|"port 5678"| B["Your browser"]
```

The container sees five folders, read-only: `src`, `static`, `scripts`, `docs`, and `docker`. The script `docker/entrypoint.mjs` copies them to `/app` and keeps copying each change. The copy is needed because the dev server writes files next to the source.

The files in the project root, such as `vite.config.ts` and `package.json`, are part of the image. After you change one, run `docker compose up --build -d` again. A new folder in the root needs its own line in `compose.yaml`; a new root file needs one in `.dockerignore`.

## Commands that change source files

`lint`, `format`, `tokens`, and `icons` change only the copy in the container. Copy the result out, then read it with `git diff`. Run them while the app is up, because lint needs files that the dev server makes. A restart discards results that you did not copy out.

## What it protects

- A package cannot read your home folder, SSH keys, Git login, `.git`, or a `.env` file.
- It cannot change your source. It runs as a normal user with no special rights.
- Install scripts are off, and the lockfile fixes each version.
- `packages add` refuses a release that is less than 7 days old.
- Only this computer can open the app.

## What it does not protect

- A bad package can still use the internet, and it can read the source.
- It can put code in the app, which then runs in your browser.
- It can change the files that you copy out, so read the diff.
- Editor extensions can run code from the `node_modules` folder on your computer. That folder is for editor hints only.

## Further reading

- [Tech stack](../architecture/tech-stack.md): the packages, and why there are so few.
