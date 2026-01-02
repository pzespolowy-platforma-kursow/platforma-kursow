import { PrismaClient } from './generated/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Rozpoczynanie seedowania bazy danych...');

  // 1. Users
  const usersData = [
    { id: 1, name: 'Alice Lee', email: 'alice@example.com', password: 'password1' },
    { id: 2, name: 'Bob Martin', email: 'bob@example.com', password: 'password2' },
    { id: 3, name: 'Carol Nguyen', email: 'carol@example.com', password: 'password3' },
    { id: 4, name: 'Dave Kowalski', email: 'dave@example.com', password: 'password4' },
    { id: 5, name: 'Eve Nowak', email: 'eve@example.com', password: 'password5' },
    { id: 6, name: 'Frank Zielinski', email: 'frank@example.com', password: 'password6' },
    { id: 7, name: 'Grace Chen', email: 'grace@example.com', password: 'password7' },
    { id: 8, name: 'Hank Adams', email: 'hank@example.com', password: 'password8' },
    { id: 9, name: 'Ivy Kaczmarek', email: 'ivy@example.com', password: 'password9' },
    { id: 10, name: 'Jack Smith', email: 'jack@example.com', password: 'password10' },
  ];
  
  for (const u of usersData) {
    await prisma.users.upsert({
      where: { id: u.id },
      update: {},
      create: u,
    });
  }

  // 2. Courses
  const coursesData = [
    { id: 1, name: 'React Basics', author: 1, access: 'public' },
    { id: 2, name: 'Node.js API Development', author: 2, access: 'public' },
    { id: 3, name: 'PostgreSQL Fundamentals', author: 3, access: 'partial' },
    { id: 4, name: 'Fullstack Project Workshop', author: 1, access: 'hidden' },
    { id: 5, name: 'Advanced React Patterns', author: 1, access: 'partial' },
    { id: 6, name: 'TypeScript for JS Developers', author: 2, access: 'public' },
    { id: 7, name: 'Docker & Containers', author: 4, access: 'public' },
    { id: 8, name: 'Data Modeling with SQL', author: 3, access: 'partial' },
    { id: 9, name: 'UI/UX Essentials', author: 7, access: 'public' },
    { id: 10, name: 'Web Security Basics', author: 5, access: 'hidden' },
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
    { userId: 1, courseId: 1 }, { userId: 1, courseId: 4 }, { userId: 1, courseId: 5 },
    { userId: 2, courseId: 2 }, { userId: 2, courseId: 6 },
    { userId: 3, courseId: 3 }, { userId: 3, courseId: 8 },
    { userId: 4, courseId: 1 }, { userId: 4, courseId: 2 }, { userId: 4, courseId: 7 },
    { userId: 5, courseId: 10 },
    { userId: 6, courseId: 7 },
    { userId: 7, courseId: 9 },
    { userId: 8, courseId: 2 }, { userId: 8, courseId: 7 },
    { userId: 9, courseId: 3 }, { userId: 9, courseId: 8 },
    { userId: 10, courseId: 6 },
  ];

  for (const uc of usersCoursesData) {
    // Używamy upsert na tabeli łączącej (zakładając klucz złożony lub unikalny unqueId)
    await prisma.userscourses.upsert({
      where: { 
        userid_courseid: { userId: uc.userId, courseId: uc.courseId } 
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
    { courseId: 1, name: 'Wstęp do React', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['components', 'jsx'], body: 'Wprowadzenie do komponentów i JSX.' } },
    { courseId: 1, name: 'Renderowanie i Props', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 780, url: 'https://videos.example.com/react-basics-1.mp4' } },
    { courseId: 1, name: 'Quiz: Podstawy React', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to JSX?', a: ['Rozszerzenie JavaScript do opisu UI', 'Serwer HTTP', 'Biblioteka stanów'], correct: 0 }] } },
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