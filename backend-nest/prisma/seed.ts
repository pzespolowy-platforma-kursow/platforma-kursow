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

    { name: 'Alice Lee', email: 'alice@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Bob Martin', email: 'bob@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Carol Nguyen', email: 'carol@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Dave Kowalski', email: 'dave@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Eve Nowak', email: 'eve@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Frank Zielinski', email: 'frank@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Grace Chen', email: 'grace@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Hank Adams', email: 'hank@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Ivy Kaczmarek', email: 'ivy@example.com', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Jack Smith', email: 'jack@example.com', password:(await bcrypt.hash('password1',saltRounds)) },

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


  // Ensure `percentage` column exists (DB might be older schema)
  //await prisma.$executeRaw`ALTER TABLE courses ADD COLUMN IF NOT EXISTS percentage integer DEFAULT 0;`;
  // Ensure `pages_count` column exists on course materials
  //await prisma.$executeRaw`ALTER TABLE coursematerials ADD COLUMN IF NOT EXISTS pages_count integer DEFAULT 0;`;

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
  ];

  const coursesCreated: number[] = [];
  for (const c of coursesData) {
    // map author index (1-based in the original data) to actual user id
    const authorId = usersCreated[c.author - 1];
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
    const mappedUserId = usersCreated[uc.userid - 1];
    const mappedCourseId = coursesCreated[uc.courseid - 1];
    await prisma.userscourses.upsert({
      where: {
        userid_courseid: { userid: mappedUserId, courseid: mappedCourseId }
      },
      update: {},
      create: { userid: mappedUserId, courseid: mappedCourseId },
    });
  }

  // 4. (Previously checkpoints) - progress is tracked per-material in usersmaterialprogress

  // 5. Course Materials (JSONB)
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

  
  // Create invites
  const courses = await prisma.courses.findMany();

  for(const course of courses){
    await prisma.invites_hidden.createMany({
      data: [
        {
          courseId: course.id,
          code: `${course.name}-valid`,
          friendlyName: `Ważny dla ${course.name}`,
          createdAt: new Date(Date.now()).toISOString(),
          validFrom: new Date(Date.now()).toISOString(),
          validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
          maxUses: 999,
          createdById: course.author
        },
        {
          courseId: course.id,
          code: `${course.name}-expired`,
          friendlyName: `Przeterminowany dla ${course.name}`,
          createdAt: new Date(Date.now()).toISOString(),
          validFrom: new Date(Date.now()).toISOString(),
          validTo: new Date(Date.now()).toISOString(),
          maxUses: 999,
          createdById: course.author
        },
        {
          courseId: course.id,
          code: `${course.name}-used`,
          friendlyName: `Wszystkie miejsca zajęte dla ${course.name}`,
          createdAt: new Date(Date.now()).toISOString(),
          validFrom: new Date(Date.now()).toISOString(),
          validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
          maxUses: 0,
          createdById: course.author
        }
      ],
      skipDuplicates: true
    });
    };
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