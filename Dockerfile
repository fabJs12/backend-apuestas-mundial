# --- Base Stage ---
FROM node:20-alpine AS base

# Install pnpm globally
RUN npm install -g pnpm

WORKDIR /app

# Copy dependency files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy config and source files
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY prisma ./prisma/
COPY src ./src/

# Generate Prisma client
RUN pnpm exec prisma generate

# Build the project
RUN pnpm run build

# --- Runner Stage ---
FROM node:20-alpine AS runner

WORKDIR /app

# Copy only built assets and node_modules from base stage
COPY --from=base /app/dist ./dist
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/package.json ./package.json
COPY --from=base /app/prisma ./prisma

EXPOSE 3000

ENV NODE_ENV=production

# Run start script
CMD ["node", "dist/src/main.js"]
