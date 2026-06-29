export type Currency = 'EUR' | 'USD' | 'SEK' | 'GBP' | 'VND';

export type TransactionType = 'DEPOSIT' | 'DEBIT' | 'EXCHANGE_IN' | 'EXCHANGE_OUT';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  name: string;
}

export interface Account {
  id: number;
  userId: number;
  currency: Currency;
  balance: number;
  createdAt: string;
}

export interface Transaction {
  id: number;
  accountId: number;
  type: TransactionType;
  amount: number;
  currency: Currency;
  balanceAfter: number;
  occurredAt: string;
  description?: string;
  relatedAccountId?: number | null;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
