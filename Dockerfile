FROM node:22-bookworm-slim AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

FROM node:22-bookworm-slim AS server-deps
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080

COPY --from=server-deps /app/node_modules ./node_modules
COPY package*.json ./
COPY server ./server
COPY schema.sql ./schema.sql
COPY --from=client-build /app/client/dist ./client/dist

EXPOSE 8080
CMD ["node", "server/index.js"]
