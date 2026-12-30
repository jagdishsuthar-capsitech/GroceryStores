export interface StoreOwner {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  role?: string;
  createdAt: string;
}

export interface CreateStoreOwnerRequest {
  name: string;
  email: string;
  password: string;
}

export interface StoreOwnerFormValues {
  name: string;
  email: string;
  password?: string;
}
