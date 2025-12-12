import axios from 'axios';

const base = import.meta.env.VITE_API_BASE_URL || '/api';

export const register = async ({ name, email, password }) => {
  try {
    const res = await axios.post(`${base}/register`, { name, email, password });
    const data = res.data;
    if (!data || !data.token) throw new Error('Brak tokenu w odpowiedzi');

    window.localStorage.setItem('token', data.token);
    const user = { id: data.userId, name: data.name, email: data.email, token: data.token };
    window.localStorage.setItem('OpenKnowUser', JSON.stringify(user));

    return user;
  } catch (err) {
    const msg = err?.response?.data?.error || err?.message || 'Błąd rejestracji';
    throw new Error(msg);
  }
};

export default { register };
