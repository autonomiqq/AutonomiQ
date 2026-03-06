# Production build Dockerfile
FROM node:20-alpine
WORKDIR /app

# Enable pnpm
RUN npm install -g pnpm

# Install dependencies
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --no-frozen-lockfile

# Copy source and build
COPY . .
RUN pnpm build

# Final production stage
ENV NODE_ENV=production
EXPOSE 3000

# Start next
CMD ["pnpm", "start"]
