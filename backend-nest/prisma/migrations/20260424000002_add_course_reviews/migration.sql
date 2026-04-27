-- Migration: add coursereviews table

CREATE TABLE IF NOT EXISTS "coursereviews" (
  "uniqueid"  SERIAL PRIMARY KEY,
  "userId"    INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "courseId"  INTEGER NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
  "content"   TEXT NOT NULL,
  "createdAt" TIMESTAMP(6) NOT NULL DEFAULT NOW(),
  CONSTRAINT "unique_user_course_review" UNIQUE ("userId", "courseId")
);

CREATE INDEX IF NOT EXISTS "idx_coursereview_courseid" ON "coursereviews"("courseId");
