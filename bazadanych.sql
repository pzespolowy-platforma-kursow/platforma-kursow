CREATE TABLE Users (
    id SERIAL PRIMARY KEY,          
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL, 
    created_at TIMESTAMP DEFAULT NOW()
);

-- Definicja typu enum dla poziomów dostępu do kursów
CREATE TYPE AccessLevel AS ENUM ('public', 'partial', 'hidden');

CREATE TABLE Courses (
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
CREATE TABLE UsersCourses (
    UniqueID SERIAL PRIMARY KEY,    
    user INT NOT NULL,              -- FK -> Users(id)
    course INT NOT NULL,            -- FK -> Courses(id)

-- Powiązanie Foreign Key z tabelą Courses i Users
    FOREIGN KEY (user) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (course) REFERENCES Courses(id) ON DELETE CASCADE,

    -- zapobiega zapisaniu użytkownika dwa razy na ten sam kurs
    CONSTRAINT unique_user_course UNIQUE (user, course)
);

CREATE TABLE Checkpoints (
    UniqueID SERIAL PRIMARY KEY,    
    UserCourseID INT NOT NULL,      -- FK -> UsersCourses(UniqueID)
    Points INT NOT NULL DEFAULT 0,

-- Powiązanie Foreign Key z tabelą UsersCourses
    FOREIGN KEY (UserCourseID) REFERENCES UsersCourses(UniqueID) ON DELETE CASCADE
);

CREATE TABLE CourseMaterials (
    UniqueID SERIAL PRIMARY KEY,    
    Content JSONB NOT NULL,         -- JSON materiału
    Type VARCHAR(50) NOT NULL,      -- np. "text", "video", "quiz"
    Name VARCHAR(255) NOT NULL,
    Course INT NOT NULL,            -- FK -> Courses(id)

    created_at TIMESTAMP DEFAULT NOW(),

-- Powiązanie Foreign Key z tabelą Courses
    FOREIGN KEY (Course) REFERENCES Courses(id) ON DELETE CASCADE
);


-- Indeksy dla szybkiego wyszukiwania
-- Wyszukują tylko określone kolumny zamiast całej tabeli
-- Indeks dla wyświetlenia kursów przypisanych do użytkownika
CREATE INDEX idx_userscourses_user ON UsersCourses(user);
-- Indeks dla wyświetlenia użytkowników przypisanych do kursu
CREATE INDEX idx_userscourses_course ON UsersCourses(course);
-- Indeks dla wyświetlenia kursów stworzonych przez autora
CREATE INDEX idx_courses_author ON Courses(Author);
-- Indeks dla wyświetlenia wszystkich materiałów danego kursu
CREATE INDEX idx_coursematerials_course ON CourseMaterials(Course);
