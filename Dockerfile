# EventBook — Event Organiser SaaS
# Copyright (c) 2026 SPManchester Private Limited (https://www.spmanchester.com)

FROM node:22-alpine

WORKDIR /app

# Copy application source (zero external npm dependencies required)
COPY backend ./backend
COPY web ./web
COPY database ./database

ENV NODE_ENV=production
ENV PORT=4100
ENV HOST=0.0.0.0
ENV DB_PATH=/app/data/eventbook-organiser.sqlite

RUN mkdir -p /app/data

EXPOSE 4100

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4100/health || exit 1

CMD ["node", "backend/src/server.js"]
