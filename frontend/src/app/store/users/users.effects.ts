import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, filter, map, of, switchMap } from 'rxjs';
import { BankingApiService } from '../../services/banking-api.service';
import { toErrorMessage } from '../error.util';
import { UsersActions } from './users.actions';

export const loadUsers$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(UsersActions.loadUsers),
      switchMap(() =>
        api.getUsers().pipe(
          map((users) => UsersActions.loadUsersSuccess({ users })),
          catchError((error) => of(UsersActions.loadUsersFailure({ error: toErrorMessage(error) }))),
        ),
      ),
    ),
  { functional: true },
);

// After users load, auto-select the first one (so the header has a default).
export const selectFirstUser$ = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(UsersActions.loadUsersSuccess),
      filter(({ users }) => users.length > 0),
      map(({ users }) => UsersActions.selectUser({ userId: users[0].id })),
    ),
  { functional: true },
);

// Register = create the user, then open their first account in the chosen currency.
export const registerUser$ = createEffect(
  (actions$ = inject(Actions), api = inject(BankingApiService)) =>
    actions$.pipe(
      ofType(UsersActions.registerUser),
      switchMap(({ firstName, lastName, currency }) =>
        api.createUser(firstName, lastName).pipe(
          switchMap((user) =>
            api.createAccount(user.id, currency).pipe(
              map(() => UsersActions.registerUserSuccess({ user })),
            ),
          ),
          catchError((error) =>
            of(UsersActions.registerUserFailure({ error: toErrorMessage(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);

// Once registered, make the new user the current user (which loads their accounts).
export const selectRegisteredUser$ = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(UsersActions.registerUserSuccess),
      map(({ user }) => UsersActions.selectUser({ userId: user.id })),
    ),
  { functional: true },
);
