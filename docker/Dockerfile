# Local development only. The deployed site is built by Vercel and never uses this file.
# How it works: docs/standards/docker.md

FROM node:26.5.0-slim AS base
COPY docker/entrypoint.mjs docker/packages.sh /opt/docker/
RUN mkdir /app && chown node:node /app
USER node
WORKDIR /app

FROM base AS app
# Packages come first, so they stay cached until one of these three files changes.
COPY --chown=node:node package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts --no-audit --no-fund
# Config files from the project root. The folders are shared by compose.yaml instead.
COPY --chown=node:node . ./
ENTRYPOINT ["node", "/opt/docker/entrypoint.mjs"]
CMD ["npm", "run", "dev"]
