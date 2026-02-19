# ========================
# Dependencies Stage
# ========================
FROM node:22-alpine3.20 AS deps

# Upgrade APK repositories to fix all BusyBox / OpenSSL vulnerabilities
RUN apk update && apk upgrade && apk add --no-cache libc6-compat

WORKDIR /app

# Install minimal dependencies for Node
RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# ========================
# Build Stage
# ========================
FROM node:22-alpine3.20 AS builder
RUN apk update && apk upgrade
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Disable telemetry during build
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# ========================
# Production Stage
# ========================
FROM node:22-alpine3.20 AS runner
RUN apk update && apk upgrade
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV TZ=Africa/Lagos
ENV NEXT_TELEMETRY_DISABLED 1

# Create non-root user
RUN addgroup -S nodejs -g 1001 \
&& adduser -S appuser -u 1001

# --- FIX START ---
# 1. Copy public folder (images, icons)
COPY --from=builder /app/public ./public

# 2. Copy the standalone build (System dependencies + JS code)
#    Note: This REPLACES copying node_modules manually
COPY --from=builder --chown=appuser:nodejs /app/.next/standalone ./

# 3. Copy static assets (CSS, Images generated during build)
COPY --from=builder --chown=appuser:nodejs /app/.next/static ./.next/static
# --- FIX END ---

USER appuser

EXPOSE 3000

# Start command for Next.js Standalone
CMD ["node", "server.js"]
 
