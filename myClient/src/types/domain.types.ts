import type { Role } from "./common.types";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface Store {
  id: string;
  name: string;
  location: string;
  phone: string;
  imageUrl?: string | null;
  ownerId: string;
  isActive: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  storeId: string;
  productId: string;
  price: number;
  stock: number;
  updatedAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalProducts: number;
  totalInventoryItems: number;
  activeStores: number;
  lowStockItems: number;
  outOfStockItems: number;
  inventoryValue: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  imageUrl?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  storeId: string;
  storeName: string;
  deliveryAddress: string;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt: string;
}
