FROM node:20-alpine

WORKDIR /app
COPY package.json ./
COPY src ./src
COPY .env.example ./

ENV PORT=4000
EXPOSE 4000

CMD ["node", "src/server.js"]
