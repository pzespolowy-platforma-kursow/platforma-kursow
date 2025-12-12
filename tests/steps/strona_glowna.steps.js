import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'assert';
import { context } from './aktywne_kursy.steps.js';

// Local context for home page tests
let homeContext = {};

// API base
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

Given('użytkownik znajduje się na stronie głównej', function() {
  homeContext.page = 'home';
  homeContext.coursesResponse = null;
  homeContext.coursesList = null;
  homeContext.searchResponse = null;
  homeContext.searchResults = null;
});

When('strona główna się załaduje', async function() {
  const fetch = await getFetch();
  // Public endpoint to list courses
  const res = await fetch(`${apiBase}/courses`, { method: 'GET' });
  homeContext.coursesResponse = res;
  try {
    homeContext.coursesList = res.headers.get('content-type')?.includes('application/json') ? await res.json() : [];
  } catch (e) {
    homeContext.coursesList = [];
  }
});

Then('Powinien zobaczyć listę dostępnych kursów', function() {
  const res = homeContext.coursesResponse;
  const list = homeContext.coursesList;
  if (!res) throw new Error('Brak odpowiedzi serwera przy ładowaniu strony głównej');
  assert(res.status === 200, `Oczekiwano statusu 200, otrzymano ${res.status}`);
  assert(Array.isArray(list), 'Oczekiwano, że coursesList będzie tablicą');
  // length >= 0 is always true, but we'll assert it's defined
  assert(typeof list.length === 'number', 'Oczekiwano, że lista będzie miała długość');
});

Then('Każdy kurs powinien zawierać tytuł, opis, tagi, oraz dane o twórcy kursu.', function() {
  const list = homeContext.coursesList || [];
  for (const c of list) {
    assert(typeof c.title === 'string' && c.title.trim().length > 0, `Każdy kurs musi mieć niepusty title, otrzymano: ${JSON.stringify(c.title)}`);
    assert(typeof c.description === 'string', `Oczekiwano, że description to string, otrzymano: ${typeof c.description}`);
    assert(Array.isArray(c.tags), `Oczekiwano, że tags to tablica, otrzymano: ${typeof c.tags}`);
    assert(c.author && typeof c.author === 'object', `Oczekiwano obiektu author w kursie: ${JSON.stringify(c)}`);
    const hasAuthorIdOrName = !!(c.author.id || c.author.name);
    assert(hasAuthorIdOrName, `Author should contain at least id or name: ${JSON.stringify(c.author)}`);
  }
});

When('użytkownik wpisuje frazę w polu wyszukiwania', async function() {
  const fetch = await getFetch();
  const phrase = 'test';
  const res = await fetch(`${apiBase}/courses?search=${encodeURIComponent(phrase)}`, { method: 'GET' });
  homeContext.searchResponse = res;
  try {
    homeContext.searchResults = res.headers.get('content-type')?.includes('application/json') ? await res.json() : [];
  } catch (e) {
    homeContext.searchResults = [];
  }
  homeContext._searchPhrase = 'test';
});

Then('Powinien zobaczyć listę kursów pasujących do frazy wyszukiwania', function() {
  const res = homeContext.searchResponse;
  const results = homeContext.searchResults;
  const phrase = homeContext._searchPhrase;
  if (!res) throw new Error('Brak odpowiedzi serwera przy wyszukiwaniu kursów');
  assert(res.status === 200, `Oczekiwano statusu 200 przy wyszukiwaniu, otrzymano ${res.status}`);
  assert(Array.isArray(results), 'Oczekiwano tablicy wyników wyszukiwania');
  for (const c of results) {
    const title = (c.title || '').toString().toLowerCase();
    const desc = (c.description || '').toString().toLowerCase();
    assert(title.includes(phrase.toLowerCase()) || desc.includes(phrase.toLowerCase()), `Oczekiwano, że title lub description będzie zawierać frazę '${phrase}', otrzymano title='${c.title}'`);
  }
});

export { /* homeContext may be exported if needed */ };
