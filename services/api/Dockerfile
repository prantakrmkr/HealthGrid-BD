# Multi-stage Dockerfile for the NestJS API (services/api)
FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY services/api/package.json ./services/api/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/config/package.json ./packages/config/
COPY packages/fhir/package.json ./packages/fhir/
RUN pnpm install --frozen-lockfile || pnpm install

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm --filter @healthgrid/api build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/services/api/dist ./services/api/dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/services/api/package.json ./services/api/package.json
EXPOSE 4000
CMD ["node", "services/api/dist/main.js"]
