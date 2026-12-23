# Ảnh chạy app trên Railway (hoặc bất kỳ nơi nào chạy Docker).
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --omit=dev

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 DATABASE_PATH=/data/app.db
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/mcp ./mcp
COPY --from=build /app/next.config.mjs ./
EXPOSE 3000
CMD ["sh", "-c", "mkdir -p $(dirname $DATABASE_PATH) && exec node_modules/.bin/next start -H 0.0.0.0 -p ${PORT:-3000}"]
