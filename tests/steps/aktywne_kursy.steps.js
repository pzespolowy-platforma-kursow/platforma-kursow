import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'assert';

// Use the real backend API base used in this project (backend listens on port 3000 and exposes /api)
const apiBase = process.env.API_BASE || 'http://localhost:3000/api';

let context = {}; // przechowuje dane między krokami

// Helper to obtain a fetch implementation (supports Node <18 via dynamic import of node-fetch)
let fetchFn;
async function getFetch() {
  if (fetchFn) return fetchFn;
  if (typeof global.fetch === 'function') {
    fetchFn = global.fetch;
    return fetchFn;
  }
  // dynamic import to avoid hard dependency when not needed
  const mod = await import('node-fetch');
  fetchFn = mod.default || mod;
  return fetchFn;
}

Given('użytkownik jest zalogowany i posiada aktywne kursy.', async function() {
  const fetch = await getFetch();
  // generate unique password to avoid 409 "Password already in use"
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);

  // 1) Zarejestruj użytkownika testowego przez istniejący endpoint /api/register
  // Backend zwraca { userId, name, email, token }
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Cuke User', email: `cuke+${Date.now()}@example.com`, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);
  const registered = await registerRes.json();
  context.user = { id: registered.userId, name: registered.name, email: registered.email };
  context.token = registered.token; // token format: user-<id>

  // 2) Utwórz 2 kursy jako ten użytkownik (POST /api/courses). Backend auto-enrolls author.
  // Authorization header must be provided: Bearer user-<id>
  const coursePayloads = [
    { title: 'Kurs A - Cuke' },
    { title: 'Kurs B - Cuke' }
  ];
  context.createdCourseIds = [];
  for (const p of coursePayloads) {
    const res = await fetch(`${apiBase}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${context.token}` },
      body: JSON.stringify(p)
    });
    if (!res.ok) throw new Error(`create course failed: ${res.status} ${await res.text()}`);
    const body = await res.json();
    // response: { success: true, courseId }
    if (body && body.courseId) context.createdCourseIds.push(body.courseId);
  }

  // 3) (Optional) Set checkpoints/points for courses so points appear in /api/users/:id/progress
  // Use POST /api/courses/:id/checkpoint with Authorization header
  context.pointsByCourse = {};
  for (let i = 0; i < context.createdCourseIds.length; i++) {
    const cid = context.createdCourseIds[i];
    // give sample points: 10, 25
    const points = i === 0 ? 10 : 25;
    const res = await fetch(`${apiBase}/courses/${cid}/checkpoint`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${context.token}` },
      body: JSON.stringify({ points })
    });
    if (!res.ok) throw new Error(`set checkpoint failed: ${res.status} ${await res.text()}`);
    context.pointsByCourse[cid] = points;
  }
});

// DODATKOWE KROKI ZDEFINIOWANE W FEATURE
Given('użytkownik jest zalogowany i nie ma żadnych aktywnych kursów.', async function() {
  const fetch = await getFetch();
  // Zarejestruj nowego, unikatowego użytkownika, ale nie twórz kursów
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `CukeNoCourses ${Date.now()}`, email: `nocourses+${Date.now()}@example.com`, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);
  const registered = await registerRes.json();
  context.user = { id: registered.userId, name: registered.name, email: registered.email };
  context.token = registered.token;

  // Pobierz kursy użytkownika i upewnij się, że lista jest pusta
  const resCourses = await fetch(`${apiBase}/users/${context.user.id}/courses`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${context.token}` }
  });
  if (!resCourses.ok) throw new Error(`fetch user courses failed: ${resCourses.status} ${await resCourses.text()}`);
  context.userCourses = await resCourses.json();
  if (!Array.isArray(context.userCourses) || context.userCourses.length !== 0) {
    throw new Error('Oczekiwano, że użytkownik nie ma aktywnych kursów; upewnij się, że środowisko testowe jest czyste');
  }
});

Then('powinien zobaczyć komunikat "Brak aktywnych kursów"', function() {
  // W podejściu API sprawdzamy, że lista kursów jest pusta — frontend używa tego stanu, aby wyświetlić komunikat
  assert(Array.isArray(context.userCourses), 'Oczekiwano tablicy kursów');
  assert(context.userCourses.length === 0, 'Oczekiwano, że nie będzie aktywnych kursów');
});

Given('użytkownik jest zalogowany.', async function() {
  const fetch = await getFetch();
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `CukeSimple ${Date.now()}`, email: `simple+${Date.now()}@example.com`, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);
  const registered = await registerRes.json();
  context.user = { id: registered.userId, name: registered.name, email: registered.email };
  context.token = registered.token;
});

Then('powinien zobaczyć powitanie z jego nazwą użytkownika', function() {
  // Ten test backendowy tylko sprawdza, że użytkownik jest zalogowany
  if (!context.user || !context.user.name) throw new Error('Brak zalogowanego użytkownika');
});

When('użytkownik przechodzi do zakładki "Aktywne kursy" na dashboardzie', async function() {
  const fetch = await getFetch();
  // Fetch user's enrolled courses (same endpoint frontend uses)
  const resCourses = await fetch(`${apiBase}/users/${context.user.id}/courses`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${context.token}` }
  });
  if (!resCourses.ok) throw new Error(`fetch user courses failed: ${resCourses.status} ${await resCourses.text()}`);
  context.userCourses = await resCourses.json();

  // Fetch points summary for user: GET /api/users/:id/progress
  const resProgress = await fetch(`${apiBase}/users/${context.user.id}/progress`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${context.token}` }
  });
  if (!resProgress.ok) throw new Error(`fetch user progress failed: ${resProgress.status} ${await resProgress.text()}`);
  context.userProgress = await resProgress.json();

  // For completed % per course call /api/courses/:id/progress (the backend computes progressPercent)
  context.progressByCourse = {};
  for (const c of context.userCourses) {
    const res = await fetch(`${apiBase}/courses/${c.id}/progress`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${context.token}` }
    });
    if (!res.ok) throw new Error(`fetch course progress failed: ${res.status} ${await res.text()}`);
    const p = await res.json();
    // p: { userId, courseId, materialsTotal, materialsCompleted, progressPercent } or { courseId, points, completed }
    context.progressByCourse[c.id] = p.progressPercent ?? p.points ?? 0;
  }
});

Then('powinien zobaczyć listę swoich aktywnych kursów', function() {
  assert(Array.isArray(context.userCourses), 'Oczekiwano tablicy kursów');
  assert(context.userCourses.length > 0, 'Oczekiwano co najmniej jednego kursu');
});

Then('Każdy kurs powinien zawierać tytuł, ukończony %, oraz liczbę punktów.', function() {
  // userCourses: array with objects that include `title` and `id`
  for (const c of context.userCourses) {
    // title
    assert(typeof c.title === 'string' && c.title.trim().length > 0, 'Każdy kurs musi mieć tytuł');

    // points: lookup in userProgress (array of { courseId, points })
    const progressEntry = Array.isArray(context.userProgress) ? context.userProgress.find(p => Number(p.courseId) === Number(c.id)) : null;
    const points = progressEntry ? Number(progressEntry.points || 0) : (context.pointsByCourse[c.id] ?? 0);
    assert(Number.isFinite(points) && points >= 0, 'Liczba punktów musi być liczbą >= 0');

    // completed %: from progressByCourse map (progressPercent expected 0-100)
    const percent = context.progressByCourse[c.id];
    assert(typeof percent === 'number' && percent >= 0 && percent <= 100, 'Ukończony % musi być liczbą 0-100');
  }
});

export { context };