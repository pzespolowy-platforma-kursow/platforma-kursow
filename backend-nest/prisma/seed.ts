import { PrismaClient } from '@prisma/client';
import { CourseAccess } from '../src/courses/dto/create-course.dto'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient();

async function main() {
  console.log('Rozpoczynanie seedowania bazy danych...');

  const saltRounds = 1
  // 1. Users - wygenerujemy dużą próbkę użytkowników
  const usersRaw = [
    'Alice Lee','Bob Martin','Carol Nguyen','Dave Kowalski','Eve Nowak','Frank Zielinski','Grace Chen','Hank Adams','Ivy Kaczmarek','Jack Smith',
    'Katarzyna Maj','Lukasz Grobelny','Monika Wrobel','Norbert Lis','Olga Zawadzka','Piotr Zielinski','Quentin Brown','Rafal Nowicki','Sylwia Pawlak','Tomasz Grabowski',
    'Ula Kowal','Wiktor Szymanski','Zosia Malinowska','Adam Nowicki','Bartek Kowalczyk','Celina Wojcik','Dawid Krol','Ewa Gorska','Filip Majewski','Gosia Rutkowska',
    'Hubert Nowakowski','Irena Lisowska','Jakub Ostrowski','Klaudia Bielecka','Leszek Wrona','Marcin Kalinski','Natalia Sikora','Olaf Bednarek','Patrycja K.,','Roman Mazur',
    'Sebastian K.', 'Teresa Olszewska','Urszula Z.','Viktor Ivanov','Weronika M.', 'Xavier Gomez','Yulia Petrova','Zbigniew Nowak','Aneta Kaczmarczyk','Bartosz Lipinski'
  ];

  const usersCreated: number[] = [];
  for (let i = 0; i < usersRaw.length; i++) {
    const name = usersRaw[i];
    const email = `${name.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,12)}${i+1}@example.com`;
    const passwordHash = await bcrypt.hash('Password123!', saltRounds);
    const u = await prisma.users.upsert({
      where: { email },
      update: {},
      create: { name, email, password: passwordHash },
    });
    usersCreated.push(u.id);
  }

  // 2. Courses - utworzymy kilka kursów różnych autorów i dostępów
  const baseCourses = [
    { name: 'React Basics', description: 'Introduction to React and component model', authorIndex: 0, access: CourseAccess.public },
    { name: 'Node.js API Development', description: 'Building RESTful APIs with Node.js', authorIndex: 1, access: CourseAccess.public },
    { name: 'PostgreSQL Fundamentals', description: 'Relational modeling and queries', authorIndex: 2, access: CourseAccess.partial },
    { name: 'Fullstack Project Workshop', description: 'Practical fullstack project', authorIndex: 0, access: CourseAccess.hidden },
    { name: 'Advanced React Patterns', description: 'Hooks, context, render props', authorIndex: 0, access: CourseAccess.partial },
    { name: 'TypeScript for JS Developers', description: 'Add types to JavaScript projects', authorIndex: 1, access: CourseAccess.public },
    { name: 'Docker & Containers', description: 'Containerize apps', authorIndex: 3, access: CourseAccess.public },
    { name: 'Data Modeling with SQL', description: 'Design normalized schemas', authorIndex: 2, access: CourseAccess.partial },
    { name: 'UI/UX Essentials', description: 'Design basics for web', authorIndex: 6, access: CourseAccess.public },
    { name: 'Web Security Basics', description: 'OWASP Top 10 overview', authorIndex: 4, access: CourseAccess.hidden },
    { name: 'Testing with Jest', description: 'Unit and integration tests', authorIndex: 5, access: CourseAccess.public },
    { name: 'CI/CD Basics', description: 'Automate your delivery', authorIndex: 7, access: CourseAccess.public },
    { name: 'GraphQL APIs', description: 'Build GraphQL servers and clients', authorIndex: 8, access: CourseAccess.public },
    { name: 'Accessibility for Web', description: 'Make accessible web apps', authorIndex: 9, access: CourseAccess.public },
    { name: 'Performance Optimization', description: 'Frontend and backend perf', authorIndex: 10, access: CourseAccess.partial },
    { name: 'Kubernetes Intro', description: 'Basics of k8s', authorIndex: 11, access: CourseAccess.public },
    { name: 'Prisma & ORMs', description: 'Working with Prisma ORM', authorIndex: 2, access: CourseAccess.public },
    { name: 'Redis Caching', description: 'Use Redis for caching', authorIndex: 3, access: CourseAccess.public },
    { name: 'Advanced SQL', description: 'Window functions, CTEs', authorIndex: 2, access: CourseAccess.partial },
    { name: 'Project Management Basics', description: 'Agile / Scrum fundamentals', authorIndex: 4, access: CourseAccess.public }
  ];

  const coursesCreated: number[] = [];
  for (const c of baseCourses) {
    const authorId = usersCreated[c.authorIndex];
    let existing = await prisma.courses.findFirst({ where: { name: c.name, author: authorId } });
    if (!existing) {
      const created = await prisma.courses.create({ data: { name: c.name, description: c.description, access: c.access, users: { connect: { id: authorId } } } });
      coursesCreated.push(created.id);
    } else {
      coursesCreated.push(existing.id);
    }
  }

  // 3. UsersCourses - zapiszemy wiele zapisów (enrollments) i zachowamy mapę uniqueid
  const userscoursesMap: Record<string, number> = {};
  for (let uIndex = 0; uIndex < usersCreated.length; uIndex++) {
    // każdy użytkownik zapisuje się na 5 kursów deterministycznie
    for (let offset = 0; offset < 5; offset++) {
      const courseIndex = (uIndex + offset) % coursesCreated.length;
      const userId = usersCreated[uIndex];
      const courseId = coursesCreated[courseIndex];
      const upserted = await prisma.userscourses.upsert({
        where: { userid_courseid: { userid: userId, courseid: courseId } },
        update: {},
        create: { userid: userId, courseid: courseId },
      });
      userscoursesMap[`${userId}_${courseId}`] = upserted.uniqueid;
    }
  }

  // 4. Course Materials - kilka materiałów na kurs
  const materialTypes = ['text', 'video', 'quiz', 'pdf'];
  const materialIdsByCourse: Record<number, number[]> = {};
  for (let ci = 0; ci < coursesCreated.length; ci++) {
    const courseId = coursesCreated[ci];
    materialIdsByCourse[courseId] = [];
    // utwórz od 5 do 8 materiałów na kurs
    const count = 5 + (ci % 4); // 5,6,7,8 cyklicznie
    for (let m = 0; m < count; m++) {
      const type = materialTypes[m % materialTypes.length];
      const name = `${baseCourses[ci].name} - Module ${m + 1}`;
      const content: any = { title: name, type, difficulty: ['beginner', 'intermediate', 'advanced'][m % 3] };
      if (type === 'video') content.url = `https://videos.example.com/${courseId}-${m}.mp4`, content.duration = 300 + m * 60;
      if (type === 'quiz') content.questions = [
        { q: 'Pytanie 1', options: ['A','B','C'], correct: 0 },
        { q: 'Pytanie 2', options: ['A','B','C'], correct: 1 }
      ];
      if (type === 'text' || type === 'pdf') content.body = `Treść materiału ${m + 1} dla kursu ${baseCourses[ci].name}`;

      const created = await prisma.coursematerials.create({ data: { courseid: courseId, name, type, content, pages_count: 0 } });
      materialIdsByCourse[courseId].push(created.uniqueid);
    }
  }

  // 5. Material Pages - dla każdego materiału kilka stron
  for (const courseIdStr of Object.keys(materialIdsByCourse)) {
    const courseId = Number(courseIdStr);
    for (const materialId of materialIdsByCourse[courseId]) {
      const pagesCount = 4 + (materialId % 5); // 4-8 stron
      for (let p = 1; p <= pagesCount; p++) {
        const title = `Page ${p} of material ${materialId}`;
        const content = { text: `Zawartość strony ${p} materiału ${materialId}` };
        await prisma.materialpages.create({ data: { materialid: materialId, page_number: p, pages_count: pagesCount, content, title } });
      }
      // zaktualizuj pages_count w coursematerials
      await prisma.coursematerials.update({ where: { uniqueid: materialId }, data: { pages_count: pagesCount } });
    }
  }

  // 6. Users Material Progress - przykładowe postępy kilku użytkowników
  // Dla każdego zapisanego użytkownika (userscourses) utworzymy postęp dla 1-3 materiałów kursu
  for (const key of Object.keys(userscoursesMap)) {
    const [userIdStr, courseIdStr] = key.split('_');
    const userId = Number(userIdStr);
    const courseId = Number(courseIdStr);
    const userscoursesId = userscoursesMap[key];
    const materials = materialIdsByCourse[courseId] || [];
    // dla pierwszych kilku materiałów stwórz progress
    for (let i = 0; i < Math.min(5, materials.length); i++) {
      const materialId = materials[i];
      // odczytaj stronę z materialpages by ustalić górny bound
      const mp = await prisma.materialpages.findFirst({ where: { materialid: materialId }, orderBy: { page_number: 'desc' } });
      const maxPage = mp ? mp.page_number : 1;
      const lastPage = Math.floor(Math.random() * (maxPage + 1));
      const completed = lastPage >= maxPage && maxPage > 0;
      const completedAt = completed ? new Date() : null;
      // upsert progress
      await prisma.usersmaterialprogress.upsert({
        where: { userscoursesid_materialid: { userscoursesid: userscoursesId, materialid: materialId } },
        update: { last_page: lastPage, completed, completed_at: completedAt },
        create: { userscoursesid: userscoursesId, materialid: materialId, last_page: lastPage, completed, completed_at: completedAt }
      });
    }
  }

  // 7. Update courses.percentage based on average user progress in that course
  for (const courseId of Object.values(coursesCreated)) {
    const materials = materialIdsByCourse[courseId] || [];
    if (materials.length === 0) continue;
    // get all userscourses entries for this course
    const ucs = await prisma.userscourses.findMany({ where: { courseid: courseId } });
    if (ucs.length === 0) continue;
    let totalRatio = 0;
    for (const uc of ucs) {
      let completedCount = 0;
      for (const matId of materials) {
        const prog = await prisma.usersmaterialprogress.findUnique({ where: { userscoursesid_materialid: { userscoursesid: uc.uniqueid, materialid: matId } } });
        if (prog && prog.completed) completedCount++;
      }
      totalRatio += (completedCount / materials.length);
    }
    const avgRatio = totalRatio / ucs.length;
    const percent = Math.round(avgRatio * 100);
    await prisma.courses.update({ where: { id: courseId }, data: { percentage: percent } });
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