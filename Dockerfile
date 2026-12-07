FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html vite.config.js ./
COPY src ./src
COPY shared ./shared
COPY public ./public
COPY scripts/build.mjs scripts/sw-template.js ./scripts/
RUN npm run build

FROM node:24-alpine AS production
ENV NODE_ENV=production PORT=8080 VOKORA_DATA_DIR=/data VOKORA_BACKUP_DIR=/backups
WORKDIR /app
RUN apk add --no-cache su-exec tzdata && mkdir /data /backups && chown node:node /data /backups
COPY package.json LICENSE ./
COPY --from=build /app/node_modules/fflate ./node_modules/fflate
COPY --from=build /app/dist ./dist
COPY server ./server
COPY shared ./shared
COPY scripts/docker-entrypoint.sh /usr/local/bin/vokora-entrypoint
RUN chmod +x /usr/local/bin/vokora-entrypoint
VOLUME ["/data", "/backups"]
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD node -e "fetch('http://127.0.0.1:8080/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["vokora-entrypoint"]
CMD ["node", "server/index.mjs"]
