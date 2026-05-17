import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

const getToken = () => JSON.parse(window.localStorage.getItem("OpenKnowUser"))?.accessToken;

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
