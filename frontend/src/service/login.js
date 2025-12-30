import api from "./api";

const login = async ({ username, password }) => {
  const response = await api.post("/auth/login", {
    email: username,
    password,
  });
  return response.data;
};

const getMe = async (token) => {
  return api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then(res => res.data);
};


export default { login, getMe };
