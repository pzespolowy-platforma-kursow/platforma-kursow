import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'assert';
import { context } from './aktywne_kursy.steps.js';

// API base
const apiBase = process.env.API_BASE || 'http://localhost:3000/api';

// local navbar context to avoid colliding with other step files
let navbarContext = {};

// fetch helper (Node <18 compatible)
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
  // preserve navbarContext.user/token if already set; otherwise clear
  if (navbarContext.user || navbarContext.token) return;
  navbarContext.user = null;
  navbarContext.token = null;
});

When('użytkownik patrzy na pasek nawigacyjny', async function() {
  const fetch = await getFetch();

  // If a global login context exists and navbarContext isn't synced yet,
  // copy user/token so navbar reflects the logged-in state.
  if ((!navbarContext.user || !navbarContext.token) && context && context.user) {
    navbarContext.user = context.user;
    navbarContext.token = context.token;
  }

  const headers = {};
  if (navbarContext.token) headers['Authorization'] = `Bearer ${navbarContext.token}`;

  const res = await fetch(`${apiBase}/navbar`, { method: 'GET', headers });
  navbarContext.navbarResponse = res;
  try {
    navbarContext.navbarBody = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
  } catch (e) {
    navbarContext.navbarBody = null;
  }
});

Then('powinien zobaczyć linki do "Start" i "Kursy"', function() {
  const body = navbarContext.navbarBody;
  if (!body || typeof body !== 'object') throw new Error('Brak JSON z /api/navbar');
  assert(body.start === true, 'Oczekiwano, że link Start będzie widoczny');
  assert(body.courses === true, 'Oczekiwano, że link Kursy będzie widoczny');
});

Then('przycisk "Zaloguj się" nie powinien być widoczny', function() {
  const body = navbarContext.navbarBody;
  assert(body.login === false, 'Oczekiwano, że przycisk Zaloguj się nie będzie widoczny');
});

Then('powinien widzieć ikonę profilu użytkownika', function() {
  const body = navbarContext.navbarBody;
  assert(body.profile === true, 'Oczekiwano, że ikona profilu będzie widoczna');
});

Then('powinien zobaczyć linki do "Kursy"', function() {
  const body = navbarContext.navbarBody;
  if (!body || typeof body !== 'object') throw new Error('Brak JSON z /api/navbar');
  assert(body.courses === true, 'Oczekiwano, że link Kursy będzie widoczny');
});

Then('"Start" nie powinien być widoczny', function() {
  const body = navbarContext.navbarBody;
  assert(body.start === false, 'Oczekiwano, że Start nie będzie widoczny');
});

Then('powinien widzieć przycisk "Zaloguj się"', function() {
  const body = navbarContext.navbarBody;
  assert(body.login === true, 'Oczekiwano, że przycisk Zaloguj się będzie widoczny');
});

Then('ikona profilu użytkownika nie powinna być widoczna', function() {
  const body = navbarContext.navbarBody;
  assert(body.profile === false, 'Oczekiwano, że ikona profilu nie będzie widoczna');
});

Given('użytkownik jest na dowolnej stronie aplikacji.', function() {
  navbarContext.currentPage = 'whatever';
});

When('użytkownik klika link "Kursy" na pasku nawigacyjnym', async function() {
  const fetch = await getFetch();
  const res = await fetch(`${apiBase}/navigation/courses`, { method: 'GET' });
  navbarContext.navActionResponse = res;
  try { navbarContext.navActionBody = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null; } catch (e) { navbarContext.navActionBody = null; }
});

Then('powinien zostać przekierowany na stronę główną', function() {
  const body = navbarContext.navActionBody;
  if (!body || typeof body !== 'object') throw new Error('Brak JSON z /api/navigation/courses');
  assert(body.redirectUrl === '/', `Oczekiwano redirectUrl='/' otrzymano '${body.redirectUrl}'`);
});

When('użytkownik klika przycisk "Zaloguj się" na pasku nawigacyjnym', async function() {
  const fetch = await getFetch();
  const res = await fetch(`${apiBase}/navigation/login`, { method: 'GET' });
  navbarContext.navActionResponse = res;
  try { navbarContext.navActionBody = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null; } catch (e) { navbarContext.navActionBody = null; }
});

Then('powinien zostać przekierowany na stronę logowania', function() {
  const body = navbarContext.navActionBody;
  if (!body || typeof body !== 'object') throw new Error('Brak JSON z /api/navigation/login');
  assert(body.redirectUrl === '/login', `Oczekiwano redirectUrl='/login' otrzymano '${body.redirectUrl}'`);
});

export { /* navbarContext could be exported if needed */ };
