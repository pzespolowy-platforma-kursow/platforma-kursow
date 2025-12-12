CREATE TABLE IF NOT EXISTS Users (
    id SERIAL PRIMARY KEY,          
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL, 
    created_at TIMESTAMP DEFAULT NOW()
);

-- Definicja typu enum dla poziomów dostępu do kursów
-- Używamy bezpiecznego DO-bloku, żeby uniknąć problemów z niektórymi wersjami psql
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'accesslevel') THEN
        CREATE TYPE AccessLevel AS ENUM ('public', 'partial', 'hidden');
    END IF;
END
$$;

CREATE TABLE IF NOT EXISTS Courses (
    id SERIAL PRIMARY KEY,          
    Name VARCHAR(255) NOT NULL,
    Author INT NOT NULL,            -- FK -> Users(id)
    Access AccessLevel NOT NULL,    -- np. "public", "partial", "hidden"
    created_at TIMESTAMP DEFAULT NOW(),
    -- Powiązanie Foreign Key z tabelą Users
    FOREIGN KEY (Author) REFERENCES Users(id) ON DELETE CASCADE
);

-- =============================
-- TABLE: UsersCourses
-- relacja zapisuje: który użytkownik zapisany do którego kursu
-- =============================
CREATE TABLE IF NOT EXISTS UsersCourses (
    UniqueID SERIAL PRIMARY KEY,    
    UserID INT NOT NULL,            -- FK -> Users(id)
    CourseID INT NOT NULL,          -- FK -> Courses(id)

-- Powiązanie Foreign Key z tabelą Courses i Users
    FOREIGN KEY (UserID) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (CourseID) REFERENCES Courses(id) ON DELETE CASCADE,

    -- zapobiega zapisaniu użytkownika dwa razy na ten sam kurs
    CONSTRAINT unique_UserID_CourseID UNIQUE (UserID, CourseID)
);

CREATE TABLE IF NOT EXISTS Checkpoints (
    UniqueID SERIAL PRIMARY KEY,
    user_course_id INT NOT NULL,      -- FK -> UsersCourses(UniqueID)
    Points INT NOT NULL DEFAULT 0,

    FOREIGN KEY (user_course_id) REFERENCES UsersCourses(UniqueID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS CourseMaterials (
    UniqueID SERIAL PRIMARY KEY,    
    Content JSONB NOT NULL,         -- JSON materiału
    Type VARCHAR(50) NOT NULL,      -- np. "text", "video", "quiz"
    Name VARCHAR(255) NOT NULL,
    CourseID INT NOT NULL,          -- FK -> Courses(id)

    created_at TIMESTAMP DEFAULT NOW(),

-- Powiązanie Foreign Key z tabelą Courses
    FOREIGN KEY (CourseID) REFERENCES Courses(id) ON DELETE CASCADE
);


-- Indeksy dla szybkiego wyszukiwania
-- Wyszukują tylko określone kolumny zamiast całej tabeli
-- Indeks dla wyświetlenia kursów przypisanych do użytkownika
CREATE INDEX IF NOT EXISTS idx_userscourses_UserID ON UsersCourses(UserID);
-- Indeks dla wyświetlenia użytkowników przypisanych do kursu
CREATE INDEX IF NOT EXISTS idx_userscourses_CourseID ON UsersCourses(CourseID);
-- Indeks dla wyświetlenia kursów stworzonych przez autora
CREATE INDEX IF NOT EXISTS idx_courses_author ON Courses(Author);
-- Indeks dla wyświetlenia wszystkich materiałów danego kursu
CREATE INDEX IF NOT EXISTS idx_coursematerials_CourseID ON CourseMaterials(CourseID);

-- Wymuszenie unikalności hasła użytkownika (zgodnie z wymaganiem)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_password_unique ON Users(password);

-- Track per-material completion per user
CREATE TABLE IF NOT EXISTS MaterialProgress (
    id SERIAL PRIMARY KEY,
    userId INT NOT NULL,
    courseId INT NOT NULL,
    materialId INT NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (courseId) REFERENCES Courses(id) ON DELETE CASCADE,
    FOREIGN KEY (materialId) REFERENCES CourseMaterials(UniqueID) ON DELETE CASCADE,
    CONSTRAINT unique_user_material UNIQUE (userId, materialId)
);
