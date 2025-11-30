FROM node:alpine

WORKDIR /app

COPY . /app

RUN chmod +x ./entrypoint.sh

RUN npm install

ENTRYPOINT [ "./entrypoint.sh" ]