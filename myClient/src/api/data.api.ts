import axios from "axios";
import api from "./axios";
import type { ApiResponse, PagedResult } from "./api.types";
import type {
  DashboardStats,
  InventoryItem,
  Order,
  Product,
  Store,
  User,
} from "../types/domain.types";

export const apiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const responseMessage = (error.response?.data as { message?: unknown } | undefined)?.message;
    if (typeof responseMessage === "string" && responseMessage.trim()) {
      return responseMessage;
    }
    return error.message || "The request could not be completed.";
  }

  return error instanceof Error ? error.message : "The request could not be completed.";
};

const getPagedResult = async <T>(
  path: string,
  includeInactive = false,
  pageSize = 100,
): Promise<PagedResult<T>> => {
  const response = await api.get<ApiResponse<PagedResult<T>>>(path, {
    params: { pageNumber: 1, pageSize, includeInactive },
  });
  return response.data.result;
};

const getPagedItems = async <T>(path: string, includeInactive = false): Promise<T[]> => {
  const items: T[] = [];
  let pageNumber = 1;
  let totalRecords = Number.POSITIVE_INFINITY;

  while (items.length < totalRecords) {
    const response = await api.get<ApiResponse<PagedResult<T>>>(path, {
      params: { pageNumber, pageSize: 100, includeInactive },
    });
    const page = response.data.result;
    if (page.items.length === 0) break;
    items.push(...page.items);
    totalRecords = page.totalRecords;
    pageNumber += 1;
  }

  return items;
};

export const dataApi = {
  dashboard: async (): Promise<DashboardStats> =>
    (await api.get<ApiResponse<DashboardStats>>("/dashboard")).data.result,

  users: async (): Promise<User[]> =>
    (await api.get<ApiResponse<User[]>>("/user")).data.result,
  createStoreOwner: async (payload: { name: string; email: string; password: string }) =>
    api.post("/user/store-owner", payload),
  updateUser: async (id: string, payload: { name: string; email: string }) =>
    api.put(`/user/${id}`, payload),
  setUserActive: async (id: string, isActive: boolean) =>
    api.patch(`/user/${id}/status`, null, { params: { isActive } }),

  products: async (includeInactive = false): Promise<Product[]> =>
    getPagedItems<Product>("/product", includeInactive),
  productCount: async (): Promise<number> =>
    (await getPagedResult<Product>("/product", false, 1)).totalRecords,
  createProduct: async (payload: {
    name: string;
    category: string;
    description: string;
    imageUrl?: string;
  }) => api.post("/product", payload),
  updateProduct: async (
    id: string,
    payload: { name: string; category: string; description: string; imageUrl?: string },
  ) => api.put(`/product/${id}`, payload),
  setProductActive: async (id: string, isActive: boolean) =>
    api.patch(`/product/${id}/status`, null, { params: { isActive } }),

  stores: async (includeInactive = false): Promise<Store[]> =>
    getPagedItems<Store>("/store", includeInactive),
  myStores: async (): Promise<Store[]> =>
    (await api.get<ApiResponse<Store[]>>("/store/my-stores")).data.result,
  shoppingStores: async (): Promise<Store[]> =>
    getPagedItems<Store>("/store/shopping"),
  createStore: async (
    payload: { name: string; location: string; phone: string; imageUrl?: string },
    ownerId: string,
  ) => api.post("/store", payload, { params: { ownerId } }),
  updateStore: async (
    id: string,
    payload: { name: string; location: string; phone: string; imageUrl?: string },
  ) => api.put(`/store/${id}`, payload),
  setStoreActive: async (id: string, isActive: boolean) =>
    api.patch(`/store/${id}/status`, null, { params: { isActive } }),

  inventory: async (storeId: string): Promise<InventoryItem[]> =>
    (await api.get<ApiResponse<InventoryItem[]>>(`/inventory/store/${storeId}`)).data.result,
  shoppingInventory: async (storeId: string): Promise<InventoryItem[]> =>
    (await api.get<ApiResponse<InventoryItem[]>>(`/inventory/shopping/store/${storeId}`)).data.result,
  createInventory: async (payload: {
    storeId: string;
    productId: string;
    price: number;
    stock: number;
  }) => api.post("/inventory", payload),
  updateInventory: async (id: string, payload: { price: number; stock: number }) =>
    api.put(`/inventory/${id}`, payload),
  deleteInventory: async (id: string) => api.delete(`/inventory/${id}`),

  checkout: async (payload: {
    storeId: string;
    deliveryAddress: string;
    items: { inventoryId: string; quantity: number }[];
  }): Promise<Order> =>
    (await api.post<ApiResponse<Order>>("/order/checkout", payload)).data.result,
  myOrders: async (): Promise<Order[]> =>
    (await api.get<ApiResponse<Order[]>>("/order/mine")).data.result,
  allOrders: async (): Promise<Order[]> =>
    (await api.get<ApiResponse<Order[]>>("/order")).data.result,
};
