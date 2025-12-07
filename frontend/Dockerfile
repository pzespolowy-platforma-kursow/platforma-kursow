FROM node:alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . . 

RUN chmod +x ./entrypoint.sh
RUN npm run build

ENTRYPOINT [ "./entrypoint.sh" ]