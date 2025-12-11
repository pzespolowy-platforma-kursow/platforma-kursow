-- Seed data aligned with bazadanych.sql expected tables
-- Assuming tables: users, courses, users_courses, checkpoints, course_materials

BEGIN;

-- Users
INSERT INTO "Users" (id, name, email, password)
VALUES
  (1, 'Alice Lee', 'alice@example.com', 'password1'),
  (2, 'Bob Martin', 'bob@example.com', 'password2'),
  (3, 'Carol Nguyen', 'carol@example.com', 'password3'),
  (4, 'Dave Kowalski', 'dave@example.com', 'password4'),
  (5, 'Eve Nowak', 'eve@example.com', 'password5'),
  (6, 'Frank Zielinski', 'frank@example.com', 'password6'),
  (7, 'Grace Chen', 'grace@example.com', 'password7'),
  (8, 'Hank Adams', 'hank@example.com', 'password8'),
  (9, 'Ivy Kaczmarek', 'ivy@example.com', 'password9'),
  (10, 'Jack Smith', 'jack@example.com', 'password10')
ON CONFLICT DO NOTHING;

-- Courses
INSERT INTO "Courses" (id, "Name", "Author", "Access")
VALUES
  (1, 'React Basics', 1, 'public'),
  (2, 'Node.js API Development', 2, 'public'),
  (3, 'PostgreSQL Fundamentals', 3, 'partial'),
  (4, 'Fullstack Project Workshop', 1, 'hidden'),
  (5, 'Advanced React Patterns', 1, 'partial'),
  (6, 'TypeScript for JS Developers', 2, 'public'),
  (7, 'Docker & Containers', 4, 'public'),
  (8, 'Data Modeling with SQL', 3, 'partial'),
  (9, 'UI/UX Essentials', 7, 'public'),
  (10, 'Web Security Basics', 5, 'hidden')
ON CONFLICT DO NOTHING;

-- UsersCourses
INSERT INTO "UsersCourses" ("UserID", "CourseID")
VALUES
  (1, 1), (1, 4), (1, 5),
  (2, 2), (2, 6),
  (3, 3), (3, 8),
  (4, 1), (4, 2), (4, 7),
  (5, 10),
  (6, 7),
  (7, 9),
  (8, 2), (8, 7),
  (9, 3), (9, 8),
  (10, 6)
ON CONFLICT DO NOTHING;

-- Checkpoints
-- Using auto-generated UniqueID, so omit it
-- Seed varied checkpoints (0-100) for enrolled users
INSERT INTO "Checkpoints" (user_course_id, "Points")
SELECT uc."UniqueID", CASE 
  WHEN uc."CourseID" IN (1,2) THEN 25
  WHEN uc."CourseID" IN (3,8) THEN 40
  WHEN uc."CourseID" IN (4,10) THEN 10
  WHEN uc."CourseID" IN (5,9) THEN 60
  WHEN uc."CourseID" IN (6) THEN 50
  WHEN uc."CourseID" IN (7) THEN 30
  ELSE 0
END
FROM "UsersCourses" uc;

