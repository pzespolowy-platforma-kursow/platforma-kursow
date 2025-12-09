FROM node:18-bullseye-slim

WORKDIR /app

COPY package.json package-lock.json* ./

# copy prisma schema early so `prisma generate` (postinstall) can run
COPY prisma ./prisma

# install all dependencies (including dev) so we can build TypeScript
RUN apt-get update && apt-get install -y ca-certificates --no-install-recommends \
	&& rm -rf /var/lib/apt/lists/* \
	&& npm ci || npm install

# copy rest of the application
COPY . .

# build TS
RUN npm run build

# remove node_modules and reinstall only production dependencies for runtime
RUN rm -rf node_modules && npm ci --production || npm install --production

EXPOSE 3000
CMD ["node", "dist/main.js"]