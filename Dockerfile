# ========================
# 1️⃣ Dependencies Stage
# ========================
FROM node:22-alpine3.20 AS deps

WORKDIR /app

# Install only required system dependency
RUN apk add --no-cache libc6-compat

# Copy package files first (for better caching)
COPY package.json package-lock.json* ./

# Install exact dependencies
RUN npm ci

# ========================
# 2️⃣ Build Stage
# ========================
FROM node:22-alpine3.20 AS builder

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy project files
COPY . .

# Build Next.js app
RUN npm run build

# ========================
# 3️⃣ Production Stage
# ========================
FROM node:22-alpine3.20 AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3001
ENV TZ=Africa/Lagos

# Create non-root user
RUN addgroup -S nodejs -g 1001 \
 && adduser -S appuser -u 1001 -G nodejs

# Copy built application
COPY --from=builder --chown=appuser:nodejs /app ./

USER appuser

EXPOSE 3001
EXPOSE 8080

# Start production server
CMD ["npm", "start"]
