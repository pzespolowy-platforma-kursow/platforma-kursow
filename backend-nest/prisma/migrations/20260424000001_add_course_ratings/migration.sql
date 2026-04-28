-- Migration: add courseratings table

CREATE TABLE IF NOT EXISTS "courseratings" (
  "uniqueid"  SERIAL PRIMARY KEY,
  "userId"    INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "courseId"  INTEGER NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
  "rating"    INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
  "createdAt" TIMESTAMP(6) NOT NULL DEFAULT NOW(),
  CONSTRAINT "unique_user_course_rating" UNIQUE ("userId", "courseId")
);

CREATE INDEX IF NOT EXISTS "idx_courserating_courseid" ON "courseratings"("courseId");
