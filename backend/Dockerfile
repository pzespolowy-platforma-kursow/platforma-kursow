FROM node:alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .
RUN chmod +x ./entrypoint.sh

EXPOSE 4000
ENTRYPOINT [ "./entrypoint.sh" ]