# =============================================================
# Backend Dockerfile -- BK English Center API
# Multi-stage: deps (prune devDeps) -> runner (minimal image)
# =============================================================

# ── Stage 1: install production dependencies only ─────────────
FROM node:22-alpine AS deps
WORKDIR /app

COPY package*.json ./
# npm ci respects package-lock.json for reproducible installs
RUN npm ci --omit=dev --ignore-scripts

# ── Stage 2: lean production image ───────────────────────────
FROM node:22-alpine AS runner

# Security: run as non-root user
RUN addgroup -S bkec && adduser -S bkec -G bkec

WORKDIR /app

# Copy only what the app needs
COPY --chown=bkec:bkec --from=deps /app/node_modules ./node_modules
COPY --chown=bkec:bkec . .

# Remove dev-only files from the final image
RUN rm -rf nodemon.json .env .env.* .gitignore \
           "readme.txt.txt" "*.test.js"

USER bkec

EXPOSE 3000

# Healthcheck: ping the /users endpoint (public route)
HEALTHCHECK --interval=20s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/courses || exit 1

CMD ["node", "index.js"]
