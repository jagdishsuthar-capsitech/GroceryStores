import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5249/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const storedAuth = sessionStorage.getItem("groceryappy-auth");

  if (storedAuth) {
    try {
      const auth = JSON.parse(storedAuth);

      if (auth.token) {
        config.headers.Authorization = `Bearer ${auth.token}`;
      }
    } catch {
      sessionStorage.removeItem("groceryappy-auth");
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      sessionStorage.getItem("groceryappy-auth")
    ) {
      sessionStorage.removeItem("groceryappy-auth");
      window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);

export default api;