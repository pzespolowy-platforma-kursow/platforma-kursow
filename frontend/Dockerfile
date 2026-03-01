FROM node:alpine

WORKDIR /app

COPY package*.json ./

EXPOSE 4173
EXPOSE 5173
RUN npm install

COPY . . 

RUN chmod +x ./entrypoint.sh
RUN npm run build

ENTRYPOINT [ "npm", "run", "dev" ]