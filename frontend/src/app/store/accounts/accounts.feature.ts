import { createFeature, createReducer, on } from '@ngrx/store';
import { Account } from '../../models/banking.models';
import { AccountsActions } from './accounts.actions';

export interface AccountsState {
  accounts: Account[];
  selectedAccount: Account | null;
  loading: boolean;
  error: string | null;
  operationPending: boolean;
  operationError: string | null;
}

const initialState: AccountsState = {
  accounts: [],
  selectedAccount: null,
  loading: false,
  error: null,
  operationPending: false,
  operationError: null,
};

export const accountsFeature = createFeature({
  name: 'accounts',
  reducer: createReducer(
    initialState,
    on(AccountsActions.loadAccounts, (state) => ({ ...state, loading: true, error: null })),
    on(AccountsActions.loadAccountsSuccess, (state, { accounts }) => ({
      ...state,
      accounts,
      loading: false,
    })),
    on(AccountsActions.loadAccountsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(AccountsActions.loadAccount, (state) => ({ ...state, loading: true, error: null })),
    on(AccountsActions.loadAccountSuccess, (state, { account }) => ({
      ...state,
      selectedAccount: account,
      loading: false,
    })),
    on(AccountsActions.loadAccountFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(AccountsActions.createAccountSuccess, (state, { account }) => ({
      ...state,
      accounts: [...state.accounts, account],
    })),

    on(
      AccountsActions.deposit,
      AccountsActions.debit,
      AccountsActions.exchange,
      (state) => ({ ...state, operationPending: true, operationError: null }),
    ),
    on(AccountsActions.operationSuccess, (state) => ({ ...state, operationPending: false })),
    on(AccountsActions.operationFailure, (state, { error }) => ({
      ...state,
      operationPending: false,
      operationError: error,
    })),

    on(AccountsActions.clearSelectedAccount, (state) => ({ ...state, selectedAccount: null })),
  ),
});

export const {
  name: accountsFeatureKey,
  reducer: accountsReducer,
  selectAccounts,
  selectSelectedAccount,
  selectLoading: selectAccountsLoading,
  selectError: selectAccountsError,
  selectOperationPending: selectAccountOperationPending,
  selectOperationError: selectAccountOperationError,
} = accountsFeature;
