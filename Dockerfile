FROM node:20-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/server.js .
COPY --from=build /app/api ./api
COPY --from=build /app/package*.json ./
RUN npm ci --omit=dev
EXPOSE 8080
CMD ["node", "server.js"]
