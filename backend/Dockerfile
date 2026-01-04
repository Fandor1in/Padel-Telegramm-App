FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies and build the TypeScript sources.  Using a
# multi‑stage build keeps the runtime image small.
COPY package.json package-lock.json* tsconfig.json ./
COPY src ./src

RUN npm install
RUN npm run build

FROM node:20-alpine
WORKDIR /app

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

ENV NODE_ENV=production

EXPOSE 8080
CMD ["node", "dist/index.js"]