import api from "../../api/axios";
import type { LoginRequest, LoginResult, RegisterRequest } from "./auth.types";

export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResult> => {
    const response = await api.post("/auth/login", data);
    return response.data.result;
  },

  register: async (data: RegisterRequest) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },
};
