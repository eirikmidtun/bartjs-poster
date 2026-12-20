FROM node:26-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN npm install --global pnpm@11.25.0

FROM base AS deps

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts

FROM base AS build

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# NEXT_PUBLIC_* values are embedded into the browser bundle during the build.
# Keep the optional local WebLLM feature disabled unless explicitly enabled.
ARG NEXT_PUBLIC_ENABLE_WEBLLM_SUMMARIES=false
ARG NEXT_PUBLIC_WEBLLM_MODEL_ID=Qwen3.5-4B-q4f16_1-MLC
ENV NEXT_PUBLIC_ENABLE_WEBLLM_SUMMARIES=$NEXT_PUBLIC_ENABLE_WEBLLM_SUMMARIES
ENV NEXT_PUBLIC_WEBLLM_MODEL_ID=$NEXT_PUBLIC_WEBLLM_MODEL_ID

RUN pnpm build

FROM node:26-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
