FROM node:20.16-alpine as build-stage

WORKDIR /tmp/build

RUN corepack enable && corepack prepare pnpm@latest

COPY . .

ARG NODE_AUTH_TOKEN

ENV NODE_AUTH_TOKEN=$NODE_AUTH_TOKEN

RUN echo "//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}" | tee -a .npmrc >/dev/null

RUN pnpm install --no-frozen-lockfile

RUN pnpm run build

RUN pnpm prune --production

FROM node:20.16-alpine

RUN corepack enable && corepack prepare pnpm@latest

COPY --from=build-stage /tmp/build/package.json .
COPY --from=build-stage /tmp/build/node_modules ./node_modules
COPY --from=build-stage /tmp/build/.next .next
COPY --from=build-stage /tmp/build/next.config.js ./next.config.js
COPY --from=build-stage /tmp/build/public ./public

CMD ["pnpm", "run", "start"]