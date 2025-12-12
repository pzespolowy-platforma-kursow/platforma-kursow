import axios from 'axios';

const base = import.meta.env.VITE_API_BASE_URL || '/api';
const useMock = import.meta.env.VITE_USE_MOCK === 'true';

function authHeaders() {
  const token = window.localStorage.getItem('token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function getCourseMaterials(courseId) {
  if (useMock) return [];
  const url = `${base}/courses/${courseId}/materials`;
  const res = await axios.get(url, { headers: authHeaders() });
  return Array.isArray(res.data) ? res.data : [];
}

export async function enrollInCourse(courseId, userId) {
  if (useMock) return { ok: true, enrolled: true };
  const url = `${base}/courses/${courseId}/enroll`;
  const res = await axios.post(url, { userId }, { headers: authHeaders() });
  return res.data;
}

export async function unenrollFromCourse(courseId, userId) {
  if (useMock) return { success: true, enrolled: false };
  const url = `${base}/courses/${courseId}/unenroll`;
  const res = await axios.post(url, { userId }, { headers: authHeaders() });
  return res.data;
}

export async function setCheckpoint(courseId, points, userId) {
  if (useMock) return { ok: true, courseId, points };
  const url = `${base}/courses/${courseId}/checkpoint`;
  const res = await axios.post(url, { points, userId }, { headers: authHeaders() });
  return res.data;
}

export async function completeCourse(courseId, userId) {
  if (useMock) return { success: true, completed: true };
  const url = `${base}/courses/${courseId}/complete`;
  const res = await axios.post(url, { userId }, { headers: authHeaders() });
  return res.data;
}

export async function getCourseProgress(courseId, userId) {
  if (useMock) return { courseId, points: 0, completed: false };
  const url = `${base}/courses/${courseId}/progress`;
  const res = await axios.get(url, { headers: authHeaders(), params: { userId } });
  return res.data;
}

export async function completeMaterial(courseId, materialId, userId) {
  if (useMock) return { userId, courseId, materialsTotal: 0, materialsCompleted: 0, progressPercent: 0 };
  const url = `${base}/courses/${courseId}/materials/${materialId}/complete`;
  const res = await axios.post(url, { userId }, { headers: authHeaders() });
  return res.data;
}

export async function getUserProgress(userId) {
  if (useMock) return [];
  const url = `${base}/users/${userId}/progress`;
  const res = await axios.get(url, { headers: authHeaders() });
  return Array.isArray(res.data) ? res.data : [];
}
