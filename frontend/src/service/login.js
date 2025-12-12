import axios from 'axios';

const base = import.meta.env.VITE_API_BASE_URL || '/api';

const login = async ({ username, password }) => {
    try {
        const payload = { email: username, password };
        const res = await axios.post(`${base}/login`, payload);
        const data = res.data;
        if (!data || !data.token) throw new Error('Brak tokenu w odpowiedzi');

        // Store token and user in localStorage using existing keys
        window.localStorage.setItem('token', data.token);
        const user = { id: data.userId, name: data.name, email: data.email, token: data.token };
        window.localStorage.setItem('OpenKnowUser', JSON.stringify(user));

        return user;
    } catch (err) {
        const msg = err?.response?.data?.error || err?.message || 'Błąd logowania';
        throw new Error(msg);
    }
};

export default { login };