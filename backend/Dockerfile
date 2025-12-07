FROM node:alpine

WORKDIR /app

COPY . /app

RUN chmod +x ./entrypoint.sh

RUN npm install

EXPOSE 3000
ENTRYPOINT [ "./entrypoint.sh" ]