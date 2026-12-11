export type UserRole = 'admin' | 'staff' | 'user';
export type AdminTab = 'transactions' | 'webhook' | 'account';
export type TransactionStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  success: boolean;
  message?: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface Transaction {
  id: string;
  userId: string;
  referenceCode: string;
  amount: number | string;
  currency: string;
  status: TransactionStatus;
  notes: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTransactionPayload {
  referenceCode: string;
  amount: number;
  currency?: string;
  notes?: string;
}

export interface TransactionResult {
  data: Transaction;
  replayed: boolean;
}

export interface WebhookCallbackPayload {
  referenceCode: string;
  status: 'PAID' | 'FAILED';
}

export interface WebhookCallbackResult {
  data: Transaction;
  replayed: boolean;
  timestamp: string;
  signature: string;
  idempotencyKey: string;
}