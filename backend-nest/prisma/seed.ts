import { PrismaClient } from '@prisma/client';
import { CourseAccess } from '../src/courses/dto/create-course.dto'
import bcrypt from 'bcrypt'
import { PrismaPg } from "@prisma/adapter-pg";
import { info } from 'console';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});

export const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Rozpoczynanie seedowania bazy danych...');

  const saltRounds = 1




  // 1. Users
  const usersData = [
    { name: 'Alice Lee', email: 'alice@example.com', avatar: 'https://i.pravatar.cc/150?u=alice', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Bob Martin', email: 'bob@example.com', avatar: 'https://i.pravatar.cc/150?u=bob', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Carol Nguyen', email: 'carol@example.com', avatar: 'https://i.pravatar.cc/150?u=carol', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Dave Kowalski', email: 'dave@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Eve Nowak', email: 'eve@example.com', avatar: 'https://i.pravatar.cc/150?u=eve', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Frank Zielinski', email: 'frank@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Grace Chen', email: 'grace@example.com', avatar: 'https://i.pravatar.cc/150?u=grace', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Hank Adams', email: 'hank@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Ivy Kaczmarek', email: 'ivy@example.com', avatar: 'https://i.pravatar.cc/150?u=ivy', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Jack Smith', email: 'jack@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Laura Kowalska', email: 'laura@example.com', avatar: 'https://i.pravatar.cc/150?u=laura', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Michał Nowak', email: 'michal@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Anna Wiśniewska', email: 'anna@example.com', avatar: 'https://i.pravatar.cc/150?u=anna', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Piotr Zieliński', email: 'piotr@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Katarzyna Szymańska', email: 'katarzyna@example.com', avatar: 'https://i.pravatar.cc/150?u=katarzyna', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Marcin Jabłoński', email: 'marcin@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Olga Krawczyk', email: 'olga@example.com', avatar: 'https://i.pravatar.cc/150?u=olga', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Tomasz Lewandowski', email: 'tomasz@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Natalia Dąbrowska', email: 'natalia@example.com', avatar: 'https://i.pravatar.cc/150?u=natalia', password:(await bcrypt.hash('password1',saltRounds)) },
    { name: 'Jakub Kaczmarek', email: 'jakub@example.com', avatar: null, password:(await bcrypt.hash('password1',saltRounds)) },
  ];

  const usersCreated: number[] = [];
  for (const u of usersData) {
    let created;
    const existing = await prisma.users.findUnique({ where: { email: u.email } });
    if (existing) {
      created = await prisma.users.update({
        where: { id: existing.id },
        data: { avatar: u.avatar }, // Update avatar for existing users during seed
      });
    } else {
      created = await prisma.users.create({
        data: {
          name: u.name,
          email: u.email,
          password: u.password,
          avatar: u.avatar,
        },
      });
    }
    usersCreated.push(created.id);
  }



  // 2. Courses
  type CourseSeed = {
    name: string;
    author: number;
    access: CourseAccess;
    description?: string;
    shortDescription?: string;
    tokens: number;
  };

  const coursesData: CourseSeed[] = [
    { name: 'React Basics', author: 1, access: CourseAccess.public, description: 'Kompletny przegląd podstaw React: JSX, komponenty, props i stan.', shortDescription: 'Podstawy React: komponenty i JSX', tokens: 0 },
    { name: 'Node.js API Development', author: 2, access: CourseAccess.public, description: 'Budowa i projektowanie RESTful API w Node.js z użyciem Express i middleware.', shortDescription: 'Tworzenie API w Node.js', tokens: 10 },
    { name: 'PostgreSQL Fundamentals', author: 3, access: CourseAccess.partial, description: 'Nauczysz się modelować dane, pisać zapytania i optymalizować bazy Postgres.', shortDescription: 'Podstawy PostgreSQL i zapytań', tokens: 0 },
    { name: 'Fullstack Project Workshop', author: 1, access: CourseAccess.hidden, description: 'Warsztat projektowy: od pomysłu do działającej aplikacji fullstack.', shortDescription: 'Buduj aplikacje fullstack krok po kroku', tokens: 250 },
    {
      name: 'Advanced React Patterns',
      author: 1,
      access: CourseAccess.partial,
      description: 'Wzorce projektowe w React: kompozycja, custom hooki, render props i optymalizacje.',
      shortDescription: 'Wzorce i architektura komponentów React',
      tokens: 40,
    },
    { name: 'TypeScript for JS Developers', author: 2, access: CourseAccess.public, description: 'Wprowadzenie do TypeScript: typy, interfejsy, konfigurowanie projektu i migracja z JS.', shortDescription: 'TypeScript dla programistów JavaScript', tokens: 0 },
    { name: 'Docker & Containers', author: 4, access: CourseAccess.public, description: 'Praktyczne użycie Dockera: obrazy, Dockerfile, kontenery i najlepsze praktyki.', shortDescription: 'Podstawy Dockera i konteneryzacji', tokens: 60 },
    { name: 'Data Modeling with SQL', author: 3, access: CourseAccess.partial, description: 'Tworzenie ERD, normalizacja i projektowanie relacyjnych schematów danych.', shortDescription: 'Modelowanie danych i ERD', tokens: 15 },
    { name: 'UI/UX Essentials', author: 7, access: CourseAccess.public, description: 'Fundamenty projektowania interfejsów: hierarchia, typografia, użyteczność i prototypowanie.', shortDescription: 'Podstawy UI/UX i dobre praktyki', tokens: 0 },
    { name: 'Web Security Basics', author: 5, access: CourseAccess.hidden, description: 'Najważniejsze zagrożenia webowe i sposoby ich przeciwdziałania (XSS, CSRF, injection).', shortDescription: 'Podstawy bezpieczeństwa aplikacji webowych', tokens: 100 },
    { name: 'Frontend Performance Tuning', author: 6, access: CourseAccess.public, description: 'Optymalizacja ładowania i renderowania frontendu: lazy loading, code-splitting, caching.', shortDescription: 'Optymalizacja wydajności frontend', tokens: 20 },
    { name: 'Testing with Jest', author: 7, access: CourseAccess.public, description: 'Pisanie testów jednostkowych i integracyjnych przy użyciu Jest i mockowania.', shortDescription: 'Testowanie aplikacji z Jest', tokens: 0 },
    { name: 'CI/CD with GitHub Actions', author: 8, access: CourseAccess.public, description: 'Automatyzacja buildów, testów i deploymentu z GitHub Actions.', shortDescription: 'CI/CD z GitHub Actions', tokens: 80 },
    { name: 'Kubernetes Basics', author: 9, access: CourseAccess.partial, description: 'Wprowadzenie do Kubernetes: pod, service, deployment i skalowanie aplikacji.', shortDescription: 'Podstawy Kubernetes', tokens: 0 },
    { name: 'GraphQL API Design', author: 10, access: CourseAccess.partial, description: 'Projektowanie efektywnych API w GraphQL: schema design, resolvery i cache.', shortDescription: 'Projektowanie API w GraphQL', tokens: 45 },
    { name: 'Advanced TypeScript', author: 11, access: CourseAccess.public, description: 'Zaawansowane typy TypeScript: conditional, mapped i utility types.', shortDescription: 'Zaawansowane techniki w TypeScript', tokens: 5 },
    { name: 'Accessibility Fundamentals', author: 12, access: CourseAccess.public, description: 'Dostępność cyfrowa: ARIA, role, semantyczny HTML i testy A11Y.', shortDescription: 'Dostępność aplikacji webowych (A11Y)', tokens: 0 },
    { name: 'Design Systems', author: 13, access: CourseAccess.public, description: 'Tworzenie i utrzymanie design systemów: tokeny, komponenty i dokumentacja.', shortDescription: 'Budowanie i zarządzanie design systemem', tokens: 30 },
    { name: 'Refactoring Legacy Code', author: 14, access: CourseAccess.public, description: 'Strategie bezpiecznej refaktoryzacji kodu i zmniejszania długu technologicznego.', shortDescription: 'Refaktoryzacja i redukcja długu technologicznego', tokens: 0 },
    { name: 'Introduction to DevOps', author: 15, access: CourseAccess.partial, description: 'Kultura DevOps, narzędzia i praktyki integracji zespołów developerskich i operacyjnych.', shortDescription: 'Wprowadzenie do DevOps i praktyk', tokens: 10 },
    { name: 'Data Structures in JS', author: 16, access: CourseAccess.public, description: 'Przegląd struktur danych i algorytmów implementowanych w JavaScript.', shortDescription: 'Struktury danych i algorytmy w JS', tokens: 0 },
    { name: 'Performance Monitoring', author: 18, access: CourseAccess.public, description: 'Monitorowanie aplikacji: metryki, logi i tracing (Prometheus/Grafana).', shortDescription: 'Monitorowanie i metryki aplikacji', tokens: 0 },
    { name: 'Serverless Patterns', author: 19, access: CourseAccess.public, description: 'Wzorce dla architektur serverless: funkcje, eventy i projekt kosztów.', shortDescription: 'Wzorce architektury serverless', tokens: 120 },
    { name: 'Microservices with NestJS', author: 20, access: CourseAccess.partial, description: 'Budowa mikroserwisów z NestJS: moduły, komunikacja i deploy.', shortDescription: 'Mikroserwisy w NestJS', tokens: 200 },
    { name: 'Postgres Advanced', author: 21, access: CourseAccess.partial, description: 'Zaawansowane funkcje Postgres: indeksy, replikacja, JSONB i optymalizacje.', shortDescription: 'Zaawansowane techniki w Postgres', tokens: 0 },
    { name: 'Redis for Caching', author: 22, access: CourseAccess.public, description: 'Użycie Redis do cache, kolejek i prostych struktur danych.', shortDescription: 'Redis jako cache i broker', tokens: 35 },
    { name: 'Docker Compose in Practice', author: 23, access: CourseAccess.public, description: 'Praktyczne wzorce użycia docker-compose w lokalnym rozwoju i testach.', shortDescription: 'Docker Compose: praktyczne przykłady', tokens: 0 },
    { name: 'UX Research Basics', author: 24, access: CourseAccess.public, description: 'Metody badań UX: wywiady, testy użyteczności i analiza danych jakościowych.', shortDescription: 'Podstawy badań UX', tokens: 15 },
    { name: 'Intro to Machine Learning', author: 25, access: CourseAccess.public, description: 'Wprowadzenie do ML: modele, trening, ewaluacja i podstawowe algorytmy.', shortDescription: 'Wprowadzenie do uczenia maszynowego', tokens: 0 },
    { name: 'Web Accessibility Level AA', author: 26, access: CourseAccess.public, description: 'Praktyczne wymagania poziomu AA WCAG i ich wdrażanie w projektach.', shortDescription: 'Wdrożenie WCAG AA w projektach', tokens: 0 },
    { name: 'Project Management for Engineers', author: 27, access: CourseAccess.public, description: 'Zarządzanie projektami technicznymi: planowanie, estymacja i komunikacja.', shortDescription: 'Zarządzanie projektami technicznymi', tokens: 0 },
    { name: 'Effective Code Reviews', author: 28, access: CourseAccess.public, description: 'Jak przeprowadzać konstruktywne i skuteczne code review w zespole.', shortDescription: 'Praktyki skutecznych code reviews', tokens: 0 },
    { name: 'Database Migrations Best Practices', author: 29, access: CourseAccess.public, description: 'Strategie migracji bazy danych: tworzenie, testowanie i rollback.', shortDescription: 'Dobre praktyki migracji baz danych', tokens: 0 },
    { name: 'End-to-end Testing with Cypress', author: 30, access: CourseAccess.public, description: 'Testy end-to-end z Cypress: pisanie scenariuszy, izolacja i CI.', shortDescription: 'Testy E2E z Cypress', tokens: 0 },
  ];

  const coursesCreated: number[] = [];
  for (const c of coursesData) {
    // map author index (1-based in the original data) to actual user id
    const authorId = usersCreated[(c.author - 1) % usersCreated.length];
    // try to find by name+author to avoid duplicates
    let existing = await prisma.courses.findFirst({ where: { name: c.name, author: authorId } });
    if (!existing) {
      const shortDesc = c.shortDescription ?? (c.description ? String(c.description).split('.')[0] : null);
      const created = await prisma.courses.create({
        data: { name: c.name, access: c.access, author: authorId, description: c.description, shortDescription: shortDesc, tokens: c.tokens },
      });
      coursesCreated.push(created.id);
    } else {
      const shortDescUpdate = c.shortDescription ?? (c.description ? String(c.description).split('.')[0] : existing.shortDescription);
      existing = await prisma.courses.update({
        where: { id: existing.id },
        data: { access: c.access, description: c.description ?? existing.description, shortDescription: shortDescUpdate, tokens: c.tokens ?? existing.tokens },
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
    // Course 1: React Basics
    { courseid: 1, name: 'Wstęp do React', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['components','jsx'], body: 'Wprowadzenie do komponentów i JSX.' } },
    { courseid: 1, name: 'JSX w praktyce', type: 'article', content: { type: 'text', difficulty: 'beginner', topics: ['jsx','syntax'], body: 'Jak pisać czytelny JSX, wstawianie wyrażeń i najlepsze praktyki.' } },
    { courseid: 1, name: 'Renderowanie i Props (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 780, url: 'https://videos.example.com/react-basics-render-props.mp4' } },
    { courseid: 1, name: 'Cheatsheet: Hooki podstawowe', type: 'file', content: { type: 'file', filename: 'react-hooks-cheatsheet.pdf', url: 'https://files.example.com/react-hooks-cheatsheet.pdf' } },

    // Course 2: Node.js API Development
    { courseid: 2, name: 'Utworzenie prostego API w Node.js', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['express','routing','middleware'], body: 'Prowadzenie przez budowę prostego REST API z użyciem Express.' } },
    { courseid: 2, name: 'Routing i middleware', type: 'article', content: { type: 'text', difficulty: 'beginner', topics: ['routing','middleware'], body: 'Jak organizować routing i pisać middleware w Express.' } },
    { courseid: 2, name: 'Autoryzacja JWT (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 900, url: 'https://videos.example.com/node-jwt-auth.mp4' } },
    { courseid: 2, name: 'Przykładowy projekt API', type: 'file', content: { type: 'file', filename: 'node-api-sample.zip', url: 'https://files.example.com/node-api-sample.zip' } },

    // Course 3: PostgreSQL Fundamentals
    { courseid: 3, name: 'SQL: JOINy w praktyce', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['joins','select'], body: 'Omówienie INNER/LEFT/RIGHT JOIN z przykładami zapytań.' } },
    { courseid: 3, name: 'Tworzenie tabel i typy danych', type: 'article', content: { type: 'text', difficulty: 'beginner', topics: ['create table','types'], body: 'Definiowanie schematu, typów kolumn i ograniczeń.' } },
    { courseid: 3, name: 'Indeksy i wydajność', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['indexes','query plan'], body: 'Kiedy używać indeksów i jak czytać plan zapytania.' } },
    { courseid: 3, name: 'Zestaw zapytań przykładowych', type: 'file', content: { type: 'file', filename: 'sql-examples.sql', url: 'https://files.example.com/sql-examples.sql' } },

    // Course 4: Docker & Containers
    { courseid: 4, name: 'Dockerfile: krok po kroku', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['dockerfile','layers'], body: 'Jak pisać Dockerfile zoptymalizowany pod rozmiar obrazu.' } },
    { courseid: 4, name: 'Budowanie wieloetapowe', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['multistage','optimization'], body: 'Techniki multistage build dla mniejszych obrazów.' } },
    { courseid: 4, name: 'Docker Compose w praktyce (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 720, url: 'https://videos.example.com/docker-compose-practice.mp4' } },
    { courseid: 4, name: 'Praktyczne przykłady docker-compose', type: 'file', content: { type: 'file', filename: 'docker-compose.yml', url: 'https://files.example.com/docker-compose-sample.yml' } },
    { courseid: 4, name: 'Checklist: bezpieczeństwo kontenerów', type: 'slides', content: { type: 'slides', difficulty: 'intermediate', url: 'https://slides.example.com/docker-security.pdf', notes: 'Najważniejsze praktyki bezpieczeństwa dla kontenerów.' } },

    // Course 5: Advanced React Patterns
    { courseid: 5, name: 'Kompozycja komponentów', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['composition','children','api design'], body: 'Jak projektować komponenty wielokrotnego użytku z wykorzystaniem composition i props.children.' } },
    { courseid: 5, name: 'Custom Hooks w praktyce (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 1120, url: 'https://videos.example.com/advanced-react-hooks.mp4' } },
    { courseid: 5, name: 'Render Props i Compound Components', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['render props','compound components','state sharing'], body: 'Porównanie dwóch popularnych wzorców organizacji złożonych interfejsów w React.' } },
    { courseid: 5, name: 'Przykładowy pakiet komponentów', type: 'file', content: { type: 'file', filename: 'react-component-kit.zip', url: 'https://files.example.com/react-component-kit.zip' } },

    // Course 6: TypeScript for JS Developers
    { courseid: 6, name: 'Wprowadzenie do TypeScript', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['types','interfaces'], body: 'Podstawowe typy, interfejsy i konfiguracja projektu TypeScript.' } },
    { courseid: 6, name: 'Konfiguracja tsconfig', type: 'article', content: { type: 'text', difficulty: 'beginner', topics: ['tsconfig'], body: 'Omówienie najważniejszych opcji tsconfig.json.' } },
    { courseid: 6, name: 'Generics i zaawansowane typy (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 850, url: 'https://videos.example.com/ts-generics.mp4' } },
    { courseid: 6, name: 'Przykładowy projekt TypeScript', type: 'file', content: { type: 'file', filename: 'ts-sample.zip', url: 'https://files.example.com/ts-sample.zip' } },

    // Course 7: Docker & Containers (duplicate from earlier author mapping) - using courseid 7 for UI/UX earlier, but following list
    { courseid: 7, name: 'UI Patterns for Components', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['ui','patterns'], body: 'Wzorce interfejsu: atomy, molekuły, organizmy.' } },
    { courseid: 7, name: 'Design Tokens', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['design tokens','theming'], body: 'Jak używać design tokens do spójnego stylowania.' } },
    { courseid: 7, name: 'A/B Testing podstawy (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 600, url: 'https://videos.example.com/ab-testing-basics.mp4' } },
    { courseid: 7, name: 'UX Research checklist', type: 'file', content: { type: 'file', filename: 'ux-research-checklist.pdf', url: 'https://files.example.com/ux-research-checklist.pdf' } },

    // Course 8: Data Modeling with SQL
    { courseid: 8, name: 'Modelowanie danych: ERD', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['erd','modeling'], body: 'Jak tworzyć diagramy ER i mapować encje na tabele.' } },
    { courseid: 8, name: 'Normalizacja przykład', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['normalization'], body: 'Przykłady normalizacji od 1NF do 3NF.' } },
    { courseid: 8, name: 'Query tuning (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 720, url: 'https://videos.example.com/query-tuning.mp4' } },
    { courseid: 8, name: 'Przykładowe diagramy ER', type: 'file', content: { type: 'file', filename: 'erd-examples.pdf', url: 'https://files.example.com/erd-examples.pdf' } },

    // Course 9: UI/UX Essentials
    { courseid: 9, name: 'Zasady dostępności (A11Y)', type: 'slides', content: { type: 'slides', difficulty: 'beginner', url: 'https://slides.example.com/accessibility-a11y.pdf', notes: 'Najważniejsze wytyczne i checklisty.' } },
    { courseid: 9, name: 'Kontrast i kolor', type: 'article', content: { type: 'text', difficulty: 'beginner', topics: ['contrast','color'], body: 'Dlaczego kontrast jest ważny i jak go mierzyć.' } },
    { courseid: 9, name: 'Tworzenie prototypów', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 540, url: 'https://videos.example.com/prototyping.mp4' } },
    { courseid: 9, name: 'Zasoby: pattern library', type: 'file', content: { type: 'file', filename: 'pattern-library.zip', url: 'https://files.example.com/pattern-library.zip' } },

    // Course 10: Web Security Basics
    { courseid: 10, name: 'Podstawowe ataki sieciowe', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['xss','csrf','injection'], body: 'Przykłady XSS, CSRF i podstawowych środków zaradczych.' } },
    { courseid: 10, name: 'Bezpieczne przechowywanie haseł', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['bcrypt','salt'], body: 'Dobre praktyki hashowania haseł i zarządzania sekretami.' } },
    { courseid: 10, name: 'HTTPS i certyfikaty (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 420, url: 'https://videos.example.com/https-basics.mp4' } },
    { courseid: 10, name: 'Lista kontrolna bezpieczeństwa', type: 'file', content: { type: 'file', filename: 'security-checklist.pdf', url: 'https://files.example.com/security-checklist.pdf' } },

    // Course 11: Frontend Performance Tuning
    { courseid: 11, name: 'Optymalizacja ładowania', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['lazy loading','code splitting'], body: 'Techniki optymalizacji ładowania zasobów frontendowych.' } },
    { courseid: 11, name: 'Analiza bundle', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['bundle','webpack'], body: 'Jak analizować i zmniejszać rozmiar paczki.' } },
    { courseid: 11, name: 'Krytyczne renderowanie (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 780, url: 'https://videos.example.com/critical-rendering.mp4' } },
    { courseid: 11, name: 'Przykładowe narzędzia do profilowania', type: 'file', content: { type: 'file', filename: 'perf-tools.txt', url: 'https://files.example.com/perf-tools.txt' } },

    // Course 12: Testing with Jest
    { courseid: 12, name: 'Pisanie testów jednostkowych', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 640, url: 'https://videos.example.com/jest-getting-started.mp4' } },
    { courseid: 12, name: 'Mockowanie i asercje', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['mocks','spies'], body: 'Jak mockować zależności oraz pisać stabilne asercje.' } },
    { courseid: 12, name: 'Testy integracyjne', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['integration','e2e'], body: 'Różnice między testami jednostkowymi i integracyjnymi oraz przykłady.' } },
    { courseid: 12, name: 'Przykłady konfiguracji Jest', type: 'file', content: { type: 'file', filename: 'jest.config.js', url: 'https://files.example.com/jest.config.js' } },

    // Course 13: CI/CD with GitHub Actions
    { courseid: 13, name: 'CI/CD: przykładowy workflow', type: 'file', content: { type: 'file', filename: 'github-actions.yml', url: 'https://files.example.com/github-actions-sample.yml' } },
    { courseid: 13, name: 'Testy i deployment', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['ci','deploy'], body: 'Jak zintegrować testy z pipeline i automatyczny deployment.' } },
    { courseid: 13, name: 'Wersjonowanie i semver (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 480, url: 'https://videos.example.com/semver-basics.mp4' } },
    { courseid: 13, name: 'Przykładowe skrypty deploy', type: 'file', content: { type: 'file', filename: 'deploy-scripts.zip', url: 'https://files.example.com/deploy-scripts.zip' } },

    // Course 14: Kubernetes Basics
    { courseid: 14, name: 'Kubernetes: zasoby podstawowe', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['pod','service','deployment'], body: 'Opis obiektów Kubernetes i ich zastosowań.' } },
    { courseid: 14, name: 'Deployments i skalowanie', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['scaling'], body: 'Jak definiować Deployment i skalować aplikacje.' } },
    { courseid: 14, name: 'Kubectl cheat sheet (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 420, url: 'https://videos.example.com/kubectl-cheatsheet.mp4' } },
    { courseid: 14, name: 'Przykładowe manifesty', type: 'file', content: { type: 'file', filename: 'k8s-manifests.zip', url: 'https://files.example.com/k8s-manifests.zip' } },

    // Course 15: GraphQL API Design
    { courseid: 15, name: 'GraphQL: podstawy schematu', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['schema','queries','mutations'], body: 'Jak projektować schemat GraphQL i definicje typów.' } },
    { courseid: 15, name: 'Resolvers i DataLoader', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['resolvers','dataloader'], body: 'Optymalizacje resolverów i zapobieganie N+1.' } },
    { courseid: 15, name: 'Security w GraphQL (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 600, url: 'https://videos.example.com/graphql-security.mp4' } },
    { courseid: 15, name: 'Przykładowy serwer GraphQL', type: 'file', content: { type: 'file', filename: 'graphql-server-sample.zip', url: 'https://files.example.com/graphql-server-sample.zip' } },

    // Course 16: Advanced TypeScript
    { courseid: 16, name: 'Zaawansowane typy', type: 'text', content: { type: 'text', difficulty: 'advanced', topics: ['conditional types','mapped types'], body: 'Conditional i mapped types wraz z przykładami.' } },
    { courseid: 16, name: 'Type inference i narzędzia', type: 'article', content: { type: 'text', difficulty: 'advanced', topics: ['inference','tools'], body: 'Jak czytać i poprawiać inferencję typów.' } },
    { courseid: 16, name: 'Praktyczne generics (wideo)', type: 'video', content: { type: 'video', difficulty: 'advanced', duration: 900, url: 'https://videos.example.com/ts-advanced-generics.mp4' } },
    { courseid: 16, name: 'Repozytorium przykładów TS', type: 'file', content: { type: 'file', filename: 'ts-advanced-examples.zip', url: 'https://files.example.com/ts-advanced-examples.zip' } },

    // Course 17: Accessibility Fundamentals
    { courseid: 17, name: 'Wprowadzenie do dostępności', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['a11y','aria'], body: 'Podstawowe role ARIA i znaczniki poprawiające dostępność.' } },
    { courseid: 17, name: 'Semantyczny HTML', type: 'article', content: { type: 'text', difficulty: 'beginner', topics: ['html','semantics'], body: 'Jak pisać semantyczny HTML dla lepszej dostępności.' } },
    { courseid: 17, name: 'Testy automatyczne a11y (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 480, url: 'https://videos.example.com/a11y-testing.mp4' } },
    { courseid: 17, name: 'Checklist a11y', type: 'file', content: { type: 'file', filename: 'a11y-checklist.pdf', url: 'https://files.example.com/a11y-checklist.pdf' } },

    // Course 18: Design Systems
    { courseid: 18, name: 'Wprowadzenie do design systems', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['design system','components'], body: 'Co to jest design system i dlaczego warto go mieć.' } },
    { courseid: 18, name: 'Tokeny i theming', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['tokens','theming'], body: 'Zarządzanie kolorami i spacingiem przez tokeny.' } },
    { courseid: 18, name: 'Biblioteka komponentów (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 700, url: 'https://videos.example.com/design-system-library.mp4' } },
    { courseid: 18, name: 'Pattern library download', type: 'file', content: { type: 'file', filename: 'pattern-library.zip', url: 'https://files.example.com/pattern-library-v2.zip' } },

    // Course 19: Refactoring Legacy Code
    { courseid: 19, name: 'Podejścia do refaktoryzacji', type: 'text', content: { type: 'text', difficulty: 'intermediate', topics: ['refactor','tech debt'], body: 'Strategie bezpiecznej refaktoryzacji kodu.' } },
    { courseid: 19, name: 'Test-driven refactor', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['tdd','refactor'], body: 'Jak pisać testy przed refaktoryzacją i dlaczego to pomaga.' } },
    { courseid: 19, name: 'Case study (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 820, url: 'https://videos.example.com/refactor-case-study.mp4' } },
    { courseid: 19, name: 'Przykłady refactor pull requests', type: 'file', content: { type: 'file', filename: 'refactor-prs.zip', url: 'https://files.example.com/refactor-prs.zip' } },

    // Course 20: Introduction to DevOps
    { courseid: 20, name: 'Wprowadzenie do DevOps', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['devops','culture'], body: 'Podstawowe koncepcje DevOps i współpraca zespołów.' } },
    { courseid: 20, name: 'Monitoring i alerty', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['monitoring','alerts'], body: 'Najlepsze praktyki monitorowania aplikacji i konfiguracji alertów.' } },
    { courseid: 20, name: 'CI/CD overview (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 560, url: 'https://videos.example.com/devops-ci-cd.mp4' } },
    { courseid: 20, name: 'DevOps checklist', type: 'file', content: { type: 'file', filename: 'devops-checklist.pdf', url: 'https://files.example.com/devops-checklist.pdf' } },

    // Course 21: Data Structures in JS
    { courseid: 21, name: 'Tablice i listy', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['arrays','lists'], body: 'Przegląd podstawowych struktur danych w JS.' } },
    { courseid: 21, name: 'Stosy i kolejki', type: 'article', content: { type: 'text', difficulty: 'beginner', topics: ['stack','queue'], body: 'Implementacje stosu i kolejki w JS.' } },
    { courseid: 21, name: 'Algorytmy sortowania (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 900, url: 'https://videos.example.com/sorting-algorithms.mp4' } },
    { courseid: 21, name: 'Zestaw implementacji', type: 'file', content: { type: 'file', filename: 'data-structures-js.zip', url: 'https://files.example.com/data-structures-js.zip' } },

    // Course 22: Secure Authentication
    { courseid: 22, name: 'Wprowadzenie do uwierzytelniania', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['auth','sessions'], body: 'Różnice między sesjami a tokenami.' } },
    { courseid: 22, name: 'OAuth2 i OpenID Connect', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['oauth2','oidc'], body: 'Jak działa OAuth2 i kiedy używać OIDC.' } },
    { courseid: 22, name: 'Bezpieczne session cookies (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 540, url: 'https://videos.example.com/sessions-security.mp4' } },
    { courseid: 22, name: 'Przykładowa konfiguracja OAuth', type: 'file', content: { type: 'file', filename: 'oauth-config-example.json', url: 'https://files.example.com/oauth-config-example.json' } },

    // Course 23: Performance Monitoring
    { courseid: 23, name: 'Wprowadzenie do monitoringu', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['monitoring','metrics'], body: 'Podstawy METRICS, logs i tracing.' } },
    { courseid: 23, name: 'Prometheus i Grafana', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['prometheus','grafana'], body: 'Jak zbierać metryki i tworzyć dashboardy.' } },
    { courseid: 23, name: 'Distributed tracing (wideo)', type: 'video', content: { type: 'video', difficulty: 'advanced', duration: 780, url: 'https://videos.example.com/distributed-tracing.mp4' } },
    { courseid: 23, name: 'Eksportery i konfiguracje', type: 'file', content: { type: 'file', filename: 'monitoring-config.zip', url: 'https://files.example.com/monitoring-config.zip' } },

    // Course 24: Serverless Patterns
    { courseid: 24, name: 'Serverless: wprowadzenie', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['serverless','functions'], body: 'Kiedy używać serverless i jakie są kompromisy.' } },
    { courseid: 24, name: 'Funkcje i cold starts', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['cold start','performance'], body: 'Jak minimalizować wpływ cold starts na aplikację.' } },
    { courseid: 24, name: 'Architectures for serverless (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 660, url: 'https://videos.example.com/serverless-arch.mp4' } },
    { courseid: 24, name: 'Przykładowe funkcje', type: 'file', content: { type: 'file', filename: 'serverless-examples.zip', url: 'https://files.example.com/serverless-examples.zip' } },

    // Course 25: Microservices with NestJS
    { courseid: 25, name: 'Wprowadzenie do NestJS', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['nestjs','architecture'], body: 'Podstawy architektury NestJS i modułów.' } },
    { courseid: 25, name: 'Komunikacja między usługami', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['rpc','messaging'], body: 'Wzorce komunikacji: REST, gRPC, message broker.' } },
    { courseid: 25, name: 'CQRS i Event Sourcing (wideo)', type: 'video', content: { type: 'video', difficulty: 'advanced', duration: 900, url: 'https://videos.example.com/cqrs-event-sourcing.mp4' } },
    { courseid: 25, name: 'Sample microservice repo', type: 'file', content: { type: 'file', filename: 'nestjs-microservice-sample.zip', url: 'https://files.example.com/nestjs-microservice-sample.zip' } },

    // Course 26: Postgres Advanced
    { courseid: 26, name: 'Zaawansowane typy w Postgres', type: 'text', content: { type: 'text', difficulty: 'advanced', topics: ['jsonb','arrays'], body: 'Wykorzystanie JSONB, tablic i typów niestandardowych.' } },
    { courseid: 26, name: 'Funkcje i procedury', type: 'article', content: { type: 'text', difficulty: 'advanced', topics: ['functions','procedures'], body: 'Tworzenie funkcji PL/pgSQL i ich zastosowania.' } },
    { courseid: 26, name: 'Replikacja i HA (wideo)', type: 'video', content: { type: 'video', difficulty: 'advanced', duration: 960, url: 'https://videos.example.com/postgres-replication.mp4' } },
    { courseid: 26, name: 'Zestaw skryptów DBA', type: 'file', content: { type: 'file', filename: 'postgres-dba-scripts.zip', url: 'https://files.example.com/postgres-dba-scripts.zip' } },

    // Course 27: Redis for Caching
    { courseid: 27, name: 'Wprowadzenie do Redis', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['redis','cache'], body: 'Podstawy modelu klucz-wartość i użycia jako cache.' } },
    { courseid: 27, name: 'Schematy wygaśnięć i TTL', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['ttl','eviction'], body: 'Zarządzanie czasem życia kluczy i polityki eviction.' } },
    { courseid: 27, name: 'Redis jako broker wiadomości (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 600, url: 'https://videos.example.com/redis-broker.mp4' } },
    { courseid: 27, name: 'Skrypty i konfiguracje Redis', type: 'file', content: { type: 'file', filename: 'redis-scripts.zip', url: 'https://files.example.com/redis-scripts.zip' } },

    // Course 28: Docker Compose in Practice
    { courseid: 28, name: 'Docker Compose: podstawy', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['compose','services'], body: 'Jak definiować usługi w docker-compose i powiązania sieciowe.' } },
    { courseid: 28, name: 'Zależności usług', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['depends_on','healthcheck'], body: 'Jak zarządzać kolejnością uruchomienia i healthchecks.' } },
    { courseid: 28, name: 'Przykłady docker-compose (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 540, url: 'https://videos.example.com/docker-compose-examples.mp4' } },
    { courseid: 28, name: 'Repo z przykładami', type: 'file', content: { type: 'file', filename: 'compose-examples.zip', url: 'https://files.example.com/compose-examples.zip' } },

    // Course 29: UX Research Basics
    { courseid: 29, name: 'Metody badawcze UX', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['interviews','surveys'], body: 'Przegląd metod jakościowych i ilościowych w badaniach UX.' } },
    { courseid: 29, name: 'Analiza wyników', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['analysis','synthesis'], body: 'Jak analizować dane i tworzyć insighty użytkowników.' } },
    { courseid: 29, name: 'Moderowane testy użyteczności (wideo)', type: 'video', content: { type: 'video', difficulty: 'beginner', duration: 480, url: 'https://videos.example.com/moderated-usability.mp4' } },
    { courseid: 29, name: 'Szablony wywiadów', type: 'file', content: { type: 'file', filename: 'interview-templates.docx', url: 'https://files.example.com/interview-templates.docx' } },

    // Course 30: Intro to Machine Learning
    { courseid: 30, name: 'Wprowadzenie do ML', type: 'text', content: { type: 'text', difficulty: 'beginner', topics: ['ml','supervised'], body: 'Podstawowe pojęcia: modele nadzorowane i nienadzorowane.' } },
    { courseid: 30, name: 'Ekstrakcja cech', type: 'article', content: { type: 'text', difficulty: 'intermediate', topics: ['feature engineering'], body: 'Techniki przygotowania cech dla modeli ML.' } },
    { courseid: 30, name: 'Trening modelu (wideo)', type: 'video', content: { type: 'video', difficulty: 'intermediate', duration: 920, url: 'https://videos.example.com/ml-training.mp4' } },
    { courseid: 30, name: 'Zestaw danych przykładowych', type: 'file', content: { type: 'file', filename: 'ml-sample-dataset.csv', url: 'https://files.example.com/ml-sample-dataset.csv' } },
  ];

  const quizzes = [
	
    { courseid: 1, name: 'Quiz: Podstawy React', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to JSX?', a: ['Rozszerzenie JavaScript do opisu UI','Serwer HTTP','Biblioteka stanów'], correct: 0 }, { q: 'Jak przekazywane są dane do komponentu?', a: ['Przez props','Przez SQL','Przez CSS'], correct: 0 }] } },
    { courseid: 2, name: 'Quiz: REST vs GraphQL', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Które stwierdzenie opisuje GraphQL?', a: ['Klient precyzuje strukturę odpowiedzi','To typ bazy danych','To framework CSS'], correct: 0 }] } },
    { courseid: 3, name: 'Quiz: Normalizacja baz danych', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co opisuje 3NF?', a: ['Trzecią postać normalną','Rodzaj indeksu','Typ kolumny'], correct: 0 }] } },
    { courseid: 5, name: 'Quiz: Advanced React Patterns', type: 'quiz', content: { type: 'quiz', difficulty: 'intermediate', questions: [{ q: 'Kiedy warto użyć custom hooka zamiast render props?', a: ['Gdy chcemy współdzielić logikę bez narzucania struktury UI','Zawsze zamiast komponentu funkcyjnego','Tylko przy klasowych komponentach'], correct: 0 }] } },
    { courseid: 6, name: 'Quiz: Typy i interfejsy', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Do czego służy interface w TypeScript?', a: ['Do opisania kształtu obiektu','Do tworzenia hooków','Do stylowania komponentów'], correct: 0 }] } },
    { courseid: 7, name: 'Quiz: UX heuristics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co opisuje heurystyka Nielsena?', a: ['Zbiór zasad użyteczności','Typ bazy danych','Sposób renderowania'], correct: 0 }] } },
    { courseid: 8, name: 'Quiz: Modelowanie ER', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co reprezentuje encja?', a: ['Obiekt domenowy','Typ indeksu','Kolor UI'], correct: 0 }] } },
    { courseid: 9, name: 'Quiz: A11Y podstawy', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co oznacza A11Y?', a: ['Accessibility','Autonomy','Analytics'], correct: 0 }] } },
    { courseid: 10, name: 'Quiz: Podstawy bezpieczeństwa', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to XSS?', a: ['Cross-Site Scripting','Typ bazy danych','Sposób testowania'], correct: 0 }] } },
    { courseid: 11, name: 'Quiz: Performance basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to lazy loading?', a: ['Ładowanie gdy potrzebne','Szybsze kompilowanie','Typ bazy danych'], correct: 0 }] } },
    { courseid: 12, name: 'Quiz: Testowanie w JS', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co sprawdza test jednostkowy?', a: ['Pojedynczą jednostkę kodu','Integrację systemu','UI w przeglądarce'], correct: 0 }] } },
    { courseid: 13, name: 'Quiz: CI/CD concepts', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co oznacza CI?', a: ['Continuous Integration','Code Inspection','Cloud Infrastructure'], correct: 0 }] } },
    { courseid: 14, name: 'Quiz: Kubernetes basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to jest Pod?', a: ['Najmniejsza jednostka w K8s','Typ bazy danych','Sposób logowania'], correct: 0 }] } },
    { courseid: 15, name: 'Quiz: GraphQL concepts', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Czym jest resolver?', a: ['Funkcja odpowiadająca za zwrócenie danych','Typ bazy danych','Sposób testowania'], correct: 0 }] } },
    { courseid: 16, name: 'Quiz: Advanced TS', type: 'quiz', content: { type: 'quiz', difficulty: 'advanced', questions: [{ q: 'Co to są conditional types?', a: ['Typy zależne od warunku','Framework CSS','Sposób bundlingu'], correct: 0 }] } },
    { courseid: 17, name: 'Quiz: Accessibility basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to ARIA?', a: ['Accessible Rich Internet Applications','Typ bazy danych','Sposób formatowania'], correct: 0 }] } },
    { courseid: 18, name: 'Quiz: Design system concepts', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to design token?', a: ['Abstrakcja wartości projektowych','Typ testu','Sposób komunikacji'], correct: 0 }] } },
    { courseid: 19, name: 'Quiz: Refactoring', type: 'quiz', content: { type: 'quiz', difficulty: 'intermediate', questions: [{ q: 'Jaki jest pierwszy krok refaktoryzacji?', a: ['Dodać testy','Usunąć kod','Zmienić API'], correct: 0 }] } },
    { courseid: 20, name: 'Quiz: DevOps basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co oznacza CI?', a: ['Continuous Integration','Code Inspection','Cloud Initiative'], correct: 0 }] } },
    { courseid: 21, name: 'Quiz: Data structures', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to LIFO?', a: ['Last In First Out','Longest In First Out','Lightweight Input Format'], correct: 0 }] } },
    { courseid: 22, name: 'Quiz: Authentication basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to JWT?', a: ['JSON Web Token','Java Web Tool','Joint Web Transaction'], correct: 0 }] } },
    { courseid: 23, name: 'Quiz: Monitoring concepts', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to tracing?', a: ['Śledzenie żądań przez system','Typ bazy danych','Framework testowy'], correct: 0 }] } },
    { courseid: 24, name: 'Quiz: Serverless basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to cold start?', a: ['Opóźnienie przy pierwszym uruchomieniu funkcji','Typ testu','Sposób deploy'], correct: 0 }] } },
    { courseid: 25, name: 'Quiz: Microservices patterns', type: 'quiz', content: { type: 'quiz', difficulty: 'intermediate', questions: [{ q: 'Co to jest saga pattern?', a: ['Koordynacja transakcji rozproszonych','Typ indeksu','Sposób deploy'], correct: 0 }] } },
    { courseid: 26, name: 'Quiz: Postgres internals', type: 'quiz', content: { type: 'quiz', difficulty: 'advanced', questions: [{ q: 'Co to MVCC?', a: ['Multi-Version Concurrency Control','Model Version Control','Metric Versioning'], correct: 0 }] } },
    { courseid: 27, name: 'Quiz: Redis basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Czy Redis jest bazą danych?', a: ['Tak, klucz-wartość','Nie, to narzędzie CI','Nie, to framework frontendowy'], correct: 0 }] } },
    { courseid: 28, name: 'Quiz: Compose basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co robi docker-compose up?', a: ['Uruchamia zdefiniowane usługi','Resetuje system','Instaluje zależności'], correct: 0 }] } },
    { courseid: 29, name: 'Quiz: UX research', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to persona?', a: ['Archetyp użytkownika','Typ pliku','Sposób deploy'], correct: 0 }] } },
    { courseid: 30, name: 'Quiz: ML basics', type: 'quiz', content: { type: 'quiz', difficulty: 'beginner', questions: [{ q: 'Co to supervised learning?', a: ['Uczenie z etykietami','Uczenie bez etykiet','Rodzaj bazy danych'], correct: 0 }] } },
  ];

  for (let i = 1; i <= coursesData.length; i += 1) {
    materials.push({
      courseid: i,
      name: 'Zadanie z zalacznikiem',
      type: 'text',
      content: {
        type: 'text',
        difficulty: 'beginner',
        topics: ['zadanie', 'zalacznik'],
        body: 'W tym materiale znajduje sie zadanie wymagajace przeslania zalacznika.',
      },
    });
  }

  const paidMaterialPricing: Record<string, number> = {
    'Cheatsheet: Hooki podstawowe': 15,
    'Przykładowy projekt API': 25,
    'Zestaw zapytań przykładowych': 10,
    'Checklist: bezpieczeństwo kontenerów': 20,
    'Repo z przykładami': 12,
  };

  for (const m of materials) {
    const mappedCourseId = coursesCreated[m.courseid - 1];
    const materialTokens = paidMaterialPricing[m.name] ?? 0;
    const existingMaterial = await prisma.coursematerials.findFirst({
      where: { courseid: mappedCourseId, name: m.name },
    });

    if (existingMaterial) {
      await prisma.coursematerials.update({
        where: { uniqueid: existingMaterial.uniqueid },
        data: { type: m.type, content: m.content, pages_count: existingMaterial.pages_count ?? 0, tokens: materialTokens },
      });
      continue;
    }

    await prisma.coursematerials.create({
      data: { courseid: mappedCourseId, name: m.name, type: m.type, content: m.content, pages_count: 0, tokens: materialTokens },
    });
  }

