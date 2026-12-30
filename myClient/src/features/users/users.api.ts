import api from "../../api/axios";
import type { ApiResponse } from "../../api/api.types";
import type { StoreOwner, CreateStoreOwnerRequest } from "./user.types";

export const usersApi = {
  getStoreOwners: async (): Promise<StoreOwner[]> => {
    const response = await api.get<ApiResponse<StoreOwner[]>>("/user");
    const users = response.data.result;
    return users.filter((user) => user.role?.replace(/[\s_-]/g, "").toLowerCase() === "storeowner");
  },

  createStoreOwner: async (data: CreateStoreOwnerRequest): Promise<void> => {
    await api.post("/user/store-owner", data);
  },

  updateStoreOwner: async (id: string, data: { name: string; email: string }): Promise<void> => {
    await api.put(`/user/${id}`, data);
  },

  setStoreOwnerActive: async (id: string, isActive: boolean): Promise<void> => {
    await api.patch(`/user/${id}/status`, null, { params: { isActive } });
  },
};
