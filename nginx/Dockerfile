# Build context is the repository root (see docker-compose.yml).

# --- Stage 1: build the React frontend into static files
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

# --- Stage 2: nginx serves the frontend and proxies /api and /ws to the backend over HTTPS
FROM nginx:1.27-alpine
RUN apk add --no-cache openssl
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx/gen-cert.sh /docker-entrypoint.d/10-gen-cert.sh
RUN chmod +x /docker-entrypoint.d/10-gen-cert.sh
COPY --from=frontend /app/dist /usr/share/nginx/html
EXPOSE 443