const updatedMaterials = [
    // Course 1 materials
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
              { heading: 'Dlaczego komponenty są ważne', paragraphs: ['Komponent pozwala zamknąć logikę i wygląd jednego fragmentu interfejsu w jednym miejscu.', 'Dzięki temu łatwiej utrzymać kod, testować go i ponownie wykorzystywać w innych widokach.'] },
              { heading: 'Jak React aktualizuje widok', paragraphs: ['Widok jest wynikiem stanu komponentu oraz jego propsów.', 'Po zmianie danych React przelicza nowy opis UI i aktualizuje tylko potrzebne fragmenty drzewa DOM.'] },
            ],
            bullets: ['Komponenty dzielą interfejs na mniejsze części.', 'Props przekazują dane z rodzica do dziecka.', 'Stan przechowuje dane zmieniające się w czasie.'],
          },
        },
        {
          page_number: 2,
          title: 'JSX w praktyce',
          content: {
            type: 'article',
            lead: 'JSX pozwala opisywać strukturę interfejsu składnią przypominającą HTML, ale nadal wewnątrz JavaScriptu.',
            sections: [ { heading: 'Co daje JSX', paragraphs: ['Kod widoku jest czytelniejszy, bo struktura komponentu i logika są blisko siebie.', 'Możesz wstawiać wyrażenia JavaScript w nawiasach klamrowych, np. imię użytkownika lub wynik funkcji.'] } ],
            note: 'Pod spodem JSX jest zamieniany na wywołania funkcji React tworzących elementy interfejsu.',
          },
        },
        {
          page_number: 3,
          title: 'Hooki: useState i useEffect',
          content: {
            type: 'article',
            lead: 'Najważniejsze hooki w komponentach funkcyjnych: zarządzanie stanu i efektów.',
            sections: [ { heading: 'useState', paragraphs: ['Służy do przechowywania lokalnego stanu komponentu.', 'Przykład: const [count, setCount] = useState(0).'] }, { heading: 'useEffect', paragraphs: ['Pozwala uruchomić efekt uboczny po renderze.', 'Używaj zależności, by kontrolować kiedy efekt się uruchamia.'] } ],
            bullets: ['Unikaj efektów bez zależności.', 'Czyść subskrypcje w funkcji zwrotnej useEffect.'],
          },
        },
        {
          page_number: 4,
          title: 'Przykłady praktyczne',
          content: {
            type: 'article',
            lead: 'Kilka krótkich przykładów użycia komponentów, props i hooków.',
            sections: [ { heading: 'Przykład 1', paragraphs: ['Mały komponent licznika z useState.'] }, { heading: 'Przykład 2', paragraphs: ['Efekt pobierający dane z API przy użyciu useEffect.'] } ],
          },
        },
      ],
    },

    {
      materialName: 'JSX w praktyce',
      pages: [
        { page_number: 1, title: 'Składnia i wyrażenia', content: { type: 'article', lead: 'Wstawianie wyrażeń JavaScript w JSX oraz obsługa atrybutów.', sections: [{ heading: 'Wyrażenia w JSX', paragraphs: ['Możesz wstawiać wyrażenia w nawiasach {}.', 'Nie możesz używać instrukcji warunkowych bezpośrednio — użyj operatora warunkowego lub funkcji.'] }], bullets: ['Używaj kluczy w listach.', 'Unikaj złożonych wyrażeń w renderze.'] } },
        { page_number: 2, title: 'Atrybuty i dzieci', content: { type: 'article', lead: 'Jak przekazywać atrybuty i children do komponentów.', sections: [{ heading: 'Props.children', paragraphs: ['Props.children zawiera elementy zagnieżdżone przez rodzica.'] }] } },
      ],
    },

    {
      materialName: 'Renderowanie i Props (wideo)',
      pages: [
        { 
          page_number: 1, 
          title: 'Plan wideo', 
          content: { 
            type: 'article', 
            video: 'https://www.youtube.com/embed/SqcY0GlETPk',
            description: 'Omówienie renderowania oraz przykład przekazywania props.', 
            sections: [{ heading: 'Wprowadzenie', paragraphs: ['Co to jest renderowanie.', 'Różnica między renderem a aktualizacją.'] }]
          } 
        },
        { page_number: 2, title: 'Przykład kodu', content: { type: 'article', lead: 'Kod przykładowy komponentu rodzica i dziecka.', sections: [{ heading: 'Kod', paragraphs: ['Przykład z listą i kartą użytkownika.'] }] } },
      ],
    },

    {
      materialName: 'Quiz: Podstawy React',
      pages: [
        { page_number: 1, title: 'Instrukcja', content: { type: 'quiz-intro', description: 'Kilka pytań sprawdzających podstawy React.', bullets: ['Czytaj uważnie.', 'Quiz wielokrotnego wyboru.'], sampleQuestion: { question: 'Które stwierdzenie najlepiej opisuje JSX?', answers: ['To składnia do opisu UI wewnątrz JavaScriptu', 'To osobny język', 'To baza danych'], correctIndex: 0 } } },
      ],
    },

    // Course 2 materials
    {
      materialName: 'Utworzenie prostego API w Node.js',
      pages: [
        { page_number: 1, title: 'Rozpoczęcie projektu', content: { type: 'article', lead: 'Inicjalizacja projektu, instalacja Express i pierwsze endpointy.', sections: [{ heading: 'Setup', paragraphs: ['npm init, instalacja express', 'Struktura projektu'] }] } },
        { page_number: 2, title: 'Routing', content: { type: 'article', lead: 'Definiowanie ścieżek i parametry.', sections: [{ heading: 'Przykłady', paragraphs: ['GET /users', 'POST /users'] }] } },
        { page_number: 3, title: 'Middleware', content: { type: 'article', lead: 'Obsługa błędów i middleware logujące.', sections: [{ heading: 'Error handling', paragraphs: ['Obsługa błędów za pomocą middleware z czterema argumentami.'] }] } },
      ],
    },

    {
      materialName: 'Autoryzacja JWT (wideo)',
      pages: [
        { 
          page_number: 1, 
          title: 'Wstęp do JWT', 
          content: { 
            type: 'article', 
            video: 'https://www.youtube.com/embed/7Q17ubqLfaM',
            description: 'Co to jest JWT, budowa tokenu i przykłady użycia.', 
            sections: [{ heading: 'Budowa tokenu', paragraphs: ['Header.Payload.Signature'] }] 
          } 
        },
        { page_number: 2, title: 'Implementacja', content: { type: 'article', lead: 'Generowanie i weryfikacja tokenów w Node.js.', sections: [{ heading: 'Przykład', paragraphs: ['Użycie jsonwebtoken do sign/verify.'] }] } },
      ],
    },

    {
      materialName: 'Quiz: REST vs GraphQL',
      pages: [ { page_number: 1, title: 'Pytania', content: { type: 'quiz-intro', description: 'Krótki quiz na temat różnic między REST a GraphQL', sampleQuestion: { question: 'Które stwierdzenie opisuje GraphQL?', answers: ['Klient precyzuje strukturę odpowiedzi','To typ bazy danych','To framework CSS'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Przykładowy projekt API',
      pages: [ { page_number: 1, title: 'Zawartość pakietu', content: { type: 'article', lead: 'Opis plików i jak uruchomić projekt z przykładowego archiwum.', sections: [{ heading: 'Instrukcje', paragraphs: ['Rozpakuj, npm install, npm start'] }] } } ],
    },

    // Course 3 materials
    {
      materialName: 'SQL: JOINy w praktyce',
      pages: [
        { page_number: 1, title: 'INNER JOIN', content: { type: 'article', lead: 'Przykłady oraz kiedy stosować INNER JOIN.', sections: [{ heading: 'Przykład', paragraphs: ['SELECT * FROM a INNER JOIN b ON a.id = b.a_id;'] }] } },
        { page_number: 2, title: 'LEFT i RIGHT JOIN', content: { type: 'article', lead: 'Różnice między LEFT i RIGHT oraz przykłady.', sections: [{ heading: 'Left Join', paragraphs: ['Zwraca wszystkie wiersze z lewej tabeli.'] }] } },
      ],
    },

    {
      materialName: 'Indeksy i wydajność',
      pages: [ { page_number: 1, title: 'Rola indeksów', content: { type: 'article', lead: 'Jak indeksy przyspieszają zapytania i kiedy je stosować.', sections: [{ heading: 'Przykłady', paragraphs: ['CREATE INDEX idx_name ON table(column);'] }] } } ],
    },

    {
      materialName: 'Quiz: Normalizacja baz danych',
      pages: [ { page_number: 1, title: 'Pytania kontrolne', content: { type: 'quiz-intro', description: 'Sprawdź wiedzę o normalizacji baz.', sampleQuestion: { question: 'Co opisuje 3NF?', answers: ['Trzecią postać normalną','Rodzaj indeksu','Typ kolumny'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Zestaw zapytań przykładowych',
      pages: [ { page_number: 1, title: 'Przykładowe zapytania', content: { type: 'article', lead: 'Zbiór przydatnych zapytań SELECT, JOIN i agregacji.', sections: [{ heading: 'Agregacje', paragraphs: ['GROUP BY, HAVING, COUNT, SUM'] }] } } ],
    },

    // Course 4 materials
    {
      materialName: 'Dockerfile: krok po kroku',
      pages: [ { page_number: 1, title: 'Struktura Dockerfile', content: { type: 'article', lead: 'Instrukcje FROM, RUN, COPY, CMD i najlepsze praktyki.', sections: [{ heading: 'Multi-stage builds', paragraphs: ['Używaj ich, aby zmniejszyć końcowy obraz.'] }] } }, { page_number: 2, title: 'Przykłady', content: { type: 'article', lead: 'Przykładowe Dockerfile dla aplikacji Node.js.', sections: [{ heading: 'Przykład', paragraphs: ['FROM node:18-alpine ...'] }] } } ],
    },

    {
      materialName: 'Budowanie wieloetapowe',
      pages: [ { page_number: 1, title: 'Dlaczego multi-stage', content: { type: 'article', lead: 'Korzyści z budowania wieloetapowego i przykłady zastosowań.', sections: [{ heading: 'Korzyści', paragraphs: ['Mniejsze obrazy', 'Mniej zależności w runtime'] }] } } ],
    },

    {
      materialName: 'Docker Compose w praktyce (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Plan wideo', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/HG6yIjZp_S0',
          description: 'Przegląd pliku docker-compose.yml i przykłady usług.', 
          sections: [{ heading: 'Usługi', paragraphs: ['Definicja serwisów i sieci.'] }]
        } 
      } ],
    },

    // Course 5 materials (Advanced React Patterns)
    {
      materialName: 'Kompozycja komponentów',
      pages: [
        { page_number: 1, title: 'Wprowadzenie', content: { type: 'article', lead: 'Kompozycja jako sposób na budowanie elastycznych komponentów.', sections: [{ heading: 'Zalety', paragraphs: ['Łatwiejsze testowanie', 'Lepsza separacja odpowiedzialności'] }] } },
        { page_number: 2, title: 'Przykłady użycia', content: { type: 'article', lead: 'Przykłady patternów composition i props.children.', sections: [{ heading: 'Pattern', paragraphs: ['Wrapper components', 'Render props'] }] } },
      ],
    },

    {
      materialName: 'Custom Hooks w praktyce (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Idea custom hooków', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/6ThXulyS5rs',
          description: 'Kiedy tworzyć custom hooki i przykłady refaktoryzacji logiki.', 
          sections: [{ heading: 'Przykład', paragraphs: ['useFetch, useAuth'] }] 
        } 
      } ],
    },

    {
      materialName: 'Render Props i Compound Components',
      pages: [ { page_number: 1, title: 'Porównanie wzorców', content: { type: 'article', lead: 'Różnice i przykłady implementacji render props oraz compound components.', sections: [{ heading: 'Render Props', paragraphs: ['Umożliwia przekazanie funkcji renderującej.'] }, { heading: 'Compound', paragraphs: ['Komponenty współpracujące przez kontekst.'] }] } } ],
    },

    // Course 6 materials (TypeScript)
    {
      materialName: 'Wprowadzenie do TypeScript',
      pages: [ { page_number: 1, title: 'Podstawy typów', content: { type: 'article', lead: 'Typy proste, tablice, obiekty i interfejsy.', sections: [{ heading: 'Przykłady', paragraphs: ['string, number, boolean, any'] }] } } ],
    },

    {
      materialName: 'Generics i zaawansowane typy (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Generics: wprowadzenie', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/nViEqpgigAg',
          description: 'Praktyczne zastosowania generics i ich korzyści.', 
          sections: [{ heading: 'Przykłady', paragraphs: ['Funkcje generyczne, klasy generyczne'] }] 
        } 
      } ],
    },

    
    // Course 7 materials
    {
      materialName: 'UI Patterns for Components',
      pages: [
        { page_number: 1, title: 'Atomic Design Overview', content: { type: 'article', lead: 'Wprowadzenie do atomów, molekuł i organizmów.', sections: [{ heading: 'Poziomy', paragraphs: ['Atom to najmniejszy element interfejsu.', 'Molekuła łączy atomy w funkcjonalne fragmenty.'] }] } },
        { page_number: 2, title: 'Przykłady patternów', content: { type: 'article', lead: 'Przykładowe wzorce i kiedy ich użyć.', sections: [{ heading: 'Cards i Lists', paragraphs: ['Kiedy stosować karty zamiast list.'] }] } },
      ],
    },

    {
      materialName: 'Design Tokens',
      pages: [
        { page_number: 1, title: 'Czym są design tokens', content: { type: 'article', lead: 'Abstrakcja wartości projektowych używana w wielu platformach.', sections: [{ heading: 'Korzyści', paragraphs: ['Ujednolicenie styli', 'Łatwe themingowanie'] }] } },
        { page_number: 2, title: 'Wdrażanie tokenów', content: { type: 'article', lead: 'Jak zorganizować tokeny w projekcie i synchronizować je z kodem.', sections: [{ heading: 'Strategie', paragraphs: ['JSON, CSS variables, platform-specific'] }] } },
      ],
    },

    {
      materialName: 'A/B Testing podstawy (wideo)',
      pages: [
        {
          page_number: 1,
          title: 'Plan wideo',
          content: {
            type: 'article',
            video: 'https://www.youtube.com/embed/8H6Qo2e_C9M',
            description: 'Wprowadzenie do eksperymentów A/B i metryk sukcesu.',
            sections: [{ heading: 'KPI', paragraphs: ['Jak wybrać metryki', 'Analiza statystyczna'] }]
          }
        },
      ],
    },

    {
      materialName: 'Quiz: UX heuristics',
      pages: [ { page_number: 1, title: 'Pytania', content: { type: 'quiz-intro', description: 'Krótki quiz o heurystykach Nielsena.', sampleQuestion: { question: 'Co opisuje heurystyka widoczności statusu systemu?', answers: ['Informowanie użytkownika o stanie','Ukrywanie błędów','Zmiana stylów'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'UX Research checklist',
      pages: [ { page_number: 1, title: 'Checklist', content: { type: 'article', lead: 'Lista zadań przed i po przeprowadzeniu badania.', sections: [{ heading: 'Przed badaniem', paragraphs: ['Zdefiniuj cele', 'Przygotuj skrypt wywiadu'] }] } } ],
    },

    // Course 8 materials
    {
      materialName: 'Modelowanie danych: ERD',
      pages: [
        { page_number: 1, title: 'Wprowadzenie do ERD', content: { type: 'article', lead: 'Elementy diagramu ER i relacje między encjami.', sections: [{ heading: 'Encje i relacje', paragraphs: ['Encja reprezentuje obiekt domenowy', 'Relacje definiują powiązania między encjami'] }] } },
        { page_number: 2, title: 'Praktyczne wskazówki', content: { type: 'article', lead: 'Jak uprościć model i uniknąć nadmiernej normalizacji.', sections: [{ heading: 'Tipy', paragraphs: ['Zastanów się nad zapytaniami, nie tylko strukturą danych.'] }] } },
      ],
    },

    {
      materialName: 'Normalizacja przykład',
      pages: [ { page_number: 1, title: 'Normalizacja od 1NF do 3NF', content: { type: 'article', lead: 'Krok po kroku: kiedy i jak normalizować schemat.', sections: [{ heading: 'Przykład', paragraphs: ['Przekształć powtarzające się dane do osobnych tabel.'] }] } }, { page_number: 2, title: 'Praktyczne kompromisy', content: { type: 'article', lead: 'Kiedy denormalizacja ma sens dla wydajności.', sections: [{ heading: 'Kiedy denormalizować', paragraphs: ['Gdy zapytania są kosztowne i czas reakcji jest krytyczny.'] }] } } ],
    },

    {
      materialName: 'Query tuning (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Plan wideo', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/H8O2nn_Y7aM',
          description: 'Jak analizować plany zapytań i optymalizować indeksy.', 
          sections: [{ heading: 'EXPLAIN', paragraphs: ['Jak czytać plan zapytania'] }]
        } 
      } ],
    },

    {
      materialName: 'Quiz: Modelowanie ER',
      pages: [ { page_number: 1, title: 'Pytania kontrolne', content: { type: 'quiz-intro', description: 'Sprawdź wiedzę o modelowaniu ER.', sampleQuestion: { question: 'Co reprezentuje encja?', answers: ['Obiekt domenowy','Indeks','Widok'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Przykładowe diagramy ER',
      pages: [ { page_number: 1, title: 'Zbiór diagramów', content: { type: 'article', lead: 'Kilka przykładów ERD dla typowych aplikacji.', sections: [{ heading: 'Przykłady', paragraphs: ['E-commerce', 'Blog i komentarze'] }] } } ],
    },

    // Course 9 materials
    {
      materialName: 'Zasady dostępności (A11Y)',
      pages: [ { page_number: 1, title: 'Wprowadzenie', content: { type: 'article', lead: 'Podstawy dostępności internetowej i ARIA.', sections: [{ heading: 'Role ARIA', paragraphs: ['role=button, role=dialog i inne.'] }] } }, { page_number: 2, title: 'Checklist A11Y', content: { type: 'article', lead: 'Lista kontroli dostępności dla komponentów.', sections: [{ heading: 'Lista', paragraphs: ['Kontrast', 'Fokus keyboard'] }] } } ],
    },

    {
      materialName: 'Kontrast i kolor',
      pages: [ { page_number: 1, title: 'Kontrast: narzędzia i praktyka', content: { type: 'article', lead: 'Jak mierzyć kontrast i dobierać palety dostępne dla użytkowników.', sections: [{ heading: 'WCAG', paragraphs: ['Minimalne współczynniki kontrastu', 'Narzędzia do testowania'] }] } } ],
    },

    {
      materialName: 'Tworzenie prototypów',
      pages: [ { page_number: 1, title: 'Prototypy niskiej i wysokiej wierności', content: { type: 'article', lead: 'Kiedy używać szybkich szkiców, a kiedy klikalnych prototypów.', sections: [{ heading: 'Workflow', paragraphs: ['Szkic → wireframe → prototype'] }] } }, { page_number: 2, title: 'Narzędzia prototypowania', content: { type: 'article', lead: 'Przykłady narzędzi i ich zastosowania.', sections: [{ heading: 'Figma vs Sketch', paragraphs: ['Zalety współpracy w Figma'] }] } } ],
    },

    {
      materialName: 'Quiz: A11Y podstawy',
      pages: [ { page_number: 1, title: 'Quiz', content: { type: 'quiz-intro', description: 'Krótki test podstaw dostępności.', sampleQuestion: { question: 'Co to fokus klawiatury?', answers: ['Element aktywny przy nawigacji z klawiatury','Sposób testowania','Typ layoutu'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Zasoby: pattern library',
      pages: [ { page_number: 1, title: 'Zasoby', content: { type: 'article', lead: 'Lista przydatnych bibliotek i zasobów do tworzenia pattern library.', sections: [{ heading: 'Repo', paragraphs: ['Przykładowe repozytoria i komponenty'] }] } } ],
    },

    // Course 10 materials
    {
      materialName: 'Podstawowe ataki sieciowe',
      pages: [
        { page_number: 1, title: 'XSS i CSRF', content: { type: 'article', lead: 'Opis najczęstszych ataków i proste środki zaradcze.', sections: [{ heading: 'XSS', paragraphs: ['Walidacja i escaping danych wejściowych'] }, { heading: 'CSRF', paragraphs: ['Tokeny CSRF i nagłówki SameSite'] }] } },
        { page_number: 2, title: 'Injection i SQLi', content: { type: 'article', lead: 'Jak unikać injection przez parametryzowane zapytania.', sections: [{ heading: 'Przykłady', paragraphs: ['Używaj prepared statements'] }] } },
        { page_number: 3, title: 'Bezpieczne praktyki', content: { type: 'article', lead: 'Zbiór praktyk bezpieczeństwa dla aplikacji webowych.', sections: [{ heading: 'Checklist', paragraphs: ['Używaj HTTPS, waliduj wejścia'] }] } },
      ],
    },

    {
      materialName: 'Bezpieczne przechowywanie haseł',
      pages: [ { page_number: 1, title: 'Hashing i salting', content: { type: 'article', lead: 'Dlaczego hashowanie i salt są ważne oraz dobry algorytm.', sections: [{ heading: 'bcrypt', paragraphs: ['Parametry i koszt obliczeniowy'] }] } }, { page_number: 2, title: 'Migracja haseł', content: { type: 'article', lead: 'Jak migrować starsze hashe do lepszych algorytmów.', sections: [{ heading: 'Strategie', paragraphs: ['Rehash przy logowaniu użytkownika'] }] } } ],
    },

    {
      materialName: 'HTTPS i certyfikaty (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Plan wideo', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/j9qm0z7Xon0',
          description: 'Jak działają certyfikaty TLS i jak wystawiać je automatycznie.', 
          sections: [{ heading: "Let's Encrypt", paragraphs: ['Automatyczne odnowienia certyfikatów'] }]
        } 
      } ],
    },

    {
      materialName: 'Quiz: Podstawy bezpieczeństwa',
      pages: [ { page_number: 1, title: 'Quiz', content: { type: 'quiz-intro', description: 'Sprawdź podstawy bezpieczeństwa webowego.', sampleQuestion: { question: 'Co pomaga zapobiegać XSS?', answers: ['Escapowanie i CSP','Użycie HTTP/2','Większa pamięć RAM'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Lista kontrolna bezpieczeństwa',
      pages: [ { page_number: 1, title: 'Checklist bezpieczeństwa', content: { type: 'article', lead: 'Lista kontrolna kroków do zabezpieczenia aplikacji.', sections: [{ heading: 'Podstawy', paragraphs: ['HTTPS, walidacja, monitoring'] }] } } ],
    },

    // Course 11 materials
    {
      materialName: 'Optymalizacja ładowania',
      pages: [ { page_number: 1, title: 'Lazy loading i code-splitting', content: { type: 'article', lead: 'Techniki asynchronicznego ładowania zasobów.', sections: [{ heading: 'Strategie', paragraphs: ['Dynamic imports', 'Prefetching'] }] } }, { page_number: 2, title: 'Kompresja i cache', content: { type: 'article', lead: 'Korzystanie z gzip/brotli i odpowiednich nagłówków cache.', sections: [{ heading: 'Headers', paragraphs: ['Cache-Control, ETag'] }] } } ],
    },

    {
      materialName: 'Analiza bundle',
      pages: [ { page_number: 1, title: 'Narzędzia do analizy', content: { type: 'article', lead: 'Jak korzystać z narzędzi do analizy paczek i redukować rozmiar.', sections: [{ heading: 'Webpack Bundle Analyzer', paragraphs: ['Jak interpretować wyniki'] }] } }, { page_number: 2, title: 'Rozdzielanie kodu', content: { type: 'article', lead: 'Kiedy rozdzielać kod i jak to zrobić praktycznie.', sections: [{ heading: 'Split points', paragraphs: ['Entry points, dynamic imports'] }] } } ],
    },

    {
      materialName: 'Krytyczne renderowanie (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Plan wideo', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/PkTAlL0NfI8',
          description: 'Co to jest critical rendering path i jak go optymalizować.', 
          sections: [{ heading: 'Steps', paragraphs: ['CSSOM, DOM, render tree'] }]
        } 
      } ],
    },

    {
      materialName: 'Quiz: Performance basics',
      pages: [ { page_number: 1, title: 'Quiz', content: { type: 'quiz-intro', description: 'Sprawdź podstawy wydajności frontendu.', sampleQuestion: { question: 'Co to lazy loading?', answers: ['Ładowanie zasobu gdy jest potrzebny','Automatyczne odświeżanie','Test integracyjny'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Przykładowe narzędzia do profilowania',
      pages: [ { page_number: 1, title: 'Lista narzędzi', content: { type: 'article', lead: 'Narzędzia: Lighthouse, DevTools performance, WebPageTest.', sections: [{ heading: 'Porównanie', paragraphs: ['Kiedy użyć którego narzędzia'] }] } } ],
    },

    // Course 12 materials
    {
      materialName: 'Pisanie testów jednostkowych',
      pages: [ { page_number: 1, title: 'Struktura testu', content: { type: 'article', lead: 'Arrange-Act-Assert i dobre praktyki pisania testów.', sections: [{ heading: 'Pattern', paragraphs: ['Utrzymuj testy małe i deterministyczne'] }] } }, { page_number: 2, title: 'Mocki i setup', content: { type: 'article', lead: 'Jak używać mocków i fixtures w testach jednostkowych.', sections: [{ heading: 'Mocks', paragraphs: ['Unikaj zbyt wielu stubów'] }] } } ],
    },

    {
      materialName: 'Mockowanie i asercje',
      pages: [ { page_number: 1, title: 'Mocki w praktyce', content: { type: 'article', lead: 'Różnice między mockami, stubami i spy-ami.', sections: [{ heading: 'Examples', paragraphs: ['Jest.fn(), sinon.stub()'] }] } }, { page_number: 2, title: 'Asercje zaawansowane', content: { type: 'article', lead: 'Korzystanie z custom matchers i sprawdzanie efektów ubocznych.', sections: [{ heading: 'Matchers', paragraphs: ['toHaveBeenCalledWith', 'toMatchObject'] }] } } ],
    },

    {
      materialName: 'Testy integracyjne',
      pages: [ { page_number: 1, title: 'Co testować integracyjnie', content: { type: 'article', lead: 'Różnica między unit a integration tests i kiedy ich używać.', sections: [{ heading: 'Scope', paragraphs: ['Testy integracyjne łączą kilka modułów'] }] } }, { page_number: 2, title: 'Przykładowy setup', content: { type: 'article', lead: 'Jak skonfigurować bazę testową i izolować środowisko.', sections: [{ heading: 'Tools', paragraphs: ['Testcontainers, sqlite in-memory'] }] } } ],
    },

    {
      materialName: 'Quiz: Testowanie w JS',
      pages: [ { page_number: 1, title: 'Quiz', content: { type: 'quiz-intro', description: 'Krótki quiz o podstawach testowania.', sampleQuestion: { question: 'Co sprawdza test jednostkowy?', answers: ['Pojedynczą jednostkę kodu','Integrację systemu','UI w przeglądarce'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Przykłady konfiguracji Jest',
      pages: [ { page_number: 1, title: 'Konfiguracja', content: { type: 'article', lead: 'Przykładowe pliki konfiguracyjne i wyjaśnienie opcji.', sections: [{ heading: 'Options', paragraphs: ['testEnvironment, transform, setupFiles'] }] } } ],
    },

    // Course 13 materials
    {
      materialName: 'CI/CD: przykładowy workflow',
      pages: [ { page_number: 1, title: 'Przykładowy workflow', content: { type: 'article', lead: 'Przykładowe kroki: build, test, deploy.', sections: [{ heading: 'Stages', paragraphs: ['Build → Test → Deploy'] }] } } ],
    },

    {
      materialName: 'Testy i deployment',
      pages: [ { page_number: 1, title: 'Integracja testów w pipeline', content: { type: 'article', lead: 'Jak uruchamiać testy w CI i interpretować wyniki.', sections: [{ heading: 'Flaky tests', paragraphs: ['Jak radzić sobie z niestabilnymi testami'] }] } }, { page_number: 2, title: 'Strategie deploymentu', content: { type: 'article', lead: 'Canary, blue-green i rolling updates.', sections: [{ heading: 'Porównanie', paragraphs: ['Kiedy użyć której strategii'] }] } } ],
    },

    {
      materialName: 'Wersjonowanie i semver (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Plan wideo', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/6_W7uS6ad9o',
          description: 'Zasady SemVer i praktyczne zastosowania.', 
          sections: [{ heading: 'Major/Minor/Patch', paragraphs: ['Co zmieniać przy wersjach major, minor, patch'] }]
        } 
      } ],
    },

    {
      materialName: 'Quiz: CI/CD concepts',
      pages: [ { page_number: 1, title: 'Pytania', content: { type: 'quiz-intro', description: 'Quiz o podstawach CI/CD.', sampleQuestion: { question: 'Co oznacza CI?', answers: ['Continuous Integration','Code Inspection','Cloud Infrastructure'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Przykładowe skrypty deploy',
      pages: [ { page_number: 1, title: 'Skrypty deploy', content: { type: 'article', lead: 'Przykładowe skrypty do deployu na serwer i do chmury.', sections: [{ heading: 'Skrypty', paragraphs: ['bash, ansible, terraform basics'] }] } } ],
    },

    // Course 14 materials
    {
      materialName: 'Kubernetes: zasoby podstawowe',
      pages: [ { page_number: 1, title: 'Podstawowe zasoby', content: { type: 'article', lead: 'Podstawy: Pod, Service, Deployment, ConfigMap.', sections: [{ heading: 'Opis', paragraphs: ['Definicja zasobów i ich rola'] }] } }, { page_number: 2, title: 'Przykłady manifestów', content: { type: 'article', lead: 'Przykładowe manifesty dla prostych aplikacji.', sections: [{ heading: 'Manifest', paragraphs: ['Przykładowy Deployment i Service'] }] } } ],
    },

    {
      materialName: 'Deployments i skalowanie',
      pages: [ { page_number: 1, title: 'Skalowanie w K8s', content: { type: 'article', lead: 'HPA, VPA i strategie skalowania.', sections: [{ heading: 'HPA', paragraphs: ['Autoscaling na podstawie CPU/metrics'] }] } }, { page_number: 2, title: 'Strategie aktualizacji', content: { type: 'article', lead: 'Rolling updates i rollbacki.', sections: [{ heading: 'Update', paragraphs: ['Jak uniknąć downtime'] }] } } ],
    },

    {
      materialName: 'Kubectl cheat sheet (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Plan wideo', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/p9I2p4GAnO0',
          description: 'Najczęściej używane polecenia kubectl i triki.', 
          sections: [{ heading: 'Commands', paragraphs: ['kubectl get, apply, logs'] }]
        } 
      } ],
    },

    {
      materialName: 'Quiz: Kubernetes basics',
      pages: [ { page_number: 1, title: 'Quiz', content: { type: 'quiz-intro', description: 'Quiz o podstawach Kubernetes.', sampleQuestion: { question: 'Co to Pod?', answers: ['Najmniejsza jednostka w K8s','Typ bazy danych','Sposób logowania'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Przykładowe manifesty',
      pages: [ { page_number: 1, title: 'Manifests archive', content: { type: 'article', lead: 'Opis zawartości przykładowych manifestów i ich struktury.', sections: [{ heading: 'Files', paragraphs: ['deployment.yaml, service.yaml'] }] } } ],
    },

    // Course 15 materials
    {
      materialName: 'GraphQL: podstawy schematu',
      pages: [ { page_number: 1, title: 'Typy w GraphQL', content: { type: 'article', lead: 'Typy scalar, object, input i query/mutation.', sections: [{ heading: 'Examples', paragraphs: ['type User { id: ID!, name: String }'] }] } }, { page_number: 2, title: 'Projektowanie API', content: { type: 'article', lead: 'Jak projektować schema aby była rozszerzalna.', sections: [{ heading: 'Design', paragraphs: ['Rozdziel query i mutation oraz unikać dużych payloadów'] }] } } ],
    },

    {
      materialName: 'Resolvers i DataLoader',
      pages: [ { page_number: 1, title: 'Resolvers overview', content: { type: 'article', lead: 'Jak działają resolvery i jak unikać N+1 problem.', sections: [{ heading: 'DataLoader', paragraphs: ['Batching i caching zapytań do DB'] }] } }, { page_number: 2, title: 'Przykładowa implementacja', content: { type: 'article', lead: 'Kod przykładowy z DataLoader i resolverami.', sections: [{ heading: 'Code', paragraphs: ['Przykład użycia DataLoader w resolverze'] }] } } ],
    },

    {
      materialName: 'Security w GraphQL (wideo)',
      pages: [ { 
        page_number: 1, 
        title: 'Plan wideo', 
        content: { 
          type: 'article', 
          video: 'https://www.youtube.com/embed/zVNrqhL7y3E',
          description: 'Problemy bezpieczeństwa w API GraphQL i jak je rozwiązywać.', 
          sections: [{ heading: 'Threats', paragraphs: ['Query depth, complexity, auth'] }]
        } 
      } ],
    },

    {
      materialName: 'Quiz: GraphQL concepts',
      pages: [ { page_number: 1, title: 'Quiz', content: { type: 'quiz-intro', description: 'Sprawdź podstawy GraphQL.', sampleQuestion: { question: 'Co to resolver?', answers: ['Funkcja zwracająca dane dla pola','Typ bazy danych','Sposób testowania'], correctIndex: 0 } } } ],
    },

    {
      materialName: 'Przykładowy serwer GraphQL',
      pages: [ { page_number: 1, title: 'Zawartość pakietu', content: { type: 'article', lead: 'Opis plików w przykładzie serwera i jak uruchomić.', sections: [{ heading: 'Instrukcje', paragraphs: ['npm install, npm start'] }] } } ],
    },

    // Course 16 materials
    {
      materialName: 'Zaawansowane typy',
      pages: [ { page_number: 1, title: 'Conditional Types', content: { type: 'article', lead: 'Wprowadzenie do conditional i mapped types.', sections: [{ heading: 'Examples', paragraphs: ['Przykłady użycia conditional types'] }] } }, { page_number: 2, title: 'Mapped Types', content: { type: 'article', lead: 'Jak transformować typy za pomocą mapped types.', sections: [{ heading: 'Use cases', paragraphs: ['Generowanie typów pomocniczych'] }] } } ],
    },

    {
      materialName: 'Type inference i narzędzia',
      pages: [ { page_number: 1, title: 'Inference basics', content: { type: 'article', lead: 'Jak TS wnioskuje typy i jak mu w tym pomagać.', sections: [{ heading: 'Inference', paragraphs: ['Wnioskowanie typów z wartości'] }] } } ],
    },

    // Course 17 materials (Accessibility Fundamentals)
    {
      materialName: 'Wprowadzenie do dostępności',
      pages: [
        { page_number: 1, title: 'Czym jest dostępność cyfrowa', content: { type: 'article', lead: 'Dostępność cyfrowa oznacza projektowanie produktów, które mogą być używane przez wszystkich.', sections: [{ heading: 'ARIA i role', paragraphs: ['Atrybuty ARIA pozwalają przekazać technologiom asystującym dodatkowy kontekst o elementach interfejsu.', 'Role takie jak button, navigation czy main pomagają czytnikom ekranu nawigować po stronie.'] }, { heading: 'Dlaczego to ważne', paragraphs: ['Dostępność poprawia doświadczenie wszystkich użytkowników, nie tylko tych z niepełnosprawnościami.'] }] } },
        { page_number: 2, title: 'Standardy WCAG', content: { type: 'article', lead: 'WCAG (Web Content Accessibility Guidelines) to główne standardy dostępności.', sections: [{ heading: 'Poziomy zgodności', paragraphs: ['Poziom A to minimum, AA jest wymagane w wielu regulacjach prawnych, AAA to najwyższy standard.'] }] } },
      ],
    },
    {
      materialName: 'Semantyczny HTML',
      pages: [ { page_number: 1, title: 'Znaczenie semantyki', content: { type: 'article', lead: 'Semantyczny HTML przekazuje znaczenie treści, nie tylko jej wygląd.', sections: [{ heading: 'Elementy semantyczne', paragraphs: ['Tagi takie jak <header>, <nav>, <main>, <article>, <footer> opisują strukturę dokumentu.', 'Dzięki nim czytniki ekranu mogą łatwiej poruszać się po stronie.'] }, { heading: 'Formularze', paragraphs: ['Label powiązany z polem formularza jest niezbędny dla dostępności.'] }] } } ],
    },
    {
      materialName: 'Testy automatyczne a11y (wideo)',
      pages: [ { page_number: 1, title: 'Narzędzia do testowania dostępności', content: { type: 'article', lead: 'Automatyczne testy dostępności mogą wykryć ok. 30% problemów.', sections: [{ heading: 'Axe i Lighthouse', paragraphs: ['Axe to popularna biblioteka do automatycznego testowania dostępności.', 'Lighthouse w Chrome DevTools oferuje audit dostępności jednym kliknięciem.'] }] } } ],
    },
    {
      materialName: 'Quiz: Accessibility basics',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz weryfikujący podstawowe pojęcia z zakresu dostępności.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co oznacza skrót ARIA?', '2. Który poziom WCAG jest wymagany przez prawo UE?', '3. Wymień 3 elementy semantyczne HTML5.'] }] } } ],
    },
    {
      materialName: 'Checklist a11y',
      pages: [ { page_number: 1, title: 'Lista kontrolna dostępności', content: { type: 'article', lead: 'Podstawowa lista kontrolna przed wdrożeniem funkcjonalności.', sections: [{ heading: 'Do sprawdzenia', paragraphs: ['Czy wszystkie obrazy mają atrybut alt?', 'Czy kontrast kolorów spełnia minimum 4.5:1?', 'Czy interaktywne elementy są dostępne z klawiatury?'] }] } } ],
    },

    // Course 18 materials (Design Systems)
    {
      materialName: 'Wprowadzenie do design systems',
      pages: [
        { page_number: 1, title: 'Czym jest design system', content: { type: 'article', lead: 'Design system to zbiór standardów, komponentów i dokumentacji ułatwiający spójne projektowanie.', sections: [{ heading: 'Składniki design systemu', paragraphs: ['Design system składa się z biblioteki komponentów, tokenów projektowych i dokumentacji użycia.', 'Dobry design system redukuje duplikację pracy i zapewnia spójność wizualną.'] }] } },
        { page_number: 2, title: 'Wdrożenie w organizacji', content: { type: 'article', lead: 'Skuteczne wdrożenie design systemu wymaga zaangażowania całego zespołu.', sections: [{ heading: 'Proces adopcji', paragraphs: ['Zacznij od audytu istniejących komponentów i zidentyfikowania powtarzających się wzorców.'] }] } },
      ],
    },
    {
      materialName: 'Tokeny i theming',
      pages: [ { page_number: 1, title: 'Design tokens w praktyce', content: { type: 'article', lead: 'Tokeny projektowe to abstrakcje dla wartości takich jak kolory, spacing czy typografia.', sections: [{ heading: 'Przykłady tokenów', paragraphs: ['color-primary, spacing-sm, font-size-lg to przykłady tokenów.', 'Przechowywanie ich w jednym miejscu umożliwia zmianę całego wyglądu aplikacji przez edycję jednego pliku.'] }] } } ],
    },
    {
      materialName: 'Biblioteka komponentów (wideo)',
      pages: [ { page_number: 1, title: 'Budowanie biblioteki komponentów', content: { type: 'article', lead: 'Biblioteka komponentów to implementacja design systemu w kodzie.', sections: [{ heading: 'Storybook', paragraphs: ['Storybook to popularny framework do budowania i dokumentowania komponentów w izolacji.', 'Każda "historia" pokazuje komponent w określonym stanie.'] }] } } ],
    },
    {
      materialName: 'Quiz: Design system concepts',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz weryfikujący rozumienie design systemów.', sections: [{ heading: 'Pytania', paragraphs: ['1. Czym różni się design token od zmiennej CSS?', '2. Co to Storybook?', '3. Jakie są zalety komponentów atomic design?'] }] } } ],
    },
    {
      materialName: 'Pattern library download',
      pages: [ { page_number: 1, title: 'Biblioteka wzorców', content: { type: 'article', lead: 'Gotowe wzorce komponentów do pobrania i adaptacji.', sections: [{ heading: 'Zawartość', paragraphs: ['Plik zawiera komponenty Button, Input, Card, Modal, Navigation w wersji React + TypeScript.', 'Każdy komponent ma dokumentację i przykłady użycia.'] }] } } ],
    },

    // Course 19 materials (Refactoring Legacy Code)
    {
      materialName: 'Podejścia do refaktoryzacji',
      pages: [
        { page_number: 1, title: 'Strategie refaktoryzacji', content: { type: 'article', lead: 'Refaktoryzacja to zmiana struktury kodu bez zmiany jego zachowania.', sections: [{ heading: 'Kiedy refaktoryzować', paragraphs: ['Refaktoryzuj przy dodawaniu nowej funkcji, przy naprawianiu buga lub podczas code review.', 'Unikaj refaktoryzacji tylko dla samej refaktoryzacji — zawsze musi być cel.'] }, { heading: 'Techniki', paragraphs: ['Extract Method, Rename Variable, Replace Magic Number — to fundamentalne techniki Martina Fowlera.'] }] } },
        { page_number: 2, title: 'Dług technologiczny', content: { type: 'article', lead: 'Dług technologiczny to koszt przyszłych zmian wynikający z dzisiejszych kompromisów.', sections: [{ heading: 'Rodzaje długu', paragraphs: ['Celowy (świadomy kompromis) vs niecelowy (wynik nieuwagi lub braku wiedzy).'] }] } },
      ],
    },
    {
      materialName: 'Test-driven refactor',
      pages: [ { page_number: 1, title: 'TDD jako siatka bezpieczeństwa', content: { type: 'article', lead: 'Testy napisane przed refaktoryzacją gwarantują, że zachowanie systemu nie zmieni się.', sections: [{ heading: 'Cykl', paragraphs: ['Napisz test, który dokumentuje obecne zachowanie.', 'Uruchom testy (wszystkie powinny przejść).', 'Refaktoryzuj kod.', 'Uruchom testy ponownie.'] }] } } ],
    },
    {
      materialName: 'Case study (wideo)',
      pages: [ { page_number: 1, title: 'Przykład refaktoryzacji w praktyce', content: { type: 'article', lead: 'Analiza rzeczywistego przypadku refaktoryzacji modułu autoryzacji.', sections: [{ heading: 'Przed i po', paragraphs: ['Oryginalny kod miał 500 linii w jednym pliku, po refaktoryzacji podzielono go na 5 modułów.', 'Pokrycie testami wzrosło z 12% do 87%.'] }] } } ],
    },
    {
      materialName: 'Quiz: Refactoring',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o technikach refaktoryzacji.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to "code smell"?', '2. Czym jest Extract Method?', '3. Dlaczego testy są ważne przed refaktoryzacją?'] }] } } ],
    },
    {
      materialName: 'Przykłady refactor pull requests',
      pages: [ { page_number: 1, title: 'Analiza przykładowych PR', content: { type: 'article', lead: 'Przykładowe pull requesty pokazujące dobrze przeprowadzoną refaktoryzację.', sections: [{ heading: 'Co oceniać', paragraphs: ['Czy PR jest atomowy (jedna zmiana)?', 'Czy opis wyjaśnia motywację?', 'Czy testy zostały zaktualizowane?'] }] } } ],
    },

    // Course 20 materials (Introduction to DevOps)
    {
      materialName: 'Wprowadzenie do DevOps',
      pages: [
        { page_number: 1, title: 'Kultura DevOps', content: { type: 'article', lead: 'DevOps łączy pracę zespołów deweloperskich i operacyjnych w jeden spójny przepływ.', sections: [{ heading: 'Filar CALMS', paragraphs: ['Culture, Automation, Lean, Measurement, Sharing — to filary kultury DevOps.', 'Najważniejszy jest element kulturowy: wspólna odpowiedzialność za produkt.'] }] } },
        { page_number: 2, title: 'Narzędzia DevOps', content: { type: 'article', lead: 'Przegląd popularnych narzędzi używanych w praktykach DevOps.', sections: [{ heading: 'Kategorie narzędzi', paragraphs: ['SCM: Git. CI: GitHub Actions, Jenkins. CD: ArgoCD, Spinnaker. Monitoring: Prometheus, Grafana.'] }] } },
      ],
    },
    {
      materialName: 'Monitoring i alerty',
      pages: [ { page_number: 1, title: 'Dobre praktyki monitorowania', content: { type: 'article', lead: 'Monitoring pozwala wykryć problemy zanim zgłoszą je użytkownicy.', sections: [{ heading: 'SLO i alerty', paragraphs: ['Definiuj Service Level Objectives (SLO) zanim skonfigurujesz alerty.', 'Alert powinien być akcjowalny — jeśli nie wiesz co zrobić po otrzymaniu alertu, to nie powinien istnieć.'] }] } } ],
    },
    {
      materialName: 'CI/CD overview (wideo)',
      pages: [ { page_number: 1, title: 'Ciągła integracja i dostawa', content: { type: 'article', lead: 'CI/CD automatyzuje budowanie, testowanie i wdrażanie aplikacji.', sections: [{ heading: 'Pipeline', paragraphs: ['Typowy pipeline: build → test → lint → security scan → deploy to staging → deploy to prod.'] }] } } ],
    },
    {
      materialName: 'Quiz: DevOps basics',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o podstawach DevOps.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co oznacza CI/CD?', '2. Co to SLO?', '3. Wymień 3 narzędzia DevOps.'] }] } } ],
    },
    {
      materialName: 'DevOps checklist',
      pages: [ { page_number: 1, title: 'Lista kontrolna DevOps', content: { type: 'article', lead: 'Checklista dla nowych projektów wdrażających praktyki DevOps.', sections: [{ heading: 'Minima', paragraphs: ['Czy projekt ma pipeline CI?', 'Czy wszystkie środowiska są zdefiniowane jako kod (IaC)?', 'Czy logi są zbierane centralnie?'] }] } } ],
    },

    // Course 21 materials (Data Structures in JS)
    {
      materialName: 'Tablice i listy',
      pages: [
        { page_number: 1, title: 'Tablice w JavaScript', content: { type: 'article', lead: 'Tablica to fundamentalna struktura danych — uporządkowana kolekcja elementów.', sections: [{ heading: 'Operacje', paragraphs: ['push/pop: O(1), shift/unshift: O(n), dostęp przez indeks: O(1), wyszukiwanie: O(n).', 'W JS tablice są dynamiczne i mogą zawierać elementy różnych typów.'] }] } },
        { page_number: 2, title: 'Listy powiązane', content: { type: 'article', lead: 'Lista powiązana to struktura gdzie każdy węzeł wskazuje na następny.', sections: [{ heading: 'Zastosowania', paragraphs: ['Listy powiązane są dobre gdy często wstawiamy/usuwamy elementy na początku lub w środku.'] }] } },
      ],
    },
    {
      materialName: 'Stosy i kolejki',
      pages: [ { page_number: 1, title: 'Stack i Queue', content: { type: 'article', lead: 'Stos (LIFO) i kolejka (FIFO) to podstawowe abstrakcje organizacji danych.', sections: [{ heading: 'Implementacje', paragraphs: ['Stos można zaimplementować tablicą używając push/pop.', 'Kolejkę można zaimplementować tablicą używając push/shift, lecz shift jest O(n). Lepiej użyć struktury deque.'] }] } } ],
    },
    {
      materialName: 'Algorytmy sortowania (wideo)',
      pages: [ { page_number: 1, title: 'Podstawowe algorytmy sortowania', content: { type: 'article', lead: 'Sortowanie to fundamentalny problem algorytmiczny.', sections: [{ heading: 'Złożoności', paragraphs: ['Bubble sort: O(n²) — prosty ale wolny.', 'Merge sort: O(n log n) — stabilny, dobry ogólnie.', 'Quick sort: O(n log n) średnio — najczęściej używany w praktyce.'] }] } } ],
    },
    {
      materialName: 'Quiz: Data structures',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o strukturach danych.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to LIFO?', '2. Jaka jest złożoność dostępu do elementu tablicy?', '3. Kiedy użyć listy powiązanej zamiast tablicy?'] }] } } ],
    },
    {
      materialName: 'Zestaw implementacji',
      pages: [ { page_number: 1, title: 'Implementacje struktur danych', content: { type: 'article', lead: 'Gotowe implementacje podstawowych struktur danych w JavaScript.', sections: [{ heading: 'Zawartość', paragraphs: ['Stack, Queue, LinkedList, BinaryTree — każda z metodami i testami jednostkowymi.'] }] } } ],
    },

    // Course 22 materials
    {
      materialName: 'Wprowadzenie do uwierzytelniania',
      pages: [ { page_number: 1, title: 'Sesje vs tokeny', content: { type: 'article', lead: 'Dwa główne podejścia do uwierzytelniania w aplikacjach webowych.', sections: [{ heading: 'Sesje', paragraphs: ['Sesje przechowują stan po stronie serwera. ID sesji wysyłane jest w cookie.'] }, { heading: 'Tokeny JWT', paragraphs: ['Token JWT zawiera claims i jest podpisany. Nie wymaga stanu po stronie serwera.'] }] } } ],
    },
    {
      materialName: 'OAuth2 i OpenID Connect',
      pages: [ { page_number: 1, title: 'OAuth2 w praktyce', content: { type: 'article', lead: 'OAuth2 to protokół autoryzacji, OIDC dodaje do niego warstwę uwierzytelniania.', sections: [{ heading: 'Grant types', paragraphs: ['Authorization Code Flow — dla aplikacji webowych.', 'Client Credentials — dla komunikacji serwer-serwer.'] }] } } ],
    },
    {
      materialName: 'Bezpieczne session cookies (wideo)',
      pages: [ { page_number: 1, title: 'Bezpieczeństwo cookies', content: { type: 'article', lead: 'Prawidłowa konfiguracja cookies jest kluczowa dla bezpieczeństwa.', sections: [{ heading: 'Atrybuty', paragraphs: ['HttpOnly: blokuje dostęp z JavaScript.', 'Secure: cookie tylko przez HTTPS.', 'SameSite: chroni przed CSRF.'] }] } } ],
    },
    {
      materialName: 'Quiz: Authentication basics',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o uwierzytelnianiu.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to JWT?', '2. Czym różni się uwierzytelnianie od autoryzacji?', '3. Co robi atrybut HttpOnly w cookie?'] }] } } ],
    },
    {
      materialName: 'Przykładowa konfiguracja OAuth',
      pages: [ { page_number: 1, title: 'Konfiguracja OAuth2', content: { type: 'article', lead: 'Przykładowa konfiguracja OAuth2 z użyciem popularnych dostawców.', sections: [{ heading: 'Parametry', paragraphs: ['client_id, client_secret, redirect_uri, scope — podstawowe parametry każdej konfiguracji OAuth.'] }] } } ],
    },

    // Course 23 materials
    {
      materialName: 'Wprowadzenie do monitoringu',
      pages: [
        { page_number: 1, title: 'Trzy filary obserwowalności', content: { type: 'article', lead: 'Obserwowalność systemu opiera się na metrykach, logach i śledzeniu (tracing).', sections: [{ heading: 'Metryki', paragraphs: ['Liczby mierzące stan systemu w czasie, np. liczba żądań/s, użycie CPU.'] }, { heading: 'Logi', paragraphs: ['Zdarzenia tekstowe z timestampem. Strukturyzowane logi (JSON) są łatwiejsze do analizy.'] }] } },
        { page_number: 2, title: 'Distributed tracing', content: { type: 'article', lead: 'Tracing śledzi żądanie przez wiele usług mikrousługowej architektury.', sections: [{ heading: 'OpenTelemetry', paragraphs: ['OpenTelemetry to otwarty standard dla instrumentacji aplikacji.'] }] } },
      ],
    },
    {
      materialName: 'Prometheus i Grafana',
      pages: [ { page_number: 1, title: 'Stack Prometheus + Grafana', content: { type: 'article', lead: 'Prometheus zbiera metryki, Grafana je wizualizuje.', sections: [{ heading: 'PromQL', paragraphs: ['PromQL to język zapytań Prometheusa. Przykład: rate(http_requests_total[5m]) — oblicza ruch na sekundę.'] }] } } ],
    },
    {
      materialName: 'Distributed tracing (wideo)',
      pages: [ { page_number: 1, title: 'Śledzenie żądań', content: { type: 'article', lead: 'Jak śledzić żądanie przez wiele serwisów.', sections: [{ heading: 'Jaeger / Zipkin', paragraphs: ['Jaeger i Zipkin to popularne narzędzia do distributed tracingu.', 'Każde żądanie dostaje unikalny trace ID propagowany przez wszystkie serwisy.'] }] } } ],
    },
    {
      materialName: 'Quiz: Monitoring concepts',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o monitorowaniu aplikacji.', sections: [{ heading: 'Pytania', paragraphs: ['1. Czym różni się log od metryki?', '2. Co to trace ID?', '3. Jakie są 3 filary obserwowalności?'] }] } } ],
    },
    {
      materialName: 'Eksportery i konfiguracje',
      pages: [ { page_number: 1, title: 'Konfiguracja eksporterów', content: { type: 'article', lead: 'Eksportery Prometheusa zbierają metryki z różnych systemów.', sections: [{ heading: 'Popularne eksportery', paragraphs: ['node_exporter: metryki systemu operacyjnego.', 'postgres_exporter: metryki PostgreSQL.'] }] } } ],
    },

    // Course 24 materials
    {
      materialName: 'Serverless: wprowadzenie',
      pages: [
        { page_number: 1, title: 'Architektura serverless', content: { type: 'article', lead: 'Serverless nie znaczy bez serwerów — oznacza, że zarządzanie infrastrukturą jest ukryte.', sections: [{ heading: 'FaaS', paragraphs: ['Function as a Service (FaaS) to główny model serverless.', 'Funkcja jest uruchamiana w odpowiedzi na zdarzenie i płacisz tylko za czas wykonania.'] }, { heading: 'Kiedy warto', paragraphs: ['Serverless sprawdza się przy nieregularnym obciążeniu i zadaniach asynchronicznych.'] }] } },
        { page_number: 2, title: 'Dostawcy serverless', content: { type: 'article', lead: 'Przegląd głównych platform serverless.', sections: [{ heading: 'Porównanie', paragraphs: ['AWS Lambda, Google Cloud Functions, Azure Functions — różnią się limitem czasu, pamięcią i wspieranymi środowiskami uruchomieniowymi.'] }] } },
      ],
    },
    {
      materialName: 'Funkcje i cold starts',
      pages: [ { page_number: 1, title: 'Problem cold start', content: { type: 'article', lead: 'Cold start to opóźnienie przy pierwszym wywołaniu funkcji po dłuższym czasie bezczynności.', sections: [{ heading: 'Minimalizacja', paragraphs: ['Zmniejsz rozmiar paczki (mniej zależności = szybszy start).', 'Użyj provisioned concurrency w AWS Lambda.', 'Unikaj zimnych startów przez periodyczne "ping" funkcji.'] }] } } ],
    },
    {
      materialName: 'Architectures for serverless (wideo)',
      pages: [ { page_number: 1, title: 'Wzorce architektoniczne', content: { type: 'article', lead: 'Typowe wzorce architektoniczne dla aplikacji serverless.', sections: [{ heading: 'Event-driven', paragraphs: ['Funkcje reagują na zdarzenia: HTTP request, kolejka SQS, zmiana w S3.', 'Choreografia zamiast orkiestracji — serwisy komunikują się przez eventy.'] }] } } ],
    },
    {
      materialName: 'Quiz: Serverless basics',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o architekturze serverless.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to cold start?', '2. Za co płacisz w modelu FaaS?', '3. Jakie są wady serverless?'] }] } } ],
    },
    {
      materialName: 'Przykładowe funkcje',
      pages: [ { page_number: 1, title: 'Przykłady Lambda', content: { type: 'article', lead: 'Przykładowe funkcje AWS Lambda w Node.js.', sections: [{ heading: 'Zawartość', paragraphs: ['Autoryzacja JWT, przetwarzanie obrazów, wysyłanie emaili — gotowe funkcje do adaptacji.'] }] } } ],
    },

    // Course 25 materials
    {
      materialName: 'Wprowadzenie do NestJS',
      pages: [
        { page_number: 1, title: 'Architektura NestJS', content: { type: 'article', lead: 'NestJS to framework dla Node.js inspirowany Angularem, używający dekoratorów i TypeScript.', sections: [{ heading: 'Moduły', paragraphs: ['Moduł to jednostka organizacyjna — grupuje kontrolery, serwisy i providery.', 'AppModule to korzeń drzewa modułów.'] }, { heading: 'Dependency Injection', paragraphs: ['NestJS używa wbudowanego kontenera DI do wstrzykiwania zależności.'] }] } },
        { page_number: 2, title: 'Kontrolery i serwisy', content: { type: 'article', lead: 'Kontrolery obsługują żądania HTTP, serwisy zawierają logikę biznesową.', sections: [{ heading: 'Dekoratory', paragraphs: ['@Controller(), @Get(), @Post() — dekoratory definiujące routing.', '@Injectable() — dekorator oznaczający klasę jako provider.'] }] } },
      ],
    },
    {
      materialName: 'Komunikacja między usługami',
      pages: [ { page_number: 1, title: 'Wzorce komunikacji mikroserwisów', content: { type: 'article', lead: 'Mikroserwisy mogą komunikować się synchronicznie lub asynchronicznie.', sections: [{ heading: 'REST vs gRPC', paragraphs: ['REST jest łatwy w debugowaniu, gRPC jest wydajniejszy dla wewnętrznej komunikacji.'] }, { heading: 'Message broker', paragraphs: ['RabbitMQ, Kafka — pośredniczą w asynchronicznej komunikacji, zwiększają odporność systemu.'] }] } } ],
    },
    {
      materialName: 'CQRS i Event Sourcing (wideo)',
      pages: [ { page_number: 1, title: 'CQRS i Event Sourcing', content: { type: 'article', lead: 'CQRS rozdziela operacje odczytu i zapisu, Event Sourcing przechowuje historię jako zdarzenia.', sections: [{ heading: 'CQRS', paragraphs: ['Command Handler przetwarza operacje zmiany stanu, Query Handler obsługuje odczyty.'] }, { heading: 'Event Sourcing', paragraphs: ['Stan systemu to wynik odtworzenia sekwencji zdarzeń.'] }] } } ],
    },
    {
      materialName: 'Quiz: Microservices patterns',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o wzorcach mikroserwisów.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to saga pattern?', '2. Czym różni się CQRS od MVC?', '3. Jakie są wady mikroserwisów?'] }] } } ],
    },
    {
      materialName: 'Sample microservice repo',
      pages: [ { page_number: 1, title: 'Przykładowe repozytorium', content: { type: 'article', lead: 'Repozytorium przykładowej aplikacji mikroserwisowej w NestJS.', sections: [{ heading: 'Struktura', paragraphs: ['auth-service, user-service, notification-service — każdy serwis jest niezależnym modułem NestJS.'] }] } } ],
    },

    // Course 26 materials
    {
      materialName: 'Zaawansowane typy w Postgres',
      pages: [
        { page_number: 1, title: 'JSONB i tablice', content: { type: 'article', lead: 'PostgreSQL oferuje bogate typy danych wykraczające poza standardowy SQL.', sections: [{ heading: 'JSONB', paragraphs: ['JSONB przechowuje dane JSON w formie binarnej, co umożliwia indeksowanie i wydajne zapytania.', 'Operator ->> wyodrębnia wartość jako text, -> jako JSON.'] }] } },
        { page_number: 2, title: 'Typy geometryczne i inne', content: { type: 'article', lead: 'Postgres ma wbudowane typy dla danych geometrycznych, sieciowych i wielu innych.', sections: [{ heading: 'Przydatne typy', paragraphs: ['UUID, INET, CIDR, TSRANGE (zakresy czasowe) — rozszerzają możliwości modelowania danych.'] }] } },
      ],
    },
    {
      materialName: 'Funkcje i procedury',
      pages: [ { page_number: 1, title: 'PL/pgSQL', content: { type: 'article', lead: 'PL/pgSQL to proceduralny język programowania wbudowany w PostgreSQL.', sections: [{ heading: 'Przykład funkcji', paragraphs: ['CREATE FUNCTION get_user_count() RETURNS integer AS $$ SELECT COUNT(*) FROM users; $$ LANGUAGE SQL;', 'Funkcje mogą przyjmować parametry i zwracać typy złożone.'] }] } } ],
    },
    {
      materialName: 'Replikacja i HA (wideo)',
      pages: [ { page_number: 1, title: 'Wysokodostępność PostgreSQL', content: { type: 'article', lead: 'Replikacja pozwala na wysoką dostępność i skalowanie odczytów.', sections: [{ heading: 'Streaming replication', paragraphs: ['Primary wysyła WAL do standby w czasie rzeczywistym.', 'Patroni to popularny narzędzie do zarządzania klastrem HA Postgres.'] }] } } ],
    },
    {
      materialName: 'Quiz: Postgres internals',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o zaawansowanych funkcjach PostgreSQL.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to MVCC?', '2. Czym różni się JSONB od JSON?', '3. Co to WAL?'] }] } } ],
    },
    {
      materialName: 'Zestaw skryptów DBA',
      pages: [ { page_number: 1, title: 'Skrypty DBA', content: { type: 'article', lead: 'Zestaw przydatnych skryptów SQL dla administratorów baz danych.', sections: [{ heading: 'Zawartość', paragraphs: ['Monitoring wolnych zapytań, analiza użycia indeksów, sprawdzanie blokowań, zarządzanie prawami dostępu.'] }] } } ],
    },

    // Course 27 materials
    {
      materialName: 'Wprowadzenie do Redis',
      pages: [
        { page_number: 1, title: 'Redis jako cache', content: { type: 'article', lead: 'Redis to baza danych klucz-wartość działająca w pamięci, idealna do cachowania.', sections: [{ heading: 'Struktury danych', paragraphs: ['Redis oferuje string, list, set, sorted set, hash, stream i inne struktury.', 'Każda struktura ma swoje komendy: GET/SET dla stringów, LPUSH/RPOP dla list, SADD/SMEMBERS dla setów.'] }] } },
        { page_number: 2, title: 'Wzorce cachowania', content: { type: 'article', lead: 'Popularne wzorce użycia Redis do cachowania.', sections: [{ heading: 'Cache-aside', paragraphs: ['Aplikacja sprawdza cache, jeśli miss — pobiera z bazy i zapisuje do cache.', 'Cache-through: wszystkie zapisy idą przez cache.'] }] } },
      ],
    },
    {
      materialName: 'Schematy wygaśnięć i TTL',
      pages: [ { page_number: 1, title: 'Zarządzanie czasem życia kluczy', content: { type: 'article', lead: 'TTL (Time To Live) określa jak długo klucz istnieje w Redis.', sections: [{ heading: 'Komendy', paragraphs: ['EXPIRE key seconds — ustawia TTL na istniejącym kluczu.', 'EXPIREAT key timestamp — ustawia wygaśnięcie na konkretną datę.', 'TTL key — sprawdza pozostały czas życia klucza.'] }] } } ],
    },
    {
      materialName: 'Redis jako broker wiadomości (wideo)',
      pages: [ { page_number: 1, title: 'Redis Pub/Sub i Streams', content: { type: 'article', lead: 'Redis może służyć jako lekki broker wiadomości.', sections: [{ heading: 'Pub/Sub', paragraphs: ['PUBLISH channel message — wysyła wiadomość.', 'SUBSCRIBE channel — subskrybuje kanał.', 'Redis Streams (XADD, XREAD) oferują trwałość wiadomości.'] }] } } ],
    },
    {
      materialName: 'Quiz: Redis basics',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o Redis.', sections: [{ heading: 'Pytania', paragraphs: ['1. Jak ustawić TTL na kluczu?', '2. Jakie struktury danych oferuje Redis?', '3. Co to cache-aside?'] }] } } ],
    },
    {
      materialName: 'Skrypty i konfiguracje Redis',
      pages: [ { page_number: 1, title: 'Konfiguracja Redis', content: { type: 'article', lead: 'Najważniejsze opcje konfiguracyjne Redis dla środowiska produkcyjnego.', sections: [{ heading: 'Kluczowe ustawienia', paragraphs: ['maxmemory i maxmemory-policy: kontrolują użycie pamięci.', 'appendonly: włącza trwałość AOF.', 'requirepass: hasło dostępu.'] }] } } ],
    },

    // Course 28 materials
    {
      materialName: 'Docker Compose: podstawy',
      pages: [
        { page_number: 1, title: 'Plik docker-compose.yml', content: { type: 'article', lead: 'Docker Compose pozwala definiować i uruchamiać wielokontenerowe aplikacje.', sections: [{ heading: 'Struktura pliku', paragraphs: ['services: lista serwisów (każdy = kontener).', 'networks: sieci łączące serwisy.', 'volumes: trwałe wolumeny danych.'] }, { heading: 'Komendy', paragraphs: ['docker compose up -d: uruchamia w tle.', 'docker compose down: zatrzymuje i usuwa kontenery.', 'docker compose logs: wyświetla logi.'] }] } },
        { page_number: 2, title: 'Zmienne środowiskowe', content: { type: 'article', lead: 'Zarządzanie konfiguracją w docker-compose.', sections: [{ heading: 'env_file i environment', paragraphs: ['env_file: .env — ładuje zmienne z pliku .env.', 'Nie commituj pliku .env z sekretami do repozytorium.'] }] } },
      ],
    },
    {
      materialName: 'Zależności usług',
      pages: [ { page_number: 1, title: 'Kolejność uruchamiania', content: { type: 'article', lead: 'Kontrolowanie kolejności startu serwisów w docker-compose.', sections: [{ heading: 'depends_on', paragraphs: ['depends_on: [db] — uruchamia db przed aplikacją.', 'Ale depends_on nie czeka aż db będzie GOTOWY — używaj healthcheck w połączeniu z condition: service_healthy.'] }] } } ],
    },
    {
      materialName: 'Przykłady docker-compose (wideo)',
      pages: [ { page_number: 1, title: 'Praktyczne przykłady', content: { type: 'article', lead: 'Przykładowe konfiguracje docker-compose dla popularnych stosów.', sections: [{ heading: 'Przykłady', paragraphs: ['Node.js + PostgreSQL + Redis.', 'NestJS + MongoDB + Nginx jako reverse proxy.', 'Każdy przykład z komentarzami i healthcheckami.'] }] } } ],
    },
    {
      materialName: 'Quiz: Compose basics',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o Docker Compose.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co robi docker compose up?', '2. Jak zdefiniować zależność między serwisami?', '3. Jak przekazać zmienne środowiskowe?'] }] } } ],
    },
    {
      materialName: 'Repo z przykładami',
      pages: [ { page_number: 1, title: 'Przykładowe pliki Compose', content: { type: 'article', lead: 'Gotowe pliki docker-compose dla różnych scenariuszy.', sections: [{ heading: 'Zawartość', paragraphs: ['Repozytorium zawiera 10 przykładowych konfiguracji z dokumentacją i skryptami pomocniczymi.'] }] } } ],
    },

    // Course 29 materials
    {
      materialName: 'Metody badawcze UX',
      pages: [
        { page_number: 1, title: 'Qualitative vs Quantitative', content: { type: 'article', lead: 'Badania UX dzielą się na jakościowe (dlaczego) i ilościowe (ile/jak często).', sections: [{ heading: 'Metody jakościowe', paragraphs: ['Wywiady pogłębione: pozwalają zrozumieć motywacje i potrzeby użytkowników.', 'Testy użyteczności: obserwacja jak użytkownicy wykonują zadania.', 'Card sorting: badanie mentalnego modelu kategoryzacji treści.'] }, { heading: 'Metody ilościowe', paragraphs: ['Ankiety, analityka, A/B testing, testy przesiewowe.'] }] } },
        { page_number: 2, title: 'Planowanie badań', content: { type: 'article', lead: 'Jak zaplanować efektywne badanie UX.', sections: [{ heading: 'Kroki', paragraphs: ['1. Zdefiniuj pytania badawcze.', '2. Wybierz metodę.', '3. Zrekrutuj uczestników (5-8 dla testów użyteczności).', '4. Przeprowadź sesje.', '5. Przeanalizuj i zsyntezuj wyniki.'] }] } },
      ],
    },
    {
      materialName: 'Analiza wyników',
      pages: [ { page_number: 1, title: 'Synteza wyników badań', content: { type: 'article', lead: 'Jak przekształcić surowe dane z badań w insighty.', sections: [{ heading: 'Affinity mapping', paragraphs: ['Affinity mapping to technika grupowania obserwacji w kategorie tematyczne.', 'Post-ity notes lub narzędzia jak Miro pomagają w organizacji danych.'] }, { heading: 'Persony', paragraphs: ['Persona to archetyp użytkownika oparty na danych z badań, nie na założeniach.'] }] } } ],
    },
    {
      materialName: 'Moderowane testy użyteczności (wideo)',
      pages: [ { page_number: 1, title: 'Prowadzenie testów użyteczności', content: { type: 'article', lead: 'Jak prowadzić efektywne moderowane testy użyteczności.', sections: [{ heading: 'Think-aloud', paragraphs: ['Poproś uczestnika by myślał na głos podczas wykonywania zadań.', 'Nie pomagaj — obserwuj trudności, nawet gdy jest to niekomfortowe.'] }] } } ],
    },
    {
      materialName: 'Quiz: UX research',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o badaniach UX.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to persona?', '2. Ile uczestników potrzeba do testu użyteczności?', '3. Czym jest affinity mapping?'] }] } } ],
    },
    {
      materialName: 'Szablony wywiadów',
      pages: [ { page_number: 1, title: 'Szablony do wywiadów UX', content: { type: 'article', lead: 'Gotowe szablony pytań do wywiadów UX dla różnych scenariuszy.', sections: [{ heading: 'Zawartość', paragraphs: ['Szablon wywiadu o nawykach użytkownika, szablon wywiadu o bólu (pain points), szablon do onboarding research.'] }] } } ],
    },

    // Course 30 materials
    {
      materialName: 'Wprowadzenie do ML',
      pages: [
        { page_number: 1, title: 'Podstawy uczenia maszynowego', content: { type: 'article', lead: 'Uczenie maszynowe pozwala komputerom uczyć się z danych bez jawnego programowania.', sections: [{ heading: 'Rodzaje ML', paragraphs: ['Supervised learning: dane treningowe mają etykiety (np. klasyfikacja emaili jako spam/nie-spam).', 'Unsupervised learning: szukamy wzorców w danych bez etykiet (np. clustering).', 'Reinforcement learning: agent uczy się przez nagrody i kary.'] }] } },
        { page_number: 2, title: 'Modele i ewaluacja', content: { type: 'article', lead: 'Jak oceniać jakość modelu ML.', sections: [{ heading: 'Metryki', paragraphs: ['Accuracy, Precision, Recall, F1-score — różne miary jakości klasyfikatora.', 'Confusion matrix pomaga zrozumieć błędy modelu.'] }] } },
      ],
    },
    {
      materialName: 'Ekstrakcja cech',
      pages: [ { page_number: 1, title: 'Feature Engineering', content: { type: 'article', lead: 'Jakość cech (features) ma większy wpływ na wyniki niż wybór algorytmu.', sections: [{ heading: 'Techniki', paragraphs: ['Normalizacja: skalowanie do zakresu [0,1].', 'Standaryzacja: średnia=0, odch. std.=1.', 'One-hot encoding dla zmiennych kategorycznych.', 'Binning: grupowanie wartości ciągłych.'] }] } } ],
    },
    {
      materialName: 'Trening modelu (wideo)',
      pages: [ { page_number: 1, title: 'Proces trenowania modelu', content: { type: 'article', lead: 'Jak trenować i walidować model ML.', sections: [{ heading: 'Train/Validation/Test split', paragraphs: ['Dane dzielimy na: treningowe (70%), walidacyjne (15%), testowe (15%).', 'Cross-validation zmniejsza wariancję oceny modelu.'] }] } } ],
    },
    {
      materialName: 'Quiz: ML basics',
      pages: [ { page_number: 1, title: 'Sprawdź swoją wiedzę', content: { type: 'article', lead: 'Quiz o podstawach uczenia maszynowego.', sections: [{ heading: 'Pytania', paragraphs: ['1. Co to supervised learning?', '2. Czym jest overfitting?', '3. Co mierzy accuracy?'] }] } } ],
    },
    {
      materialName: 'Zestaw danych przykładowych',
      pages: [ { page_number: 1, title: 'Datasety do ćwiczeń', content: { type: 'article', lead: 'Przykładowe zestawy danych do ćwiczenia algorytmów ML.', sections: [{ heading: 'Zawartość', paragraphs: ['Iris dataset (klasyfikacja), Boston Housing (regresja), MNIST (rozpoznawanie cyfr) — klasyczne zestawy danych do nauki ML.'] }] } } ],
    },

    // Missing materials — Course 1
    {
      materialName: 'Cheatsheet: Hooki podstawowe',
      pages: [
        { page_number: 1, title: 'Przegląd hooków', content: { type: 'article', lead: 'Szybka ściągawka z najważniejszych hooków React: useState, useEffect, useRef, useMemo, useCallback.', sections: [{ heading: 'useState', paragraphs: ['Przechowuje lokalny stan komponentu.', 'Zwraca parę [wartość, setter].'] }, { heading: 'useEffect', paragraphs: ['Uruchamia efekt uboczny po renderze.', 'Tablica zależności kontroluje kiedy efekt się odpala.'] }, { heading: 'useRef', paragraphs: ['Przechowuje mutowalną wartość bez powodowania ponownego renderowania.'] }, { heading: 'useMemo / useCallback', paragraphs: ['useMemo memoizuje wynik obliczenia, useCallback memoizuje funkcję.', 'Przydatne przy optymalizacji drogich operacji lub stabilnych referencji.'] }], note: 'Hooki można wywoływać tylko na najwyższym poziomie komponentu — nigdy wewnątrz pętli ani instrukcji warunkowych.' } },
      ],
    },

    // Missing materials — Course 2
    {
      materialName: 'Routing i middleware',
      pages: [
        { page_number: 1, title: 'Routing w Express', content: { type: 'article', lead: 'Jak definiować ścieżki HTTP i grupować je w routerach.', sections: [{ heading: 'Router', paragraphs: ['express.Router() pozwala modularyzować trasy.', 'Przykład: const router = express.Router(); router.get(\'/users\', handler);'] }] } },
        { page_number: 2, title: 'Middleware', content: { type: 'article', lead: 'Funkcje pośredniczące przetwarzające żądanie przed kontrolerem.', sections: [{ heading: 'Zasada działania', paragraphs: ['Middleware przyjmuje (req, res, next) i może modyfikować żądanie lub odpowiedź.', 'Wywołaj next() aby przekazać sterowanie dalej.'] }, { heading: 'Przykłady', paragraphs: ['Logowanie, parsowanie ciała, autoryzacja, obsługa błędów.'] }] } },
      ],
    },

    // Missing materials — Course 3
    {
      materialName: 'Tworzenie tabel i typy danych',
      pages: [
        { page_number: 1, title: 'CREATE TABLE', content: { type: 'article', lead: 'Jak definiować tabele z odpowiednimi typami kolumn i ograniczeniami.', sections: [{ heading: 'Składnia', paragraphs: ['CREATE TABLE users (id SERIAL PRIMARY KEY, email VARCHAR(255) UNIQUE NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW());'] }, { heading: 'Popularne typy', paragraphs: ['INTEGER / SERIAL (auto-increment)', 'VARCHAR(n) / TEXT', 'BOOLEAN', 'TIMESTAMPTZ / DATE', 'NUMERIC / DECIMAL'] }] } },
        { page_number: 2, title: 'Ograniczenia', content: { type: 'article', lead: 'PRIMARY KEY, UNIQUE, NOT NULL, FOREIGN KEY, CHECK.', sections: [{ heading: 'Klucze obce', paragraphs: ['FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE'] }] } },
      ],
    },

    // Missing materials — Course 4 (Docker & Containers mapped as courseid 4 in seed)
    {
      materialName: 'Praktyczne przykłady docker-compose',
      pages: [
        { page_number: 1, title: 'Przykłady docker-compose.yml', content: { type: 'article', lead: 'Gotowe wzorce pliku docker-compose dla typowych zestawów usług.', sections: [{ heading: 'Backend + DB', paragraphs: ['Serwis app: Node.js, serwis db: PostgreSQL, wspólna sieć, volumen dla danych.'] }, { heading: 'Reverse proxy', paragraphs: ['Nginx jako reverse proxy przed aplikacją: ports 80:80, depends_on app.'] }] } },
      ],
    },
    {
      materialName: 'Checklist: bezpieczeństwo kontenerów',
      pages: [
        { page_number: 1, title: 'Lista kontrolna', content: { type: 'article', lead: 'Podstawowe praktyki zwiększające bezpieczeństwo obrazów i kontenerów Docker.', sections: [{ heading: 'Obraz', paragraphs: ['Używaj oficjalnych, minimalnych obrazów bazowych (alpine).', 'Nie uruchamiaj procesów jako root — dodaj użytkownika w Dockerfile.', 'Skanuj obrazy pod kątem podatności (docker scout, trivy).'] }, { heading: 'Runtime', paragraphs: ['Ogranicz uprawnienia: --cap-drop ALL.', 'Ustaw readonly filesystem gdzie możliwe.', 'Nie przechowuj sekretów w zmiennych ENV — użyj Docker Secrets lub zewnętrznego vault.'] }] } },
      ],
    },

    // Missing materials — Course 5 (Advanced React Patterns)
    {
      materialName: 'Quiz: Advanced React Patterns',
      pages: [
        { page_number: 1, title: 'Sprawdź wiedzę', content: { type: 'quiz-intro', description: 'Quiz sprawdzający zaawansowane wzorce React.', sampleQuestion: { question: 'Kiedy warto użyć custom hooka zamiast render props?', answers: ['Gdy chcemy współdzielić logikę bez narzucania struktury UI', 'Zawsze zamiast komponentu funkcyjnego', 'Tylko przy klasowych komponentach'], correctIndex: 0 } } },
      ],
    },
    {
      materialName: 'Przykładowy pakiet komponentów',
      pages: [
        { page_number: 1, title: 'Opis pakietu', content: { type: 'article', lead: 'Przykładowy zestaw komponentów React demonstrujący omówione wzorce.', sections: [{ heading: 'Zawartość', paragraphs: ['Komponent Accordion (Compound Components)', 'Hook useForm (Custom Hook)', 'Komponent DataList z render props'] }, { heading: 'Uruchomienie', paragraphs: ['Rozpakuj archiwum, uruchom npm install && npm start.'] }] } },
      ],
    },

    // Missing materials — Course 6 (TypeScript for JS Developers)
    {
      materialName: 'Konfiguracja tsconfig',
      pages: [
        { page_number: 1, title: 'Opcje tsconfig.json', content: { type: 'article', lead: 'Najważniejsze opcje kompilacji TypeScript i ich wpływ na projekt.', sections: [{ heading: 'Kluczowe flagi', paragraphs: ['"strict": true — włącza wszystkie rygorystyczne sprawdzenia typów.', '"target" — określa wersję ECMAScript wyjściowego JS.', '"module" — format modułów: commonjs, esnext itp.', '"paths" — aliasy importów dla czytelniejszych ścieżek.'] }] } },
      ],
    },
    {
      materialName: 'Quiz: Typy i interfejsy',
      pages: [
        { page_number: 1, title: 'Sprawdź wiedzę', content: { type: 'quiz-intro', description: 'Quiz o typach i interfejsach w TypeScript.', sampleQuestion: { question: 'Do czego służy interface w TypeScript?', answers: ['Do opisania kształtu obiektu', 'Do tworzenia hooków', 'Do stylowania komponentów'], correctIndex: 0 } } },
      ],
    },
    {
      materialName: 'Przykładowy projekt TypeScript',
      pages: [
        { page_number: 1, title: 'Opis projektu', content: { type: 'article', lead: 'Przykładowy projekt TypeScript z konfiguracją, typami i przykładowym kodem.', sections: [{ heading: 'Zawartość', paragraphs: ['tsconfig.json z zalecanymi opcjami', 'Przykładowe interfejsy i typy generyczne', 'Funkcje z pełnymi sygnaturami typów'] }, { heading: 'Uruchomienie', paragraphs: ['npm install && npx ts-node src/index.ts'] }] } },
      ],
    },
];

  updatedMaterials.push({
    materialName: 'Zadanie z zalacznikiem',
    pages: [
      {
        page_number: 1,
        title: 'Zadanie do wykonania',
        content: {
          type: 'article',
          lead: 'Przygotuj rozwiazanie i dolacz plik jako zalacznik.',
          sections: [
            {
              heading: 'Instrukcja',
              paragraphs: [
                'Wykonaj zadanie opisane w kursie i przeslij wynik jako plik.',
                'Zalacznik jest wymagany do zaliczenia materialu.',
              ],
            },
          ],
          requiresAttachment: true,
        } as any,
      },
    ],
  });

  const reactBasicsCourseId = coursesCreated[0];

  for (const materialSeed of updatedMaterials) {
    const matchedMaterials = await prisma.coursematerials.findMany({
      where: { name: materialSeed.materialName },
    });

    if (!matchedMaterials || matchedMaterials.length === 0) continue;

    for (const material of matchedMaterials) {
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
  }

  for (const q of quizzes) {
    const mappedCourseId = coursesCreated[q.courseid - 1];
    let quizMaterial = await prisma.coursematerials.findFirst({
      where: { courseid: mappedCourseId, name: q.name },
    });
    if (!quizMaterial) {
      quizMaterial = await prisma.coursematerials.create({
        data: { courseid: mappedCourseId, name: q.name, type: 'quiz', content: { type: 'quiz' }, pages_count: 0 },
      });
    }

    let page = await prisma.materialpages.findFirst({ where: { materialid: quizMaterial.uniqueid } });
    if (!page) {
      page = await prisma.materialpages.create({
        data: { materialid: quizMaterial.uniqueid, page_number: 1, content: {} },
      });
    }

    const existingQuiz = await prisma.quiz.findUnique({ where: { parentMaterialId: page.uniqueid } });
    if (existingQuiz) continue;

    await prisma.quiz.create({
      data: {
        parentMaterialId: page.uniqueid,
        minimumPercentageRequired: 50,
        isPercentageMode: true,
        questions: {
          create: (q.content as any).questions.map((question: any) => ({
            text: question.q,
            awardedPoints: 1,
            isMultipleChoice: false,
            multipleChoiceAwardPartiallyCorrect: false,
            answers: {
              create: question.a.map((answerText: string, index: number) => ({
                text: answerText,
                isCorrect: index === question.correct,
              })),
            },
          })),
        },
      },
    });
  }

  // Create invites (explicit list — no loops)
  const courses = await prisma.courses.findMany();
  const invitesData: Array<any> = [
    { courseId: courses[0].id, code: `${courses[0].name}-valid`, friendlyName: `Ważny dla ${courses[0].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[0].author },
    { courseId: courses[1].id, code: `${courses[1].name}-valid`, friendlyName: `Ważny dla ${courses[1].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[1].author },
    { courseId: courses[2].id, code: `${courses[2].name}-valid`, friendlyName: `Ważny dla ${courses[2].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[2].author },
    { courseId: courses[3].id, code: `${courses[3].name}-valid`, friendlyName: `Ważny dla ${courses[3].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[3].author },
    { courseId: courses[4].id, code: `${courses[4].name}-valid`, friendlyName: `Ważny dla ${courses[4].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[4].author },
    { courseId: courses[5].id, code: `${courses[5].name}-valid`, friendlyName: `Ważny dla ${courses[5].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[5].author },
    { courseId: courses[6].id, code: `${courses[6].name}-valid`, friendlyName: `Ważny dla ${courses[6].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[6].author },
    { courseId: courses[7].id, code: `${courses[7].name}-valid`, friendlyName: `Ważny dla ${courses[7].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[7].author },
    { courseId: courses[8].id, code: `${courses[8].name}-valid`, friendlyName: `Ważny dla ${courses[8].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[8].author },
    { courseId: courses[9].id, code: `${courses[9].name}-valid`, friendlyName: `Ważny dla ${courses[9].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[9].author },
    { courseId: courses[10].id, code: `${courses[10].name}-valid`, friendlyName: `Ważny dla ${courses[10].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[10].author },
    { courseId: courses[11].id, code: `${courses[11].name}-valid`, friendlyName: `Ważny dla ${courses[11].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[11].author },
    { courseId: courses[12].id, code: `${courses[12].name}-valid`, friendlyName: `Ważny dla ${courses[12].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[12].author },
    { courseId: courses[13].id, code: `${courses[13].name}-valid`, friendlyName: `Ważny dla ${courses[13].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[13].author },
    { courseId: courses[14].id, code: `${courses[14].name}-valid`, friendlyName: `Ważny dla ${courses[14].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[14].author },
    { courseId: courses[15].id, code: `${courses[15].name}-valid`, friendlyName: `Ważny dla ${courses[15].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[15].author },
    { courseId: courses[16].id, code: `${courses[16].name}-valid`, friendlyName: `Ważny dla ${courses[16].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[16].author },
    { courseId: courses[17].id, code: `${courses[17].name}-valid`, friendlyName: `Ważny dla ${courses[17].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[17].author },
    { courseId: courses[18].id, code: `${courses[18].name}-valid`, friendlyName: `Ważny dla ${courses[18].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[18].author },
    { courseId: courses[19].id, code: `${courses[19].name}-valid`, friendlyName: `Ważny dla ${courses[19].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[19].author },
    { courseId: courses[20].id, code: `${courses[20].name}-valid`, friendlyName: `Ważny dla ${courses[20].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[20].author },
    { courseId: courses[21].id, code: `${courses[21].name}-valid`, friendlyName: `Ważny dla ${courses[21].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[21].author },
    { courseId: courses[22].id, code: `${courses[22].name}-valid`, friendlyName: `Ważny dla ${courses[22].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[22].author },
    { courseId: courses[23].id, code: `${courses[23].name}-valid`, friendlyName: `Ważny dla ${courses[23].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[23].author },
    { courseId: courses[24].id, code: `${courses[24].name}-valid`, friendlyName: `Ważny dla ${courses[24].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[24].author },
    { courseId: courses[25].id, code: `${courses[25].name}-valid`, friendlyName: `Ważny dla ${courses[25].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[25].author },
    { courseId: courses[26].id, code: `${courses[26].name}-valid`, friendlyName: `Ważny dla ${courses[26].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[26].author },
    { courseId: courses[27].id, code: `${courses[27].name}-valid`, friendlyName: `Ważny dla ${courses[27].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[27].author },
    { courseId: courses[28].id, code: `${courses[28].name}-valid`, friendlyName: `Ważny dla ${courses[28].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[28].author },
    { courseId: courses[29].id, code: `${courses[29].name}-valid`, friendlyName: `Ważny dla ${courses[29].name}`, createdAt: new Date().toISOString(), validFrom: new Date().toISOString(), validTo: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), maxUses: 999, createdById: courses[29].author },
  ];
  if (invitesData.length > 0) {
    try {
      await prisma.invites_hidden.createMany({ data: invitesData, skipDuplicates: true });
    } catch (e) {
      // ignore
    }
  }
    console.log('Seedowanie zakończone pomyślnie.');








  
  const allUsersCourses = await prisma.userscourses.findMany({ select: { uniqueid: true } });
  const allMaterials = await prisma.coursematerials.findMany({ select: { uniqueid: true } });
  if (allUsersCourses.length > 0 && allMaterials.length > 0) {
    const usersMaterialProgressData: Array<any> = [
      { userscoursesid: allUsersCourses[0].uniqueid, materialid: allMaterials[0].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[1].uniqueid, materialid: allMaterials[5].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[2].uniqueid, materialid: allMaterials[10].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[3].uniqueid, materialid: allMaterials[15].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[4].uniqueid, materialid: allMaterials[20].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[5].uniqueid, materialid: allMaterials[25].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[6].uniqueid, materialid: allMaterials[0].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[7].uniqueid, materialid: allMaterials[5].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[8].uniqueid, materialid: allMaterials[10].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[9].uniqueid, materialid: allMaterials[15].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[10].uniqueid, materialid: allMaterials[20].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[11].uniqueid, materialid: allMaterials[25].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[12].uniqueid, materialid: allMaterials[0].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[13].uniqueid, materialid: allMaterials[5].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[14].uniqueid, materialid: allMaterials[10].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[15].uniqueid, materialid: allMaterials[15].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[16].uniqueid, materialid: allMaterials[20].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[17].uniqueid, materialid: allMaterials[25].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[18].uniqueid, materialid: allMaterials[0].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[19].uniqueid, materialid: allMaterials[5].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[20].uniqueid, materialid: allMaterials[10].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[21].uniqueid, materialid: allMaterials[15].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[22].uniqueid, materialid: allMaterials[20].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[23].uniqueid, materialid: allMaterials[25].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[24].uniqueid, materialid: allMaterials[0].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[25].uniqueid, materialid: allMaterials[5].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[26].uniqueid, materialid: allMaterials[10].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[27].uniqueid, materialid: allMaterials[15].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[28].uniqueid, materialid: allMaterials[20].uniqueid, last_page: 0, completed: false, completed_at: null },
      { userscoursesid: allUsersCourses[29].uniqueid, materialid: allMaterials[25].uniqueid, last_page: 0, completed: false, completed_at: null },
    ];
    if (usersMaterialProgressData.length > 0) {
      try {
        await prisma.usersmaterialprogress.createMany({ data: usersMaterialProgressData, skipDuplicates: true });
      } catch (e) {
        // ignore
      }
    }
  }

  // 7. Course Ratings
  const ratingsData = [
    // Course 1: React Basics — wysoka ocena
    { userId: 4, courseId: 1, rating: 5 }, { userId: 5, courseId: 1, rating: 4 }, { userId: 6, courseId: 1, rating: 5 },
    { userId: 7, courseId: 1, rating: 4 }, { userId: 8, courseId: 1, rating: 5 },
    // Course 2: Node.js API Development
    { userId: 1, courseId: 2, rating: 4 }, { userId: 3, courseId: 2, rating: 3 }, { userId: 9, courseId: 2, rating: 5 },
    { userId: 10, courseId: 2, rating: 4 },
    // Course 3: PostgreSQL Fundamentals
    { userId: 1, courseId: 3, rating: 3 }, { userId: 2, courseId: 3, rating: 4 }, { userId: 4, courseId: 3, rating: 3 },
    // Course 5: Advanced React Patterns
    { userId: 2, courseId: 5, rating: 5 }, { userId: 6, courseId: 5, rating: 5 }, { userId: 7, courseId: 5, rating: 4 },
    { userId: 9, courseId: 5, rating: 5 },
    // Course 6: TypeScript for JS Developers
    { userId: 1, courseId: 6, rating: 5 }, { userId: 3, courseId: 6, rating: 4 }, { userId: 5, courseId: 6, rating: 5 },
    { userId: 8, courseId: 6, rating: 4 }, { userId: 10, courseId: 6, rating: 5 },
    // Course 7: Docker & Containers
    { userId: 2, courseId: 7, rating: 4 }, { userId: 3, courseId: 7, rating: 5 }, { userId: 5, courseId: 7, rating: 4 },
    { userId: 9, courseId: 7, rating: 3 },
    // Course 9: UI/UX Essentials
    { userId: 1, courseId: 9, rating: 3 }, { userId: 3, courseId: 9, rating: 4 }, { userId: 5, courseId: 9, rating: 2 },
    // Course 11: Frontend Performance Tuning
    { userId: 2, courseId: 11, rating: 4 }, { userId: 4, courseId: 11, rating: 5 }, { userId: 6, courseId: 11, rating: 4 },
    // Course 12: Testing with Jest
    { userId: 1, courseId: 12, rating: 5 }, { userId: 3, courseId: 12, rating: 5 }, { userId: 7, courseId: 12, rating: 4 },
    { userId: 8, courseId: 12, rating: 5 },
    // Course 13: CI/CD with GitHub Actions
    { userId: 2, courseId: 13, rating: 4 }, { userId: 4, courseId: 13, rating: 4 }, { userId: 5, courseId: 13, rating: 3 },
    // Course 16: Advanced TypeScript
    { userId: 1, courseId: 16, rating: 5 }, { userId: 3, courseId: 16, rating: 4 },
    // Course 21: Data Structures in JS
    { userId: 2, courseId: 21, rating: 4 }, { userId: 4, courseId: 21, rating: 3 }, { userId: 6, courseId: 21, rating: 4 },
    // Course 25: Microservices with NestJS
    { userId: 1, courseId: 25, rating: 5 }, { userId: 3, courseId: 25, rating: 5 }, { userId: 5, courseId: 25, rating: 4 },
    // Course 30: Intro to Machine Learning
    { userId: 2, courseId: 30, rating: 3 }, { userId: 4, courseId: 30, rating: 4 }, { userId: 6, courseId: 30, rating: 3 },
  ];

  for (const r of ratingsData) {
    const mappedUserId = usersCreated[(r.userId - 1) % usersCreated.length];
    const mappedCourseId = coursesCreated[(r.courseId - 1) % coursesCreated.length];
    await prisma.courseRating.upsert({
      where: { userId_courseId: { userId: mappedUserId, courseId: mappedCourseId } },
      update: { rating: r.rating },
      create: { userId: mappedUserId, courseId: mappedCourseId, rating: r.rating },
    });
  }

  // 8. Course Reviews
  const reviewsData: { userId: number; courseId: number; content: string }[] = [
    // Course 1: React Basics
    { userId: 4, courseId: 1, content: 'Świetny kurs! Bardzo jasne wyjaśnienia, polecam każdemu początkującemu.' },
    { userId: 5, courseId: 1, content: 'Dużo praktycznych przykładów, łatwo zrozumieć nawet trudniejsze zagadnienia.' },
    { userId: 6, courseId: 1, content: 'Materiał dobrze ustrukturyzowany, nauczyłem się naprawdę dużo.' },
    // Course 2: Node.js API Development
    { userId: 1, courseId: 2, content: 'Solidny kurs z Node.js. Tempo jest dobre, dobrze tłumaczy async/await.' },
    { userId: 3, courseId: 2, content: 'Mógłby być więcej materiału o obsłudze błędów, ale ogólnie polecam.' },
    { userId: 9, courseId: 2, content: 'Zbudowałem swoje pierwsze API po tym kursie. Bardzo praktyczne podejście.' },
    // Course 3: PostgreSQL Fundamentals
    { userId: 1, courseId: 3, content: 'Dobry wstęp do PostgreSQL, choć brakuje mi więcej przykładów z indeksami.' },
    { userId: 2, courseId: 3, content: 'Treść merytoryczna i przystępna. Sekcja o JOIN-ach szczególnie wartościowa.' },
    // Course 5: Advanced React Patterns
    { userId: 2, courseId: 5, content: 'Najlepszy zaawansowany kurs z Reacta jaki widziałem. Wzorce są świetnie wyjaśnione.' },
    { userId: 6, courseId: 5, content: 'Context API i hooks omówione szczegółowo. Bardzo polecam.' },
    { userId: 7, courseId: 5, content: 'Trochę trudny na początku, ale warto. Dużo wiedzy w jednym miejscu.' },
    // Course 6: TypeScript for JS Developers
    { userId: 1, courseId: 6, content: 'TypeScript przestał być dla mnie tajemnicą dzięki temu kursowi. Rewelacja.' },
    { userId: 3, courseId: 6, content: 'Przejście z JS na TS nigdy nie było prostsze. Super materiały.' },
    { userId: 5, courseId: 6, content: 'Generyki i dekoratory wreszcie zrozumiałe. Polecam z całego serca.' },
    // Course 7: Docker & Containers
    { userId: 2, courseId: 7, content: 'Kurs praktyczny i konkretny. Po pierwszym dniu miałem działający kontener.' },
    { userId: 3, courseId: 7, content: 'Docker compose wyjaśniony w sposób naprawdę przystępny.' },
    // Course 12: Testing with Jest
    { userId: 1, courseId: 12, content: 'Testy jednostkowe przestały być dla mnie czarną magią. Kurs bardzo pomocy.' },
    { userId: 3, courseId: 12, content: 'Mockowanie i snapshoty omówione dokładnie. Wreszcie rozumiem TDD.' },
    { userId: 7, courseId: 12, content: 'Dobre ćwiczenia, dużo kodu do pisania samodzielnie – właśnie tego potrzebowałem.' },
  ];

  for (const rev of reviewsData) {
    const mappedUserId = usersCreated[(rev.userId - 1) % usersCreated.length];
    const mappedCourseId = coursesCreated[(rev.courseId - 1) % coursesCreated.length];
    await prisma.courseReview.upsert({
      where: { userId_courseId: { userId: mappedUserId, courseId: mappedCourseId } },
      update: { content: rev.content },
      create: { userId: mappedUserId, courseId: mappedCourseId, content: rev.content },
    });
  }
}

async function seedInbox() {
  const users = await prisma.users.findMany({ select: { id: true, name: true }, orderBy: { id: 'asc' }, take: 10 });
  const courses = await prisma.courses.findMany({ select: { id: true, name: true, author: true }, orderBy: { id: 'asc' }, take: 10 });
  if (users.length < 3 || courses.length < 2) return;

  // existing system messages can be recreated on each seed — use createMany with skipDuplicates won't work
  // for determinism, delete and recreate
  await prisma.inboxMessage.deleteMany({});

  const u = (i: number) => users[(i - 1) % users.length].id;
  const c = (i: number) => courses[(i - 1) % courses.length];

  // system messages: application accepted / rejected
  await prisma.inboxMessage.create({
    data: {
      recipientId: u(4), senderId: null, type: 'system',
      subject: `Zgłoszenie do kursu "${c(1).name}" zaakceptowane`,
      body: `Twoje zgłoszenie do kursu "${c(1).name}" zostało zaakceptowane. Możesz teraz rozpocząć naukę.`,
      relatedCourseId: c(1).id, isRead: true,
    },
  });

  await prisma.inboxMessage.create({
    data: {
      recipientId: u(5), senderId: null, type: 'system',
      subject: `Zgłoszenie do kursu "${c(2).name}" odrzucone`,
      body: `Niestety Twoje zgłoszenie do kursu "${c(2).name}" zostało odrzucone.`,
      relatedCourseId: c(2).id, isRead: false,
    },
  });

  await prisma.inboxMessage.create({
    data: {
      recipientId: u(3), senderId: null, type: 'system',
      subject: `Zgłoszenie do kursu "${c(3).name}" zaakceptowane`,
      body: `Twoje zgłoszenie do kursu "${c(3).name}" zostało zaakceptowane. Możesz teraz rozpocząć naukę.`,
      relatedCourseId: c(3).id, isRead: false,
    },
  });

  // question from user to course author
  const question1 = await prisma.inboxMessage.create({
    data: {
      recipientId: c(1).author,
      senderId: u(6),
      type: 'question',
      subject: `Pytanie dotyczące kursu "${c(1).name}"`,
      body: 'Cześć, mam pytanie na temat drugiego rozdziału. Czy materiały będą zaktualizowane o nowe przykłady z hooków?',
      relatedCourseId: c(1).id, isRead: false,
    },
  });

  const question2 = await prisma.inboxMessage.create({
    data: {
      recipientId: c(2).author,
      senderId: u(7),
      type: 'question',
      subject: `Pytanie dotyczące kursu "${c(2).name}"`,
      body: 'Witam, jak wygląda kwestia certyfikatu po ukończeniu kursu? Czy jest możliwość uzyskania potwierdzenia?',
      relatedCourseId: c(2).id, isRead: true,
    },
  });

  // reply from author back to user
  await prisma.inboxMessage.create({
    data: {
      recipientId: question2.senderId!,
      senderId: c(2).author,
      type: 'reply',
      subject: `Re: ${question2.subject}`,
      body: 'Cześć! Tak, po ukończeniu kursu z wynikiem powyżej 80% możesz pobrać certyfikat ze strony swojego profilu. Powodzenia!',
      relatedCourseId: c(2).id,
      parentMessageId: question2.uniqueid, isRead: false,
    },
  });

  // additional question without reply
  await prisma.inboxMessage.create({
    data: {
      recipientId: c(3).author,
      senderId: u(8),
      type: 'question',
      subject: `Pytanie dotyczące kursu "${c(3).name}"`,
      body: 'Czy ten kurs jest odpowiedni dla kogoś bez żadnego doświadczenia programistycznego?',
      relatedCourseId: c(3).id, isRead: false,
    },
  });

  // system notification about review requirement
  await prisma.inboxMessage.create({
    data: {
      recipientId: u(1), senderId: null, type: 'system',
      subject: 'Zgłoszenie wymaga poprawy',
      body: `Twój materiał do kursu "${c(1).name}" wymaga uzupełnienia — proszę dodać co najmniej jedno ćwiczenie praktyczne do każdego rozdziału.`,
      relatedCourseId: c(1).id, isRead: false,
    },
  });

  const paidMaterials = await prisma.coursematerials.findMany({
    where: { tokens: { gt: 0 } },
    select: { uniqueid: true, name: true, tokens: true, courseid: true },
    orderBy: { uniqueid: 'asc' },
    take: 3,
  });

  for (let i = 0; i < paidMaterials.length; i += 1) {
    const material = paidMaterials[i];
    const course = await prisma.courses.findUnique({
      where: { id: material.courseid },
      select: { id: true, name: true },
    });

    if (!course) continue;

    await prisma.inboxMessage.create({
      data: {
        recipientId: u(i + 1),
        senderId: null,
        type: 'system',
        subject: `Dodatkowy materiał płatny w "${course.name}"`,
        body: `W kursie "${course.name}" dostępny jest płatny materiał "${material.name}" za ${material.tokens} tokenów.`,
        relatedCourseId: course.id,
        isRead: false,
      },
    });
  }
}

async function seedInvites() {
  console.log('Seeding invite codes for hidden courses...');

  const hiddenCourseInvites = [
    { name: 'Fullstack Project Workshop', code: 'fullstack-invite-2026', friendlyName: 'Zaproszenie ogólne – Fullstack Workshop' },
    { name: 'Web Security Basics', code: 'websecurity-invite-2026', friendlyName: 'Zaproszenie ogólne – Web Security' },
    { name: 'Secure Authentication', code: 'secureauth-invite-2026', friendlyName: 'Zaproszenie ogólne – Secure Authentication' },
  ];

  for (const entry of hiddenCourseInvites) {
    const course = await prisma.courses.findFirst({ where: { name: entry.name } });
    if (!course) continue;

    await prisma.invites_hidden.upsert({
      where: { code: entry.code },
      update: {},
      create: {
        friendlyName: entry.friendlyName,
        code: entry.code,
        courseId: course.id,
        validFrom: new Date('2025-01-01'),
        validTo: new Date('2030-12-31'),
        maxUses: 100,
        createdById: course.author,
        createdAt: new Date(),
      },
    });
  }

  console.log('Invite codes seeded.');
}

main()
  .then(() => seedInbox())
  .then(() => seedInvites())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
