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
    Percentage INT DEFAULT 0,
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

-- Checkpoints table removed (progress tracked per-material now)

CREATE TABLE IF NOT EXISTS CourseMaterials (
    UniqueID SERIAL PRIMARY KEY,    
    Content JSONB NOT NULL,         -- JSON materiału
    Type VARCHAR(50) NOT NULL,      -- np. "text", "video", "quiz"
    Name VARCHAR(255) NOT NULL,
    CourseID INT NOT NULL,          -- FK -> Courses(id)
    Pages_Count INT DEFAULT 0,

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

-- TABLE: MaterialPages (strony materiałów)
CREATE TABLE IF NOT EXISTS materialpages (
    uniqueid SERIAL PRIMARY KEY,
    materialid INT NOT NULL,
    page_number INT NOT NULL,
    content JSONB NOT NULL,
    title VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (materialid) REFERENCES coursematerials(uniqueid) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_materialpages_materialid ON materialpages(materialid);

-- TABLE: UsersMaterialProgress (postęp użytkownika per materiał)
CREATE TABLE IF NOT EXISTS usersmaterialprogress (
    uniqueid SERIAL PRIMARY KEY,
    userscoursesid INT NOT NULL,
    materialid INT NOT NULL,
    last_page INT DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    FOREIGN KEY (userscoursesid) REFERENCES userscourses(uniqueid) ON DELETE CASCADE,
    FOREIGN KEY (materialid) REFERENCES coursematerials(uniqueid) ON DELETE CASCADE,
    CONSTRAINT unique_userscourses_material UNIQUE (userscoursesid, materialid)
);
CREATE INDEX IF NOT EXISTS idx_ump_userscoursesid ON usersmaterialprogress(userscoursesid);
