FROM node:26-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
ARG REVISION
ENV GIT_COMMIT_SHA=$REVISION
COPY --chown=node:node .next/standalone/ ./
COPY --chown=node:node .next/static/ ./.next/static/
COPY --chown=node:node public/ ./public/
COPY --chown=node:node data/generated/dataset.json ./data/generated/dataset.json
COPY node_modules/postgres/ ./node_modules/postgres/
COPY scripts/start-portal.mjs ./start-portal.mjs
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(async response => { if (!response.ok || !(await response.json()).ok) process.exit(1) }).catch(() => process.exit(1))"]
CMD ["node", "start-portal.mjs"]
