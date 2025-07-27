export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  ADMIN = "admin",
  MANAGER = "manager", 
  CASHIER = "cashier",
  WAITER = "waiter"
}

export interface AuthSession {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
}

export interface LoginCredentials {
  email: string;
  pin?: string;
}
