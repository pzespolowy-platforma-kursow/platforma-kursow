import axios from 'axios';
import { courses as mockCourses } from '../data';

const base = import.meta.env.VITE_API_BASE_URL || '/api';
const useMock = import.meta.env.VITE_USE_MOCK === 'true';

function authHeaders() {
    const token = window.localStorage.getItem('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
}

function mapCourseForUI(c) {
    // Ensure fields required by components exist with safe defaults
    return {
        id: c.id,
        title: c.title || c.Name || 'Kurs',
        href: c.href || '#',
        description: c.description || '',
        date: c.date || '',
        datetime: c.datetime || '',
        category: c.category || { title: 'public', href: '#' },
        author: c.author || { name: 'Autor', role: 'Autor', href: '#', imageUrl: 'src/assets/Profile_avatar_placeholder_large.png' },
        membersCount: typeof c.membersCount === 'number' ? c.membersCount : 0,
        tags: Array.isArray(c.tags) ? c.tags : ['#course'],
    };
}

const getAllCourses = async (userId) => {
    if (useMock) return mockCourses.map(mapCourseForUI);
    const url = `${base}/courses`;
    const res = await axios.get(url, { headers: authHeaders() });
    const data = res.data;
    return Array.isArray(data) ? data.map(mapCourseForUI) : [];
};

const getUserCourses = async (userId) => {
    if (useMock) return mockCourses.map(mapCourseForUI);
    const url = `${base}/users/${userId}/courses`;
    const res = await axios.get(url, { headers: authHeaders() });
    const data = res.data;
    return Array.isArray(data) ? data.map(mapCourseForUI) : [];
};

const getCourseById = async (id) => {
    if (useMock) {
        const found = mockCourses.find(c => c.id === Number(id));
        return found ? mapCourseForUI(found) : null;
    }
    const url = `${base}/courses/${id}`;
    const res = await axios.get(url, { headers: authHeaders() });
    return res.data ? mapCourseForUI(res.data) : null;
};

export default { getAllCourses, getUserCourses, getCourseById };