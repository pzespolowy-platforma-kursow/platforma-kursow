import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'assert';
import { context } from './aktywne_kursy.steps.js';

// Use the project's API base
const apiBase = process.env.API_BASE || 'http://localhost:3000/api';

// Helper to obtain a fetch implementation (supports Node <18 via dynamic import of node-fetch)
let fetchFn;
async function getFetch() {
  if (fetchFn) return fetchFn;
  if (typeof global.fetch === 'function') {
    fetchFn = global.fetch;
    return fetchFn;
  }
  const mod = await import('node-fetch');
  fetchFn = mod.default || mod;
  return fetchFn;
}

Given('użytkownik jest zalogowany i posiada utworzone kursy.', async function() {
  const fetch = await getFetch();
  // create unique user
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  const email = `mycourses+${Date.now()}@example.com`;
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `MyCoursesUser ${Date.now()}`, email, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);
  const regBody = await registerRes.json();
  context.user = { id: regBody.userId, name: regBody.name, email: regBody.email };
  context.token = regBody.token;

  // create two courses with category
  const payloads = [
    { title: 'Kurs A - Moje Kursy', category: 'IT' },
    { title: 'Kurs B - Moje Kursy', category: 'IT' }
  ];
  context.myCreatedCourseIds = [];
  for (const p of payloads) {
    const res = await fetch(`${apiBase}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${context.token}` },
      body: JSON.stringify(p)
    });
    if (!res.ok) throw new Error(`create course failed: ${res.status} ${await res.text()}`);
    const body = await res.json();
    if (body && body.courseId) context.myCreatedCourseIds.push(body.courseId);
  }
});

Given('użytkownik jest zalogowany i nie ma żadnych utworzonych kursów.', async function() {
  const fetch = await getFetch();
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  const email = `mycourses_nocourses+${Date.now()}@example.com`;
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `NoCoursesUser ${Date.now()}`, email, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);
  const regBody = await registerRes.json();
  context.user = { id: regBody.userId, name: regBody.name, email: regBody.email };
  context.token = regBody.token;
  // ensure no courses created for this user
  context.myCreatedCourseIds = [];
});

When('użytkownik przechodzi do zakładki "Moje kursy" na dashboardzie', async function() {
  const fetch = await getFetch();
  if (!context.user || !context.token) throw new Error('Brak zalogowanego użytkownika w kontekście');
  // Primary endpoint
  let res = await fetch(`${apiBase}/users/${context.user.id}/my-courses`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${context.token}` }
  });
  if (!res.ok) {
    // fallback: query courses by author
    res = await fetch(`${apiBase}/courses?author=${context.user.id}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${context.token}` }
    });
  }
  context.myCoursesResponse = res;
  try { context.myCourses = res.headers.get('content-type')?.includes('application/json') ? await res.json() : []; } catch (e) { context.myCourses = []; }
});

Then('powinien zobaczyć listę swoich kursów', function() {
  assert(Array.isArray(context.myCourses), 'Oczekiwano tablicy myCourses');
  assert(context.myCourses.length > 0, 'Oczekiwano co najmniej jednego kursu w moich kursach');
});

Then('Każdy kurs powinien zawierać nazwę, datę utworzenia, kategorię, oraz liczbę uczestników.', function() {
  for (const c of context.myCourses) {
    assert(typeof c.title === 'string' && c.title.trim().length > 0, 'Każdy kurs musi mieć title');
    // createdAt may be string or number
    assert((typeof c.createdAt === 'string' && c.createdAt.length > 0) || (typeof c.createdAt === 'number'), 'createdAt musi być stringiem lub timestampem');
    assert(typeof c.category === 'string' && c.category.trim().length > 0, 'category musi być stringiem');
    assert(typeof c.participants === 'number' && Number.isFinite(c.participants), 'participants musi być liczbą');
  }
});

Then('powinien zobaczyć pustą listę kursów', function() {
  assert(Array.isArray(context.myCourses), 'Oczekiwano tablicy myCourses');
  assert(context.myCourses.length === 0, 'Oczekiwano pustej listy kursów');
});

Given('użytkownik jest zalogowany.', async function() {
  // Lightweight logged-in helper used by search scenario: register and set context
  const fetch = await getFetch();
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  const email = `search+${Date.now()}@example.com`;
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `SearchUser ${Date.now()}`, email, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);
  const regBody = await registerRes.json();
  context.user = { id: regBody.userId, name: regBody.name, email: regBody.email };
  context.token = regBody.token;
});

When('użytkownik wpisuje frazę w polu wyszukiwania w zakładce "Moje kursy"', async function() {
  const fetch = await getFetch();
  if (!context.user || !context.token) throw new Error('Brak zalogowanego użytkownika w kontekście');
  // create sample courses for search scenario if not already created
  const titles = ['JavaScript od podstaw', 'Zaawansowane JavaFX', 'UX Design dla początkujących'];
  context.myCreatedCourseIds = context.myCreatedCourseIds || [];
  for (const t of titles) {
    const res = await fetch(`${apiBase}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${context.token}` },
      body: JSON.stringify({ title: t, category: 'IT' })
    });
    if (!res.ok) throw new Error(`create course failed: ${res.status} ${await res.text()}`);
    const body = await res.json();
    if (body && body.courseId) context.myCreatedCourseIds.push(body.courseId);
  }

  // perform search (use first title word as phrase)
  const fraza = 'JavaScript';
  let res = await fetch(`${apiBase}/users/${context.user.id}/my-courses?search=${encodeURIComponent(fraza)}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${context.token}` }
  });
  if (!res.ok) {
    // fallback to courses?author=...&search=...
    res = await fetch(`${apiBase}/courses?author=${context.user.id}&search=${encodeURIComponent(fraza)}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${context.token}` }
    });
  }
  context.myCoursesResponse = res;
  try { context.myCourses = res.headers.get('content-type')?.includes('application/json') ? await res.json() : []; } catch (e) { context.myCourses = []; }
  context._searchPhrase = 'JavaScript';
});

Then('powinien zobaczyć listę kursów pasujących do frazy', function() {
  assert(Array.isArray(context.myCourses), 'Oczekiwano tablicy myCourses');
  const fraza = context._searchPhrase;
  for (const c of context.myCourses) {
    assert(typeof c.title === 'string' && c.title.includes(fraza), `Oczekiwano, że tytuł będzie zawierać frazę ${fraza}, otrzymano: ${c.title}`);
  }
});
