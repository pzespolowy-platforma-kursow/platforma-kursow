import { PrismaClient } from '@prisma/client';
<<<<<<< Updated upstream
import { CourseAccess } from '../src/courses/dto/create-course.dto'
import bcrypt from 'bcrypt'
=======
import {CourseAccess} from '../src/courses/dto/create-course.dto'
import * as bcrypt from 'bcrypt';
>>>>>>> Stashed changes
const prisma = new PrismaClient();

async function main() {
  console.log('Rozpoczynanie seedowania bazy danych...');

  const saltRounds = 1
  // 1. Users
  const usersData = [

    { id: 1, name: 'Alice Lee', email: 'alice@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 2, name: 'Bob Martin', email: 'bob@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 3, name: 'Carol Nguyen', email: 'carol@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 4, name: 'Dave Kowalski', email: 'dave@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 5, name: 'Eve Nowak', email: 'eve@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 6, name: 'Frank Zielinski', email: 'frank@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 7, name: 'Grace Chen', email: 'grace@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 8, name: 'Hank Adams', email: 'hank@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 9, name: 'Ivy Kaczmarek', email: 'ivy@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { id: 10, name: 'Jack Smith', email: 'jack@example.com', password:(await bcrypt.hash('password1',saltRounds)) },

  ];

  for (const u of usersData) {
    await prisma.users.upsert({
      where: { email: u.email }, // ✅ ТУТ ГОЛОВНА ФІКСА
      update: {},
      create: {
        name:u.name,
        email:u.email,
        password:u.password
      },
    });
  }


  // 2. Courses
  const coursesData = [
    { id: 1, name: 'React Basics', author: 1, access: CourseAccess.public },
    { id: 2, name: 'Node.js API Development', author: 2, access: CourseAccess.public },
    { id: 3, name: 'PostgreSQL Fundamentals', author: 3, access: CourseAccess.partial },
    { id: 4, name: 'Fullstack Project Workshop', author: 1, access: CourseAccess.hidden },
    { id: 5, name: 'Advanced React Patterns', author: 1, access: CourseAccess.partial },
    { id: 6, name: 'TypeScript for JS Developers', author: 2, access: CourseAccess.public },
    { id: 7, name: 'Docker & Containers', author: 4, access: CourseAccess.public },
    { id: 8, name: 'Data Modeling with SQL', author: 3, access: CourseAccess.partial },
    { id: 9, name: 'UI/UX Essentials', author: 7, access: CourseAccess.public },
    { id: 10, name: 'Web Security Basics', author: 5, access: CourseAccess.hidden },
  ];

  for (const c of coursesData) {
    await prisma.courses.upsert({
      where: { id: c.id },
      update: {},
      create: c,
    });
  }

  // 3. UsersCourses (Relacja wiele do wielu)
  const usersCoursesData = [
    { userid: 1, courseid: 1 }, { userid: 1, courseid: 4 }, { userid: 1, courseid: 5 },
    { userid: 2, courseid: 2 }, { userid: 2, courseid: 6 },
    { userid: 3, courseid: 3 }, { userid: 3, courseid: 8 },
    { userid: 4, courseid: 1 }, { userid: 4, courseid: 2 }, { userid: 4, courseid: 7 },
    { userid: 5, courseid: 10 },
    { userid: 6, courseid: 7 },
    { userid: 7, courseid: 9 },
    { userid: 8, courseid: 2 }, { userid: 8, courseid: 7 },
    { userid: 9, courseid: 3 }, { userid: 9, courseid: 8 },
    { userid: 10, courseid: 6 },
  ];

  for (const uc of usersCoursesData) {
    // Używamy upsert na tabeli łączącej (zakładając klucz złożony lub unikalny unqueId)
    await prisma.userscourses.upsert({
      where: {
        userid_courseid: { userid: uc.userid, courseid: uc.courseid }
      },
      update: {},
      create: uc,
    });
  }

  // 4. Checkpoints (Logika CASE z SQL)
  const allUserCourses = await prisma.userscourses.findMany();

  for (const uc of allUserCourses) {
    let points = 0;
    if ([1, 2].includes(uc.courseid)) points = 25;
    else if ([3, 8].includes(uc.courseid)) points = 40;
    else if ([4, 10].includes(uc.courseid)) points = 10;
    else if ([5, 9].includes(uc.courseid)) points = 60;
    else if (uc.courseid === 6) points = 50;
    else if (uc.courseid === 7) points = 30;

    await prisma.checkpoints.create({
      data: {
        user_course_id: uc.uniqueid,
        points: points,
      },
    });
  }

  // 5. Course Materials (JSONB)
  const materials = [
    { courseid: 1, name: 'Wstęp do React', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['components', 'jsx'], body: 'Wprowadzenie do komponentów i JSX.' } },
    { courseid: 1, name: 'Renderowanie i Props', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 780, url: 'https://videos.example.com/react-basics-1.mp4' } },
    { courseid: 1, name: 'Quiz: Podstawy React', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to JSX?', a: ['Rozszerzenie JavaScript do opisu UI', 'Serwer HTTP', 'Biblioteka stanów'], correct: 0 }] } },
    // ... analogicznie dla reszty materiałów (skrócone dla czytelności)
  ];

  // Przykład pętli dla materiałów (możesz dodać wszystkie dane z SQL tutaj)
  for (const m of materials) {
    await prisma.coursematerials.create({
      data: m,
    });
  }

  console.log('Seedowanie zakończone pomyślnie.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });