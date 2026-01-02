#!/bin/sh
set -e

echo "⏳ Waiting for database..."

until nc -z database 5432; do
  sleep 1
done

echo "✅ Database is up"

echo "🧬 Prisma generate"
npx prisma generate

echo "🗄 Prisma migrate deploy"
npx prisma migrate deploy
npx prisma db seed
echo "🚀 Starting NestJS"
exec npm run start:dev
