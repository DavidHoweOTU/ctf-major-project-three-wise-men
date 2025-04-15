FROM node:20-alpine

WORKDIR /twm

COPY package*.json ./

RUN npm install --only=production
RUN apk update && apk add file

COPY . .

EXPOSE 9000

CMD ["node", "index.js"]