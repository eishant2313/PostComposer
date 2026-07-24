# syntax=docker/dockerfile:1

# ---- deps: install once, reused by the final stage ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev

# ---- runtime image ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Run as a non-root user rather than the container's default root.
RUN addgroup -g 1001 -S nodejs && adduser -S postcomposer -u 1001

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN chown -R postcomposer:nodejs /app
USER postcomposer

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "server.js"]
