import http from 'k6/http';
import { check, sleep } from 'k6';

const LOGIN_EMAIL = 'alice@example.com';   // <- dopasuj do seeda
const LOGIN_PASS = 'password1';      // <- dopasuj do seeda
const API_HOST = 'http://localhost:3000'; // lub http://host.docker.internal:3000 w Dockerze

export const options = {
  vus: 50,
  duration: '30s',
  thresholds: {
    'http_req_duration': ['p(95)<5000'],
    'http_req_failed': ['rate<0.05'],
  },
};

export function setup() {
  const url = `${API_HOST}/auth/login`;
  const payload = JSON.stringify({ email: LOGIN_EMAIL, password: LOGIN_PASS });
  const params = { headers: { 'Content-Type': 'application/json' } };
  const res = http.post(url, payload, params);

  check(res, { 'login ok': (r) => r.status === 200 || r.status === 201 });
  if (!(res.status === 200 || res.status === 201)) {
    console.error('Login failed', res.status, res.body);
    return { token: null };
  }

  // adjust key name if different (e.g. res.json('accessToken'))
  const token = res.json('accessToken') || res.json('access_token') || res.json('token') || res.json().accessToken;
  return { token };
}

export default function (data) {
  if (!data.token) {
    // jeśli nie ma tokena, nic nie rób (unikniemy masy błędów)
    return;
  }

  const url = `${API_HOST}/courses`;
  const payload = JSON.stringify({
    name: 'Overload course ' + Math.random().toString(36).slice(2),
    access: 'public',
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${data.token}`,
    },
  };

  const res = http.post(url, payload, params);
  check(res, { 'status is 201 or 200': (r) => r.status === 201 || r.status === 200 });
  sleep(0.1);
}
