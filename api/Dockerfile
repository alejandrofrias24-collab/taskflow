FROM node:22.23.5-alpine3.24 AS production-dependencies

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22.23.5-alpine3.24 AS runtime

ENV NODE_ENV=production
WORKDIR /app

COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node src ./src

USER node

EXPOSE 3000
CMD ["node", "src/server.js"]
