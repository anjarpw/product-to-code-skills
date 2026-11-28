# Node 24 runs server.ts directly (type stripping), so there is no build step.
FROM node:24-alpine
WORKDIR /app
COPY package.json server.ts options.json catalog.json ./
COPY scaffolds ./scaffolds
USER node
ENTRYPOINT ["node", "server.ts"]
