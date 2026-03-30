import { PrismaClient } from '@prisma/client';
import { CourseAccess } from '../src/courses/dto/create-course.dto'
import bcrypt from 'bcrypt'
import { info } from 'console';

const prisma = new PrismaClient();

async function main() {
  console.log('Rozpoczynanie seedowania bazy danych...');

  const saltRounds = 1




  // 1. Users
  const usersData = [
    { name: 'Alice Lee', email: 'alice.lee@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Bob Martin', email: 'bob.martin@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Carol Nguyen', email: 'carol.nguyen@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Dave Kowalski', email: 'dave.kowalski@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Eve Nowak', email: 'eve.nowak@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Frank Zielinski', email: 'frank.zielinski@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Grace Chen', email: 'grace.chen@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Hank Adams', email: 'hank.adams@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Ivy Kaczmarek', email: 'ivy.kaczmarek@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Jack Smith', email: 'jack.smith@example.com', password:(await bcrypt.hash('password1',saltRounds)) },

    { name: 'Laura Kowalska', email: 'laura.kowalska@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Michał Nowak', email: 'michal.nowak@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Anna Wiśniewska', email: 'anna.wisniewska@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Piotr Zieliński', email: 'piotr.zielinski@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Katarzyna Szymańska', email: 'katarzyna.szymanska@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Marcin Jabłoński', email: 'marcin.jablonski@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Olga Krawczyk', email: 'olga.krawczyk@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Tomasz Lewandowski', email: 'tomasz.lewandowski@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Natalia Dąbrowska', email: 'natalia.dabrowska@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Jakub Kaczmarek', email: 'jakub.kaczmarek@example.com', password:(await bcrypt.hash('password1',saltRounds)) },

  ];

  const usersCreated: number[] = [];
  for (const u of usersData) {
    const created = await prisma.users.upsert({
      where: { email: u.email }, // unique by email
      update: {},
      create: {
        name: u.name,
        email: u.email,
        password: u.password,
      },
    });
    usersCreated.push(created.id);
  }



  // 2. Courses
  const coursesData = [
    { name: 'React Basics', author: 1, access: CourseAccess.public },
    { name: 'Node.js API Development', author: 2, access: CourseAccess.public },
    { name: 'PostgreSQL Fundamentals', author: 3, access: CourseAccess.partial },
    { name: 'Fullstack Project Workshop', author: 1, access: CourseAccess.hidden },
    {
      name: 'Advanced React Patterns',
      author: 1,
      access: CourseAccess.partial,
      description: 'Kurs o wzorcach React dla osób, które znają już podstawy i chcą lepiej projektować komponenty, custom hooki oraz współdzielenie logiki.',
    },
    { name: 'TypeScript for JS Developers', author: 2, access: CourseAccess.public },
    { name: 'Docker & Containers', author: 4, access: CourseAccess.public },
    { name: 'Data Modeling with SQL', author: 3, access: CourseAccess.partial },
    { name: 'UI/UX Essentials', author: 7, access: CourseAccess.public },
    { name: 'Web Security Basics', author: 5, access: CourseAccess.hidden },
    { name: 'Frontend Performance Tuning', author: 6, access: CourseAccess.public },
    { name: 'Testing with Jest', author: 7, access: CourseAccess.public },
    { name: 'CI/CD with GitHub Actions', author: 8, access: CourseAccess.public },
    { name: 'Kubernetes Basics', author: 9, access: CourseAccess.partial },
    { name: 'GraphQL API Design', author: 10, access: CourseAccess.partial },
    { name: 'Advanced TypeScript', author: 11, access: CourseAccess.public },
    { name: 'Accessibility Fundamentals', author: 12, access: CourseAccess.public },
    { name: 'Design Systems', author: 13, access: CourseAccess.public },
    { name: 'Refactoring Legacy Code', author: 14, access: CourseAccess.public },
    { name: 'Introduction to DevOps', author: 15, access: CourseAccess.partial },
    { name: 'Data Structures in JS', author: 16, access: CourseAccess.public },
    { name: 'Secure Authentication', author: 17, access: CourseAccess.hidden },
    { name: 'Performance Monitoring', author: 18, access: CourseAccess.public },
    { name: 'Serverless Patterns', author: 19, access: CourseAccess.public },
    { name: 'Microservices with NestJS', author: 20, access: CourseAccess.partial },
    { name: 'Postgres Advanced', author: 21, access: CourseAccess.partial },
    { name: 'Redis for Caching', author: 22, access: CourseAccess.public },
    { name: 'Docker Compose in Practice', author: 23, access: CourseAccess.public },
    { name: 'UX Research Basics', author: 24, access: CourseAccess.public },
    { name: 'Intro to Machine Learning', author: 25, access: CourseAccess.public },
    { name: 'Web Accessibility Level AA', author: 26, access: CourseAccess.public },
    { name: 'Project Management for Engineers', author: 27, access: CourseAccess.public },
    { name: 'Effective Code Reviews', author: 28, access: CourseAccess.public },
    { name: 'Database Migrations Best Practices', author: 29, access: CourseAccess.public },
    { name: 'End-to-end Testing with Cypress', author: 30, access: CourseAccess.public },
  ];

  const coursesCreated: number[] = [];
  for (const c of coursesData) {
    // map author index (1-based in the original data) to actual user id
    const authorId = usersCreated[(c.author - 1) % usersCreated.length];
    // try to find by name+author to avoid duplicates
    let existing = await prisma.courses.findFirst({ where: { name: c.name, author: authorId } });
    if (!existing) {
      const created = await prisma.courses.create({
        data: { name: c.name, access: c.access, author: authorId, description: c.description },
      });
      coursesCreated.push(created.id);
    } else {
      existing = await prisma.courses.update({
        where: { id: existing.id },
        data: { access: c.access, description: c.description ?? existing.description },
      });
      coursesCreated.push(existing.id);
    }

  }

  // (No separate extra courses block: additional courses were added into `coursesData` vector)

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
    // extra many-to-many relations (vector)
    { userid: 11, courseid: 11 }, { userid: 12, courseid: 12 }, { userid: 13, courseid: 13 }, { userid: 14, courseid: 14 },
    { userid: 15, courseid: 15 }, { userid: 16, courseid: 16 }, { userid: 17, courseid: 17 }, { userid: 18, courseid: 18 },
    { userid: 19, courseid: 19 }, { userid: 20, courseid: 20 }, { userid: 21, courseid: 21 }, { userid: 22, courseid: 22 },
    { userid: 23, courseid: 23 }, { userid: 24, courseid: 24 }, { userid: 25, courseid: 25 }, { userid: 26, courseid: 26 },
    { userid: 27, courseid: 27 }, { userid: 28, courseid: 28 }, { userid: 29, courseid: 29 }, { userid: 30, courseid: 30 },
    { userid: 1, courseid: 11 }, { userid: 2, courseid: 12 }, { userid: 3, courseid: 13 }, { userid: 4, courseid: 14 },
    { userid: 5, courseid: 15 }, { userid: 6, courseid: 16 }, { userid: 7, courseid: 17 }, { userid: 8, courseid: 18 },
    { userid: 9, courseid: 19 }, { userid: 10, courseid: 20 },
  ];

  for (const uc of usersCoursesData) {
    // Używamy upsert na tabeli łączącej (zakładając klucz złożony lub unikalny unqueId)
    const mappedUserId = usersCreated[(uc.userid - 1) % usersCreated.length];
    const mappedCourseId = coursesCreated[(uc.courseid - 1) % coursesCreated.length];
    await prisma.userscourses.upsert({
      where: {
        userid_courseid: { userid: mappedUserId, courseid: mappedCourseId }
      },
      update: {},
      create: { userid: mappedUserId, courseid: mappedCourseId },
    });
  }




  // 6. Course Materials (JSONB)
  const materials = [
    { courseid: 1, name: 'Wstęp do React', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['components', 'jsx'], body: 'Wprowadzenie do komponentów i JSX.' } },
    { courseid: 1, name: 'Renderowanie i Props', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 780, url: 'https://videos.example.com/react-basics-1.mp4' } },
    { courseid: 1, name: 'Quiz: Podstawy React', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to JSX?', a: ['Rozszerzenie JavaScript do opisu UI', 'Serwer HTTP', 'Biblioteka stanów'], correct: 0 }] } },
    { courseid: 5, name: 'Kompozycja komponentów', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['composition', 'children', 'api design'], body: 'Jak projektować komponenty wielokrotnego użytku z wykorzystaniem composition i props.children.' } },
    { courseid: 5, name: 'Custom Hooks w praktyce', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 1120, url: 'https://videos.example.com/advanced-react-patterns-hooks.mp4' } },
    { courseid: 5, name: 'Render Props i Compound Components', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['render props', 'compound components', 'state sharing'], body: 'Porównanie dwóch popularnych wzorców organizacji złożonych interfejsów w React.' } },
    { courseid: 5, name: 'Quiz: Advanced React Patterns', type: 'quiz', content: { type: 'quiz', difficulty: 'intermediate', questions: [{ q: 'Kiedy warto użyć custom hooka zamiast render props?', a: ['Gdy chcemy współdzielić logikę bez narzucania struktury UI', 'Zawsze zamiast komponentu funkcyjnego', 'Tylko przy klasowych komponentach'], correct: 0 }] } },
    // ... analogicznie dla reszty materiałów (skrócone dla czytelności)
  ];

  // Extra materials vector (~20) — declared first, then inserted
  const materialsExtra = [] as Array<any>;
  for (let i = 1; i <= 20; i++) {
    materialsExtra.push({
      courseid: ((i % 30) || 30),
      name: `Extra Material ${i}`,
      type: 'text',
      content: { type: 'text', difficulty: 'beginner', body: `Extra material content ${i}` },
    });
  }
  // merge into main materials vector
  materials.push(...materialsExtra);

  // Przykład pętli dla materiałów (możesz dodać wszystkie dane z SQL tutaj)
  for (const m of materials) {
    const mappedCourseId = coursesCreated[m.courseid - 1];
    const existingMaterial = await prisma.coursematerials.findFirst({
      where: { courseid: mappedCourseId, name: m.name },
    });

    if (existingMaterial) {
      await prisma.coursematerials.update({
        where: { uniqueid: existingMaterial.uniqueid },
        data: { type: m.type, content: m.content, pages_count: existingMaterial.pages_count ?? 0 },
      });
      continue;
    }

    await prisma.coursematerials.create({
      data: { courseid: mappedCourseId, name: m.name, type: m.type, content: m.content, pages_count: 0 },
    });
  }

  const reactBasicMaterialPages = [
    {
      materialName: 'Wstęp do React',
      pages: [
        {
          page_number: 1,
          title: 'Czym jest React',
          content: {
            type: 'article',
            lead: 'React to biblioteka do budowania interfejsów użytkownika z małych, wielokrotnego użytku komponentów.',
            sections: [
              {
                heading: 'Dlaczego komponenty są ważne',
                paragraphs: [
                  'Komponent pozwala zamknąć logikę i wygląd jednego fragmentu interfejsu w jednym miejscu.',
                  'Dzięki temu łatwiej utrzymać kod, testować go i ponownie wykorzystywać w innych widokach.',
                ],
              },
              {
                heading: 'Jak React aktualizuje widok',
                paragraphs: [
                  'Widok jest wynikiem stanu komponentu oraz jego propsów.',
                  'Po zmianie danych React przelicza nowy opis UI i aktualizuje tylko potrzebne fragmenty drzewa DOM.',
                ],
              },
            ],
            bullets: [
              'Komponenty dzielą interfejs na mniejsze części.',
              'Props przekazują dane z rodzica do dziecka.',
              'Stan przechowuje dane zmieniające się w czasie.',
            ],
          },
        },
        {
          page_number: 2,
          title: 'JSX w praktyce',
          content: {
            type: 'article',
            lead: 'JSX pozwala opisywać strukturę interfejsu składnią przypominającą HTML, ale nadal wewnątrz JavaScriptu.',
            sections: [
              {
                heading: 'Co daje JSX',
                paragraphs: [
                  'Kod widoku jest czytelniejszy, bo struktura komponentu i logika są blisko siebie.',
                  'Możesz wstawiać wyrażenia JavaScript w nawiasach klamrowych, np. imię użytkownika lub wynik funkcji.',
                ],
              },
            ],
            note: 'Pod spodem JSX jest zamieniany na wywołania funkcji React tworzących elementy interfejsu.',
          },
        },
      ],
    },
    {
      materialName: 'Renderowanie i Props',
      pages: [
        {
          page_number: 1,
          title: 'Przepływ danych przez propsy',
          content: {
            type: 'video-outline',
            description: 'Ten materiał omawia, jak komponent rodzica przekazuje dane do komponentu dziecka oraz jak planować prosty interfejs API komponentu.',
            sections: [
              {
                heading: 'Na co zwrócić uwagę',
                paragraphs: [
                  'Props powinny być nazwane tak, aby jasno opisywały przeznaczenie danych.',
                  'Dziecko nie powinno modyfikować propsów, tylko traktować je jako dane wejściowe.',
                ],
              },
            ],
            timestamps: [
              '00:00 Wprowadzenie do renderowania',
              '03:10 Props jako kontrakt komponentu',
              '07:45 Przykład z listą i kartą użytkownika',
            ],
            takeaway: 'Jeżeli komponent ma zbyt wiele propsów, często jest to sygnał, że warto go podzielić.',
          },
        },
      ],
    },
    {
      materialName: 'Quiz: Podstawy React',
      pages: [
        {
          page_number: 1,
          title: 'Przed rozpoczęciem quizu',
          content: {
            type: 'quiz-intro',
            description: 'Sprawdź, czy rozumiesz komponenty, JSX i podstawowy przepływ danych w React.',
            bullets: [
              'Przeczytaj pytanie do końca przed zaznaczeniem odpowiedzi.',
              'Skup się na zrozumieniu pojęć, a nie zapamiętywaniu definicji.',
            ],
            sampleQuestion: {
              question: 'Które stwierdzenie najlepiej opisuje JSX?',
              answers: [
                'To składnia do opisu UI wewnątrz JavaScriptu.',
                'To osobny język uruchamiany w przeglądarce.',
                'To baza danych dla komponentów.',
              ],
              correctIndex: 0,
            },
          },
        },
      ],
    },
  ];

  const reactBasicsCourseId = coursesCreated[0];

  for (const materialSeed of reactBasicMaterialPages) {
    const material = await prisma.coursematerials.findFirst({
      where: {
        courseid: reactBasicsCourseId,
        name: materialSeed.materialName,
      },
    });

    if (!material) {
      continue;
    }

    for (const pageSeed of materialSeed.pages) {
      const existingPage = await prisma.materialpages.findUnique({
        where: {
          materialid_page_number: {
            materialid: material.uniqueid,
            page_number: pageSeed.page_number,
          },
        },
      });

      if (existingPage) {
        await prisma.materialpages.update({
          where: { uniqueid: existingPage.uniqueid },
          data: {
            title: pageSeed.title,
            content: pageSeed.content,
            pages_count: materialSeed.pages.length,
          },
        });
        continue;
      }

      await prisma.materialpages.create({
        data: {
          materialid: material.uniqueid,
          page_number: pageSeed.page_number,
          title: pageSeed.title,
          content: pageSeed.content,
          pages_count: materialSeed.pages.length,
        },
      });
    }

    await prisma.coursematerials.update({
      where: { uniqueid: material.uniqueid },
      data: { pages_count: materialSeed.pages.length },
    });
  }

  // --- Additional material pages for newly added materials (vector first) ---
  const extraMaterials = await prisma.coursematerials.findMany({ where: { name: { contains: 'Extra Material' } } });
  const materialPagesData: Array<any> = [];
  let pageCounter = 1;
  for (const mat of extraMaterials) {
    // create up to 2 pages per extra material until we reach ~40 pages total
    for (let p = 1; p <= 2; p++) {
      materialPagesData.push({
        materialid: mat.uniqueid,
        page_number: p,
        title: `Extra page ${p} for ${mat.name}`,
        content: { type: 'article', body: `Extra page content ${pageCounter}` },
        pages_count: 2,
        created_at: new Date().toISOString(),
      });
      pageCounter++;
    }
  }
  if (materialPagesData.length > 0) {
    try {
      await prisma.materialpages.createMany({ data: materialPagesData, skipDuplicates: true });
    } catch (e) {
      // ignore
    }
  }

  
  // Create invites (build data vector first, then insert)
  const courses = await prisma.courses.findMany();
  const invitesData: Array<any> = [];
  for (const course of courses) {
    invitesData.push({
      courseId: course.id,
      code: `${course.name}-valid`,
      friendlyName: `Ważny dla ${course.name}`,
      createdAt: new Date().toISOString(),
      validFrom: new Date().toISOString(),
      validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
      maxUses: 999,
      createdById: course.author,
    });
    invitesData.push({
      courseId: course.id,
      code: `${course.name}-expired`,
      friendlyName: `Przeterminowany dla ${course.name}`,
      createdAt: new Date().toISOString(),
      validFrom: new Date().toISOString(),
      validTo: new Date().toISOString(),
      maxUses: 999,
      createdById: course.author,
    });
    invitesData.push({
      courseId: course.id,
      code: `${course.name}-used`,
      friendlyName: `Wszystkie miejsca zajęte dla ${course.name}`,
      createdAt: new Date().toISOString(),
      validFrom: new Date().toISOString(),
      validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
      maxUses: 0,
      createdById: course.author,
    });
  }
  if (invitesData.length > 0) {
    try {
      await prisma.invites_hidden.createMany({ data: invitesData, skipDuplicates: true });
    } catch (e) {
      // ignore
    }
  }
    console.log('Seedowanie zakończone pomyślnie.');

  // --- INVITES_PARTIAL (~30) — build data vector then insert with createMany ---
  const usersForPartial = await prisma.users.findMany({ select: { id: true } });
  const coursesForPartial = await prisma.courses.findMany({ select: { id: true } });
  const invitesPartialData: Array<any> = [];
  for (let i = 1; i <= 30; i++) {
    const applicant = usersForPartial[i % usersForPartial.length].id;
    const courseId = coursesForPartial[(i * 3) % coursesForPartial.length].id;
    invitesPartialData.push({
      applicantId: applicant,
      applicantName: `Partial Applicant ${i}`,
      applicantEmail: `partial.applicant.${i}@example.com`,
      courseId,
      courseName: `Course ${courseId}`,
      courseAccess: 'partial',
      appliedAt: new Date().toISOString(),
      status: 'not_accepted',
    });
  }
  if (invitesPartialData.length > 0) {
    try {
      await prisma.invites_partial.createMany({ data: invitesPartialData, skipDuplicates: true });
    } catch (e) {
      // ignore
    }
  }

  // --- USERSMATERIALPROGRESS (~30) inserted after materials/pages seeding ---
  const allUsersCourses = await prisma.userscourses.findMany({ select: { uniqueid: true } });
  const allMaterials = await prisma.coursematerials.findMany({ select: { uniqueid: true } });
  if (allUsersCourses.length > 0 && allMaterials.length > 0) {
    const usersMaterialProgressData: Array<any> = [];
    for (let i = 1; i <= 30; i++) {
      const userscoursesid = allUsersCourses[i % allUsersCourses.length].uniqueid;
      const materialid = allMaterials[(i * 5) % allMaterials.length].uniqueid;
      usersMaterialProgressData.push({ userscoursesid, materialid, last_page: 0, completed: false, completed_at: null });
    }
    if (usersMaterialProgressData.length > 0) {
      try {
        await prisma.usersmaterialprogress.createMany({ data: usersMaterialProgressData, skipDuplicates: true });
      } catch (e) {
        // ignore
      }
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });