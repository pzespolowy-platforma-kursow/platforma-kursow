-- Migration: add short_description to courses
-- Generated manually because DB is not reachable from this environment.

ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "short_description" TEXT;
