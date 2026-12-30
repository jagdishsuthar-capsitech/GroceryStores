import type { Role } from "../../types/common.types";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
  expiresAt: string;
}
