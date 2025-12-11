-- Seed data aligned with bazadanych.sql expected tables
-- Assuming tables: users, courses, users_courses, checkpoints, course_materials

BEGIN;

-- Users
INSERT INTO "Users" (id, name, email, password)
VALUES
  (1, 'Alice', 'alice@example.com', 'password1'),
  (2, 'Bob', 'bob@example.com', 'password2'),
  (3, 'Carol', 'carol@example.com', 'password3'),
  (4, 'Dave', 'dave@example.com', 'password4')
ON CONFLICT DO NOTHING;

-- Courses
INSERT INTO "Courses" (id, "Name", "Author", "Access")
VALUES
  (1, 'React Basics', 1, 'public'),
  (2, 'Node.js API', 2, 'public'),
  (3, 'PostgreSQL Intro', 3, 'partial'),
  (4, 'Fullstack Project', 1, 'hidden')
ON CONFLICT DO NOTHING;

-- UsersCourses
INSERT INTO "UsersCourses" ("UserID", "CourseID")
VALUES
  (1, 1), (1, 4),
  (2, 2),
  (3, 3),
  (4, 1), (4, 2)
ON CONFLICT DO NOTHING;

-- Checkpoints
-- Using auto-generated UniqueID, so omit it
INSERT INTO "Checkpoints" (user_course_id, "Points")
SELECT uc."UniqueID", 10 FROM "UsersCourses" uc WHERE uc."CourseID" IN (1,2,3,4);

-- Course Materials (JSONB content)
INSERT INTO "CourseMaterials" ("Content", "Type", "Name", "CourseID")
VALUES
  ('{"type":"video","url":"https://example.com/react-intro"}', 'video', 'React Intro', 1),
  ('{"type":"article","url":"https://example.com/state-props"}', 'article', 'State & Props', 1),
  ('{"type":"code","repo":"https://github.com/example/node-api"}', 'code', 'Node API Repo', 2),
  ('{"type":"article","url":"https://example.com/postgres-basics"}', 'article', 'Postgres Basics', 3),
  ('{"type":"plan","items":["setup","api","ui"]}', 'plan', 'Project Plan', 4)
ON CONFLICT DO NOTHING;

COMMIT;
