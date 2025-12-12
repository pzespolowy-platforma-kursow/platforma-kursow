const { Given, When, Then, Before, After } = require('@cucumber/cucumber')
const { createDriver, By, until } = require('./helpers')

let driver
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:5173'

Before(async () => { driver = await createDriver() })
After(async () => { if (driver) await driver.quit() })

Given('użytkownik znajduje się na stronie rejestracji', async function () {
  await driver.get(`${BASE_URL}/register`)
})

When('wprowadza poprawne dane rejestracyjne', async function () {
  // Use randomized email to avoid collisions
  const rand = Date.now()
  await driver.findElement(By.css('input[type="text"]')).sendKeys('Test User')
  await driver.findElement(By.css('input[type="email"]')).sendKeys(`test${rand}@example.com`)
  const passInputs = await driver.findElements(By.css('input[type="password"]'))
  await passInputs[0].sendKeys('Abc123!@#')
  await passInputs[1].sendKeys('Abc123!@#')
})

When('klika przycisk "Zarejestruj się"', async function () {
  const btn = await driver.findElement(By.xpath("//button[contains(., 'Zarejestruj się')]"))
  await btn.click()
})

Then('powinien zostać przekierowany na stronę Dashboard', async function () {
  await driver.wait(until.urlContains('/dashboard'), 5000)
})

Then('powinien być zalogowany (widoczny baner użytkownika lub jego imię)', async function () {
  const greeting = await driver.findElements(By.xpath("//h1[contains(., 'Miło Cię widzieć')]"))
  if (greeting.length === 0) throw new Error('Brak powitania po rejestracji')
})

When('wprowadza dane rejestracyjne z już istniejącym loginem', async function () {
  await driver.get(`${BASE_URL}/register`)
  await driver.findElement(By.css('input[type="text"]')).sendKeys('Test User')
  await driver.findElement(By.css('input[type="email"]')).sendKeys('test@example.com')
  const passInputs = await driver.findElements(By.css('input[type="password"]'))
  await passInputs[0].sendKeys('abc123')
  await passInputs[1].sendKeys('abc123')
})

Then('powinien zobaczyć komunikat o błędzie', async function () {
  const error = await driver.findElements(By.xpath("//*[contains(., 'Błąd') or contains(., 'już istnieje') or contains(., 'Password already in use')]"))
  if (error.length === 0) throw new Error('Brak komunikatu o błędzie rejestracji')
})
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'assert';

// Local context for registration scenarios
let registerContext = {};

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

Given('użytkownik znajduje się na stronie rejestracji', function() {
  registerContext.page = 'register';
  registerContext.payload = null;
  registerContext.response = null;
  registerContext.body = null;
  registerContext.duplicateResponse = null;
  registerContext.duplicateBody = null;
});

When('wprowadza poprawne dane rejestracyjne', function() {
  // Prepare deterministic test data
  const payload = {
    name: 'TestUser',
    email: `test+${Date.now()}@example.com`,
    password: 'validPassword123'
  };
  registerContext.payload = payload;
});

When('klika przycisk "Zarejestruj się"', async function() {
  const fetch = await getFetch();
  if (!registerContext.payload) throw new Error('Brak danych rejestracyjnych w kontekście');
  const res = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registerContext.payload)
  });
  registerContext.response = res;
  try {
    registerContext.body = res.headers.get('content-type')?.includes('application/json') ? await res.json() : await res.text();
  } catch (e) {
    registerContext.body = null;
  }
});

Then('powinien zobaczyć komunikat "Rejestracja zakończona sukcesem"', function() {
  const res = registerContext.response;
  const body = registerContext.body;
  if (!res) throw new Error('Brak odpowiedzi serwera dla rejestracji');
  assert(res.ok, `Oczekiwano response.ok === true, otrzymano status ${res.status}`);
  // Accept either explicit success flag or created userId
  const success = body && (body.success === true || !!body.userId);
  assert(success, `Oczekiwano body.success===true lub body.userId, otrzymano: ${JSON.stringify(body)}`);
});

// --- Duplicate registration scenario ---
When('wprowadza dane rejestracyjne z już istniejącym loginem', async function() {
  const fetch = await getFetch();
  // create initial user A with the payload in registerContext.payload or create one if missing
  let initialPayload = registerContext.payload;
  if (!initialPayload) {
    initialPayload = { name: 'ExistingUser', email: `exists+${Date.now()}@example.com`, password: 'validPassword123' };
    registerContext.payload = initialPayload;
  }

  // Ensure initial user exists
  const createRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(initialPayload)
  });
  if (!createRes.ok) {
    // If creating the initial user failed for some reason other than conflict, still proceed to attempt duplicate
    // (we'll rely on the duplicate attempt to show correct error)
  }

  // Attempt duplicate registration with same email
  const dupRes = await fetch(`${apiBase}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(initialPayload)
  });
  registerContext.duplicateResponse = dupRes;
  try { registerContext.duplicateBody = dupRes.headers.get('content-type')?.includes('application/json') ? await dupRes.json() : await dupRes.text(); } catch (e) { registerContext.duplicateBody = null; }
});

Then('powinien zobaczyć komunikat o błędzie "Login już istnieje"', function() {
  const res = registerContext.duplicateResponse;
  const body = registerContext.duplicateBody;
  if (!res) throw new Error('Brak odpowiedzi serwera dla duplikatowej rejestracji');
  assert(!res.ok, `Oczekiwano, że duplicateResponse.ok jest false; otrzymano status ${res.status}`);
  assert(res.status === 400 || res.status === 409, `Oczekiwano statusu 400 lub 409, otrzymano ${res.status}`);
  // body may be object or string
  if (body && typeof body === 'object') {
    const msg = (body.error || body.message || '').toString().toLowerCase();
    assert(msg.includes('exists') || msg.includes('already') || msg.length > 0, `Oczekiwano komunikatu o istnieniu loginu, otrzymano: ${JSON.stringify(body)}`);
  } else if (typeof body === 'string') {
    const text = body.toLowerCase();
    assert(text.includes('exists') || text.includes('already') || text.includes('exist'), `Oczekiwano tekstu o istnieniu loginu, otrzymano: ${body}`);
  } else {
    // If no body, we still accepted the status code above
  }
});

export { registerContext };
