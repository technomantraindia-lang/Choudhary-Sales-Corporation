# Choudhary Sales Corporation website. One container runs the website and the admin panel.
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY . .
# These two values are only used while building. The real values come from .env at run time.
ENV PAYLOAD_SECRET=build-time-only-value DATABASE_URI=file:/tmp/build.db SITE_URL=http://localhost:3000
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app ./
# The database, uploaded pictures and backups live in these folders. docker-compose.yml mounts them as volumes.
RUN mkdir -p /app/data /app/media /app/backups && chown -R node:node /app/data /app/media /app/backups /app/.next
USER node
EXPOSE 3000
# Apply database changes, then start the site.
CMD ["sh", "-c", "npx payload migrate && npm run start -- -p 3000"]
