const { Given, When, Then, Before, After } = require('@cucumber/cucumber')
const { createDriver, By, until, navigateToDashboard } = require('./helpers')

let driver
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:5173'

Before(async () => { driver = await createDriver() })
After(async () => { if (driver) await driver.quit() })

Given('użytkownik znajduje się na stronie logowania', async function () {
  await driver.get(`${BASE_URL}/login`)
})

When('wprowadza poprawne dane logowania', async function () {
  await driver.findElement(By.id('email')).sendKeys('test@example.com')
  await driver.findElement(By.id('password')).sendKeys('abc123')
})

When('klika przycisk "Zaloguj"', async function () {
  await driver.findElement(By.css('button[type="submit"]')).click()
})

Then('powinien zostać przekierowany na stronę Dashboard, zakładkę "Aktywne kursy"', async function () {
  await driver.wait(until.urlContains('/dashboard'), 5000)
  const header = await driver.findElements(By.xpath("//h2[contains(., 'Aktywne kursy')]"))
  if (header.length === 0) throw new Error('Zakładka Aktywne kursy nie jest widoczna po zalogowaniu')
})

When('wprowadza niepoprawny login', async function () {
  await driver.findElement(By.id('email')).clear()
  await driver.findElement(By.id('password')).clear()
  await driver.findElement(By.id('email')).sendKeys('wrong@example.com')
  await driver.findElement(By.id('password')).sendKeys('wrongpass')
})

Then('powinien zobaczyć komunikat o błędzie', async function () {
  const error = await driver.findElements(By.xpath("//*[contains(., 'Błąd') or contains(., 'Nieprawidłowy') or contains(., 'niepoprawny')]"))
  if (error.length === 0) throw new Error('Komunikat o błędzie nie jest widoczny')
})

Given('użytkownik jest zalogowany', async function () {
  // Perform a successful login
  await driver.get(`${BASE_URL}/login`)
  await driver.findElement(By.id('email')).sendKeys('test@example.com')
  await driver.findElement(By.id('password')).sendKeys('abc123')
  await driver.findElement(By.css('button[type="submit"]')).click()
  await driver.wait(until.urlContains('/dashboard'), 5000)
})

When('użytkownik klika przycisk "Wyloguj się" na pasku nawigacyjnym', async function () {
  // Navbar button triggers logout
  const logoutLink = await driver.findElement(By.xpath("//button[contains(., 'Wyloguj')] | //a[contains(., 'Wyloguj')]"))
  await logoutLink.click()
})

Then('użytkownik powinien zostać wylogowany', async function () {
  // After logout, dashboard should show guest banner or redirect to home
  await navigateToDashboard(driver, BASE_URL)
  const banner = await driver.findElements(By.xpath("//*[contains(., 'Zaloguj się') or contains(., 'Zarejestruj się')]"))
  if (banner.length === 0) throw new Error('Brak banera gościa po wylogowaniu')
})

Then('powinien zostać przekierowany na stronę główną', async function () {
  await driver.get(`${BASE_URL}/`)
  const coursesList = await driver.findElements(By.xpath("//h2[contains(., 'Nasze kursy')]"))
  if (coursesList.length === 0) throw new Error('Strona główna nie jest widoczna')
})
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'assert';
import { context } from './aktywne_kursy.steps.js';

// Use the same API base used in other step files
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

Given('użytkownik znajduje się na stronie logowania', function() {
  // initialize/clear shared context for login scenarios
  context.user = null;
  context.token = null;
  context.loginResponse = null;
});

When('wprowadza poprawne dane logowania', async function() {
  const fetch = await getFetch();
  // Register a new unique test user first
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  const email = `login+${Date.now()}@example.com`;
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `LoginUser ${Date.now()}`, email, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);
  const regBody = await registerRes.json();

  // Now call login endpoint with the same credentials
  const loginRes = await fetch(`${apiBase}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: pwd })
  });
  context.loginResponse = loginRes;
  try { context.loginBody = loginRes.headers.get('content-type')?.includes('application/json') ? await loginRes.json() : null; } catch (e) { context.loginBody = null; }
});

When('klika przycisk "Zaloguj się"', function() {
  // Use the previous login response to set the shared context token/user
  if (!context.loginResponse) throw new Error('Brak odpowiedzi logowania; upewnij się, że krok logowania został wykonany');
  const body = context.loginBody;
  if (!body || !body.token) throw new Error('Oczekiwano tokena w odpowiedzi logowania');
  // set shared context user and token (backend may return userId or user)
  context.token = body.token;
  if (body.userId) context.user = { id: body.userId, name: body.name || null, email: body.email || null };
  else if (body.user && body.user.id) context.user = { id: body.user.id, name: body.user.name, email: body.user.email };
});

Then('powinien zostać przekierowany na stronę Dashboard, zakładkę "Aktywne kursy"', async function() {
  const fetch = await getFetch();
  if (!context.token || !context.user) throw new Error('Brak zalogowanego użytkownika w kontekście');
  const res = await fetch(`${apiBase}/users/${context.user.id}/courses`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${context.token}` }
  });
  if (!res.ok) throw new Error(`Oczekiwano 200 OK przy pobieraniu kursów po zalogowaniu, otrzymano ${res.status}`);
  // store for potential further assertions
  context.userCoursesResponse = res;
  try { context.userCourses = res.headers.get('content-type')?.includes('application/json') ? await res.json() : []; } catch (e) { context.userCourses = []; }
});

