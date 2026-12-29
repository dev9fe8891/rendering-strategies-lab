FROM node:22-alpine AS build

WORKDIR /app

COPY package.json ./
COPY scripts ./scripts
COPY src ./src
COPY public ./public

RUN npm run build


FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DELAY_MS=1200
ENV ISR_REVALIDATE_SECONDS=15

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/src ./src
COPY --from=build /app/public ./public
COPY --from=build /app/generated/ssg ./generated/ssg

EXPOSE 3000

CMD ["node", "src/server/server.js"]