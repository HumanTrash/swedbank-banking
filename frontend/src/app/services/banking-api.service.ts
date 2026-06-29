import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Account,
  Currency,
  PageResponse,
  Transaction,
  User,
} from '../models/banking.models';

@Injectable({ providedIn: 'root' })
export class BankingApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.base}/users`);
  }

  createUser(firstName: string, lastName: string): Observable<User> {
    return this.http.post<User>(`${this.base}/users`, { firstName, lastName });
  }

  getAccountsForUser(userId: number): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.base}/users/${userId}/accounts`);
  }

  createAccount(userId: number, currency: Currency): Observable<Account> {
    return this.http.post<Account>(`${this.base}/users/${userId}/accounts`, { currency });
  }

  getAccount(accountId: number): Observable<Account> {
    return this.http.get<Account>(`${this.base}/accounts/${accountId}`);
  }

  getTransactions(accountId: number, page: number, size: number): Observable<PageResponse<Transaction>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Transaction>>(
      `${this.base}/accounts/${accountId}/transactions`,
      { params },
    );
  }

  getTransaction(transactionId: number): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.base}/transactions/${transactionId}`);
  }

  deposit(accountId: number, amount: number, description?: string): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.base}/accounts/${accountId}/deposit`, {
      amount,
      description,
    });
  }

  debit(accountId: number, amount: number, description?: string): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.base}/accounts/${accountId}/debit`, {
      amount,
      description,
    });
  }

  exchange(accountId: number, targetAccountId: number, amount: number): Observable<unknown> {
    return this.http.post(`${this.base}/accounts/${accountId}/exchange`, {
      targetAccountId,
      amount,
    });
  }

  getExchangeRates(): Observable<Record<Currency, number>> {
    return this.http.get<Record<Currency, number>>(`${this.base}/meta/exchange-rates`);
  }
}
