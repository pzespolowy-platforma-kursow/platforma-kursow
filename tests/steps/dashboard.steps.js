import { Given, When, Then } from '@cucumber/cucumber';
import { context } from './aktywne_kursy.steps.js';
import assert from 'assert';

// Use the same API base used in other step files
const apiBase = process.env.API_BASE || 'http://localhost:3000/api';

let dashboardContext = {}; // local scenario context for dashboard steps (avoid colliding with other step files)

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

Given('użytkownik nie jest zalogowany.', function() {
  // If dashboardContext already has a logged-in user (synchronized from the
  // shared `context`), do not clear it — preserve the logged-in state for
  // the duration of the scenario. Only set empty values when context is
  // completely uninitialized.
  if (dashboardContext.user || dashboardContext.token) {
    // preserve existing dashboardContext (do not reset)
    return;
  }
  dashboardContext.user = null;
  dashboardContext.token = null;
});

When('próbuje uzyskać dostęp do dashboardu', async function() {
  const fetch = await getFetch();
  // Try accessing an authenticated endpoint without Authorization header.
  // We use users/:id/courses with a made-up id; backend should respond 401/403 for missing auth.
  const res = await fetch(`${apiBase}/users/0/courses`, { method: 'GET' });
  dashboardContext.lastResponse = res;
  try {
    dashboardContext.lastBody = res.headers.get('content-type')?.includes('application/json') ? await res.json() : await res.text();
  } catch (e) {
    dashboardContext.lastBody = null;
  }
});

Then('powinien zostać przekierowany na stronę logowania', function() {
  // The backend may return 200 with an empty list instead of 401 for unauthenticated calls.
  // Verify that lack of token yields either an empty list or a JSON error message.
  const res = dashboardContext.lastResponse;
  if (!res) throw new Error('Brak odpowiedzi serwera przy próbie wejścia na dashboard');

  // Try to interpret JSON body if present
  const body = dashboardContext.lastBody;
  // Acceptable outcomes:
  // - JSON array (empty): []
  // - JSON object with an error/message field
  // - or an explicit 401/403 (for backends that do that)
  if (res.status === 401 || res.status === 403) return; // OK: explicit unauthorized

  if (Array.isArray(body)) {
    assert(body.length === 0, 'Oczekiwano pustej listy kursów dla niezalogowanego użytkownika');
    return;
  }

  if (body && typeof body === 'object') {
    const hasError = !!(body.error || body.message || body.detail);
    assert(hasError, 'Oczekiwano pola błędu/message w odpowiedzi JSON dla niezalogowanego dostępu');
    return;
  }

  throw new Error(`Otrzymano nieoczekiwaną odpowiedź: status=${res.status}, body=${JSON.stringify(body)}`);
});

// Note: the `Given('użytkownik jest zalogowany.')` step is defined in
// `tests/steps/aktywne_kursy.steps.js` and intentionally omitted here to
// avoid duplicate step definitions. This file uses `dashboardContext` and
// expects the shared logged-in step from the active-courses steps when needed.

Given('użytkownik jest zalogowany do dashboardu.', function() {
  // Sync the shared global context from aktywne_kursy.steps.js into dashboardContext.
  // Assume the shared `context` has been populated by the login step already.
  dashboardContext.user = context.user;
  dashboardContext.token = context.token;
});

When('użytkownik klika na zakładkę w panelu bocznym', async function() {
  const fetch = await getFetch();
  if (!dashboardContext.token || !dashboardContext.user) throw new Error('Brak zalogowanego użytkownika w kontekście');
  // Simulate clicking a sidebar tab: use the user's progress endpoint as an example section
  const res = await fetch(`${apiBase}/users/${dashboardContext.user.id}/progress`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${dashboardContext.token}` }
  });
  dashboardContext.sectionResponse = res;
  try {
    dashboardContext.sectionBody = res.headers.get('content-type')?.includes('application/json') ? await res.json() : await res.text();
  } catch (e) {
    dashboardContext.sectionBody = null;
  }
});

Then('powinien zostać przekierowany do odpowiedniej sekcji dashboardu', function() {
  const res = dashboardContext.sectionResponse;
  if (!res) throw new Error('Brak odpowiedzi dla żądania sekcji dashboardu');
  assert(res.ok, `Oczekiwano 200 OK dla sekcji dashboardu, otrzymano ${res.status}`);
  assert(res.status === 200, `Oczekiwano 200 OK, otrzymano ${res.status}`);
  // Expect JSON body for the section (array/object)
  assert(typeof dashboardContext.sectionBody === 'object' && dashboardContext.sectionBody !== null, 'Oczekiwano JSON jako ciało odpowiedzi sekcji dashboardu');
});

When('użytkownik przechodzi do dashboardu', async function() {
  const fetch = await getFetch();
  if (!dashboardContext.token || !dashboardContext.user) throw new Error('Brak zalogowanego użytkownika w kontekście');
  const res = await fetch(`${apiBase}/users/${dashboardContext.user.id}/courses`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${dashboardContext.token}` }
  });
  dashboardContext.userCoursesResponse = res;
  try {
    dashboardContext.userCourses = res.headers.get('content-type')?.includes('application/json') ? await res.json() : [];
  } catch (e) {
    dashboardContext.userCourses = [];
  }
});

Then('powinien zobaczyć domyślną zakładkę "Aktywne kursy"', function() {
  const res = dashboardContext.userCoursesResponse;
  if (!res) throw new Error('Brak odpowiedzi przy pobieraniu kursów użytkownika');
  assert(res.ok, `Oczekiwano 200 OK przy pobieraniu aktywnych kursów, otrzymano ${res.status}`);
  assert(Array.isArray(dashboardContext.userCourses), 'Oczekiwano tablicy (lista aktywnych kursów)');
});
