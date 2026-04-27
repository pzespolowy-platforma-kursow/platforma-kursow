-- Migration: add tags to courses
-- Generated manually because DB is not reachable from this environment.

ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
