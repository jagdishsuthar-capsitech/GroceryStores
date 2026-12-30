export type Role = "Admin" | "StoreOwner" | "Customer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
}

export interface SelectOption {
  label: string;
  value: string;
}