-- Course Materials (JSONB content)
-- CourseMaterials: 3–5 per course, realistic JSONB content with types text, video, quiz
INSERT INTO "CourseMaterials" ("Content", "Type", "Name", "CourseID") VALUES
  -- Course 1: React Basics
  ('{"type":"text","difficulty":"beginner","topics":["components","jsx"],"body":"Wprowadzenie do komponentów i JSX."}', 'text', 'Wstęp do React', 1),
  ('{"type":"video","difficulty":"beginner","duration":780,"url":"https://videos.example.com/react-basics-1.mp4"}', 'video', 'Renderowanie i Props', 1),
  ('{"type":"quiz","difficulty":"beginner","questions":[{"q":"Co to JSX?","a":["Rozszerzenie JavaScript do opisu UI","Serwer HTTP","Biblioteka stanów"],"correct":0}]}' , 'quiz', 'Quiz: Podstawy React', 1),
  -- Course 2: Node.js API Development
  ('{"type":"text","difficulty":"beginner","topics":["express","routing"],"body":"Tworzenie prostego API w Express."}', 'text', 'Express: Pierwsze kroki', 2),
  ('{"type":"video","difficulty":"beginner","duration":920,"url":"https://videos.example.com/node-api-setup.mp4"}', 'video', 'Konfiguracja projektu', 2),
  ('{"type":"quiz","difficulty":"beginner","questions":[{"q":"Co robi middleware?","a":["Obsługuje żądania przed routingiem","Zarządza bazą danych","Renderuje UI"],"correct":0}]}' , 'quiz', 'Quiz: Middleware', 2),
  -- Course 3: PostgreSQL Fundamentals
  ('{"type":"text","difficulty":"beginner","topics":["SQL","relacje"],"body":"Podstawy tworzenia tabel i relacji."}', 'text', 'SQL: CREATE TABLE', 3),
  ('{"type":"video","difficulty":"beginner","duration":840,"url":"https://videos.example.com/postgres-intro.mp4"}', 'video', 'Relacje i klucze obce', 3),
  ('{"type":"quiz","difficulty":"beginner","questions":[{"q":"Jaki typ służy do kluczy głównych?","a":["INT","JSONB","TEXT"],"correct":0}]}' , 'quiz', 'Quiz: Klucze i relacje', 3),
  -- Course 4: Fullstack Project Workshop
  ('{"type":"text","difficulty":"intermediate","topics":["frontend","backend"],"body":"Plan warsztatów fullstack."}', 'text', 'Plan projektu', 4),
  ('{"type":"video","difficulty":"intermediate","duration":1260,"url":"https://videos.example.com/fullstack-workshop.mp4"}', 'video', 'Integracja API z UI', 4),
  ('{"type":"quiz","difficulty":"intermediate","questions":[{"q":"Co to CORS?","a":["Mechanizm bezpieczeństwa","Baza danych","Metoda HTTP"],"correct":0}]}' , 'quiz', 'Quiz: CORS', 4),
  -- Course 5: Advanced React Patterns
  ('{"type":"text","difficulty":"advanced","topics":["hooks","context"],"body":"Zaawansowane wzorce w React: custom hooks i context."}', 'text', 'Custom Hooks', 5),
  ('{"type":"video","difficulty":"advanced","duration":1100,"url":"https://videos.example.com/react-patterns.mp4"}', 'video', 'Context i optymalizacja', 5),
  ('{"type":"quiz","difficulty":"advanced","questions":[{"q":"Jak pamiętać wartości?","a":["useMemo","useEffect","useRef"],"correct":0}]}' , 'quiz', 'Quiz: Optymalizacja', 5),
  -- Course 6: TypeScript for JS Developers
  ('{"type":"text","difficulty":"beginner","topics":["types","interfaces"],"body":"Wprowadzenie do TypeScript: typy i interfejsy."}', 'text', 'Typy i interfejsy', 6),
  ('{"type":"video","difficulty":"beginner","duration":900,"url":"https://videos.example.com/typescript-basics.mp4"}', 'video', 'Konfiguracja TS', 6),
  ('{"type":"quiz","difficulty":"beginner","questions":[{"q":"Który typ oznacza dowolny?","a":["any","never","unknown"],"correct":0}]}' , 'quiz', 'Quiz: Typy', 6),
  -- Course 7: Docker & Containers
  ('{"type":"text","difficulty":"beginner","topics":["images","containers"],"body":"Podstawy Dockera: obrazy i kontenery."}', 'text', 'Obrazy i kontenery', 7),
  ('{"type":"video","difficulty":"beginner","duration":780,"url":"https://videos.example.com/docker-intro.mp4"}', 'video', 'Docker Compose', 7),
  ('{"type":"quiz","difficulty":"beginner","questions":[{"q":"Co robi docker-compose up?","a":["Uruchamia usługi","Buduje obraz","Usuwa wolumen"],"correct":0}]}' , 'quiz', 'Quiz: Compose', 7),
  -- Course 8: Data Modeling with SQL
  ('{"type":"text","difficulty":"intermediate","topics":["normalizacja","indeksy"],"body":"Projektowanie schematów: normalne formy i indeksy."}', 'text', 'Normalizacja', 8),
  ('{"type":"video","difficulty":"intermediate","duration":1020,"url":"https://videos.example.com/sql-modeling.mp4"}', 'video', 'Indeksy i wydajność', 8),
  ('{"type":"quiz","difficulty":"intermediate","questions":[{"q":"Który indeks przyspiesza wyszukiwanie?","a":["B-Tree","Hash","Gin"],"correct":0}]}' , 'quiz', 'Quiz: Indeksy', 8),
  -- Course 9: UI/UX Essentials
  ('{"type":"text","difficulty":"beginner","topics":["typografia","kolory"],"body":"Podstawy projektowania UI/UX."}', 'text', 'Zasady projektowania', 9),
  ('{"type":"video","difficulty":"beginner","duration":720,"url":"https://videos.example.com/uiux-essentials.mp4"}', 'video', 'Hierarchia wizualna', 9),
  ('{"type":"quiz","difficulty":"beginner","questions":[{"q":"Co poprawia czytelność?","a":["Kontrast","Mała czcionka","Dużo tekstu"],"correct":0}]}' , 'quiz', 'Quiz: Czytelność', 9),
  -- Course 10: Web Security Basics
  ('{"type":"text","difficulty":"intermediate","topics":["xss","csrf"],"body":"Wprowadzenie do bezpieczeństwa web: XSS i CSRF."}', 'text', 'Podstawy bezpieczeństwa', 10),
  ('{"type":"video","difficulty":"intermediate","duration":960,"url":"https://videos.example.com/web-security.mp4"}', 'video', 'Najczęstsze ataki', 10),
  ('{"type":"quiz","difficulty":"intermediate","questions":[{"q":"Co zapobiega XSS?","a":["Escaping","Inline JS","Otwarte CORS"],"correct":0}]}' , 'quiz', 'Quiz: XSS', 10)
ON CONFLICT DO NOTHING;

COMMIT;
