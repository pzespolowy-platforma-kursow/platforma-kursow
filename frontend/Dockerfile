FROM node:alpine

WORKDIR /app

COPY package*.json ./

EXPOSE 4173
EXPOSE 5173
RUN npm install

COPY . . 
RUN npm run build

# Run dev server directly inside the container (Vite binds to 0.0.0.0)
CMD ["npm", "run", "dev"]