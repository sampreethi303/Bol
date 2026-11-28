FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 3200

ENV NODE_ENV=production
ENV PORT=3200

CMD ["npm", "start"]
