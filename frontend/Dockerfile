FROM node:22.23.5-alpine3.24 AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY vite.config.js ./
COPY index.html ./
COPY src ./src
COPY public ./public

ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

FROM nginx/nginx-unprivileged:1.30.8-alpine AS runtime

COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

USER 101
EXPOSE 8080
