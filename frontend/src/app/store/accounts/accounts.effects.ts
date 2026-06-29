import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of, switchMap } from 'rxjs';
import { BankingApiService } from '../../services/banking-api.service';
import { toErrorMessage } from '../error.util';
import { TransactionsActions } from '../transactions/transactions.actions';
import { UsersActions } from '../users/users.actions';
import { AccountsActions } from './accounts.actions';

// When a user is selected, (re)load their accounts.
export const loadAccountsOnUserSelect$ = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(UsersActions.selectUser),
      map(({ userId }) => AccountsActions.loadAccounts({ userId })),
    ),
  { functional: true },
);

export const loadAccounts$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(AccountsActions.loadAccounts),
      switchMap(({ userId }) =>
        api.getAccountsForUser(userId).pipe(
          map((accounts) => AccountsActions.loadAccountsSuccess({ accounts })),
          catchError((error) =>
            of(AccountsActions.loadAccountsFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const loadAccount$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(AccountsActions.loadAccount),
      switchMap(({ accountId }) =>
        api.getAccount(accountId).pipe(
          map((account) => AccountsActions.loadAccountSuccess({ account })),
          catchError((error) =>
            of(AccountsActions.loadAccountFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const createAccount$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(AccountsActions.createAccount),
      switchMap(({ userId, currency }) =>
        api.createAccount(userId, currency).pipe(
          map((account) => AccountsActions.createAccountSuccess({ account })),
          catchError((error) =>
            of(AccountsActions.createAccountFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const deposit$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(AccountsActions.deposit),
      mergeMap(({ accountId, amount, description }) =>
        api.deposit(accountId, amount, description).pipe(
          map(() => AccountsActions.operationSuccess({ accountId })),
          catchError((error) =>
            of(AccountsActions.operationFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const debit$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(AccountsActions.debit),
      mergeMap(({ accountId, amount, description }) =>
        api.debit(accountId, amount, description).pipe(
          map(() => AccountsActions.operationSuccess({ accountId })),
          catchError((error) =>
            of(AccountsActions.operationFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const exchange$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(AccountsActions.exchange),
      mergeMap(({ accountId, targetAccountId, amount }) =>
        api.exchange(accountId, targetAccountId, amount).pipe(
          map(() => AccountsActions.operationSuccess({ accountId })),
          catchError((error) =>
            of(AccountsActions.operationFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

// After any money operation, refresh the affected account and its transactions.
export const refreshAfterOperation$ = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(AccountsActions.operationSuccess),
      mergeMap(({ accountId }) => [
        AccountsActions.loadAccount({ accountId }),
        TransactionsActions.loadTransactions({ accountId }),
      ]),
    ),
  { functional: true },
);
