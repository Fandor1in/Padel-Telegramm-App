## Stage 1: build the frontend
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* tsconfig.json vite.config.ts ./
COPY src ./src
COPY index.html ./

RUN npm install
RUN npm run build

## Stage 2: serve the built files with a lightweight web server
FROM nginx:1.25-alpine
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]