// --- Niepoprawny login ---
When('wprowadza niepoprawny login', async function() {
  const fetch = await getFetch();
  // Register a user, then attempt login with wrong password
  const pwd = 'cuke_pwd_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  const email = `badlogin+${Date.now()}@example.com`;
  const registerRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `BadLoginUser ${Date.now()}`, email, password: pwd })
  });
  if (!registerRes.ok) throw new Error(`register failed: ${registerRes.status} ${await registerRes.text()}`);

  // Attempt login with wrong password
  const wrongPwd = pwd + '_wrong';
  const loginRes = await fetch(`${apiBase}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: wrongPwd })
  });
  context.loginResponse = loginRes;
  try { context.loginBody = loginRes.headers.get('content-type')?.includes('application/json') ? await loginRes.json() : null; } catch (e) { context.loginBody = null; }
});

Then('powinien zobaczyć komunikat o błędzie "Nieprawidłowy login"', function() {
  const res = context.loginResponse;
  if (!res) throw new Error('Brak odpowiedzi logowania');
  if (res.status === 401) return; // expected
  const body = context.loginBody;
  if (body && typeof body === 'object') {
    const msg = (body.error || body.message || '').toString();
    assert(msg.length > 0, 'Oczekiwano pola error/message w odpowiedzi o nieprawidłowym logowaniu');
    return;
  }
  throw new Error(`Oczekiwano 401 lub JSON error, otrzymano status=${res.status}, body=${JSON.stringify(body)}`);
});

// --- Wylogowanie ---
// Note: do NOT redefine Given('użytkownik jest zalogowany.') here; reuse from aktywne_kursy.steps.js

When('Rozwija ikonę ludzika na pasku nawigacyjnym, a następnie klika przycisk "Wyloguj się"', function() {
  // If backend has logout endpoint it could be called here. Otherwise remove token from shared context.
  // Keep user id for later checks.
  if (!context.user) throw new Error('Brak zalogowanego użytkownika w kontekście przed wylogowaniem');
  context.token = null;
});

Then('użytkownik powinien zostać wylogowany', async function() {
  const fetch = await getFetch();
  if (!context.user) throw new Error('Brak userId do weryfikacji wylogowania');
  // Try to access an authenticated endpoint without token
  const res = await fetch(`${apiBase}/users/${context.user.id}/courses`, { method: 'GET' });
  // Accept 401/403 or 200 with empty list or JSON error
  if (res.status === 401 || res.status === 403) return;
  try {
    const body = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
    if (Array.isArray(body)) {
      assert(body.length === 0, 'Oczekiwano pustej listy po wylogowaniu');
      return;
    }
    if (body && typeof body === 'object') {
      const hasError = !!(body.error || body.message || body.detail);
      assert(hasError, 'Oczekiwano pola błędu/message po wylogowaniu');
      return;
    }
  } catch (e) {
    // ignore JSON parse errors and fall through
  }
  throw new Error(`Nieoczekiwana odpowiedź przy sprawdzaniu wylogowania: status=${res.status}`);
});

Then('powinien zostać przekierowany na stronę główną', async function() {
  // For API-level test interpret this as: unauthenticated access returns error or no data
  const fetch = await getFetch();
  const res = await fetch(`${apiBase}/users/${context.user.id}/courses`, { method: 'GET' });
  if (res.status === 401 || res.status === 403) return;
  try {
    const body = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
    if (Array.isArray(body)) {
      assert(body.length === 0, 'Oczekiwano brak danych jako efekt przekierowania na stronę główną');
      return;
    }
    const hasError = body && typeof body === 'object' && !!(body.error || body.message || body.detail);
    assert(hasError, 'Oczekiwano error/message w odpowiedzi po wylogowaniu/przekierowaniu');
  } catch (e) {
    throw new Error('Błąd przy weryfikacji przekierowania na stronę główną po wylogowaniu');
  }
});
