import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { EMPTY, catchError, map, of, switchMap, withLatestFrom } from 'rxjs';
import { BankingApiService } from '../../services/banking-api.service';
import { toErrorMessage } from '../error.util';
import { TransactionsActions } from './transactions.actions';
import {
  TRANSACTIONS_PAGE_SIZE,
  selectTransactionsAccountId,
  selectTransactionsPage,
} from './transactions.feature';

export const loadTransactions$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(TransactionsActions.loadTransactions),
      switchMap(({ accountId }) =>
        api.getTransactions(accountId, 0, TRANSACTIONS_PAGE_SIZE).pipe(
          map((page) => TransactionsActions.loadTransactionsPageSuccess({ page, append: false })),
          catchError((error) =>
            of(TransactionsActions.loadTransactionsFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const loadMoreTransactions$ = createEffect(
  (actions$ = inject(Actions), store = inject(Store), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(TransactionsActions.loadMoreTransactions),
      withLatestFrom(
        store.select(selectTransactionsAccountId),
        store.select(selectTransactionsPage),
      ),
      switchMap(([, accountId, page]) => {
        if (accountId == null) {
          return EMPTY;
        }
        return api.getTransactions(accountId, page + 1, TRANSACTIONS_PAGE_SIZE).pipe(
          map((next) => TransactionsActions.loadTransactionsPageSuccess({ page: next, append: true })),
          catchError((error) =>
            of(TransactionsActions.loadTransactionsFailure({ error: toErrorMessage(error) })),
          ),
        );
      }),
    ),
  { functional: true },
);

export const loadTransaction$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(TransactionsActions.loadTransaction),
      switchMap(({ transactionId }) =>
        api.getTransaction(transactionId).pipe(
          map((transaction) => TransactionsActions.loadTransactionSuccess({ transaction })),
          catchError((error) =>
            of(TransactionsActions.loadTransactionFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);
