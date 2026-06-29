import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Transaction } from '../../models/banking.models';
import { TransactionsActions } from './transactions.actions';

export const TRANSACTIONS_PAGE_SIZE = 20;

export interface TransactionsState {
  accountId: number | null;
  items: Transaction[];
  page: number;
  last: boolean;
  totalElements: number;
  loading: boolean;
  error: string | null;

  selectedTransaction: Transaction | null;
  selectedLoading: boolean;
  selectedError: string | null;
}

const initialState: TransactionsState = {
  accountId: null,
  items: [],
  page: 0,
  last: false,
  totalElements: 0,
  loading: false,
  error: null,

  selectedTransaction: null,
  selectedLoading: false,
  selectedError: null,
};

export const transactionsFeature = createFeature({
  name: 'transactions',
  reducer: createReducer(
    initialState,
    on(TransactionsActions.loadTransactions, (state, { accountId }) => ({
      ...state,
      accountId,
      items: [],
      page: 0,
      last: false,
      totalElements: 0,
      loading: true,
      error: null,
    })),
    on(TransactionsActions.loadMoreTransactions, (state) => ({ ...state, loading: true })),
    on(TransactionsActions.loadTransactionsPageSuccess, (state, { page, append }) => ({
      ...state,
      items: append ? [...state.items, ...page.content] : page.content,
      page: page.page,
      last: page.last,
      totalElements: page.totalElements,
      loading: false,
    })),
    on(TransactionsActions.loadTransactionsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(TransactionsActions.loadTransaction, (state) => ({
      ...state,
      selectedTransaction: null,
      selectedLoading: true,
      selectedError: null,
    })),
    on(TransactionsActions.loadTransactionSuccess, (state, { transaction }) => ({
      ...state,
      selectedTransaction: transaction,
      selectedLoading: false,
    })),
    on(TransactionsActions.loadTransactionFailure, (state, { error }) => ({
      ...state,
      selectedLoading: false,
      selectedError: error,
    })),
  ),
});

export const {
  name: transactionsFeatureKey,
  reducer: transactionsReducer,
  selectAccountId: selectTransactionsAccountId,
  selectItems: selectTransactions,
  selectPage: selectTransactionsPage,
  selectLast: selectTransactionsLast,
  selectTotalElements: selectTransactionsTotal,
  selectLoading: selectTransactionsLoading,
  selectError: selectTransactionsError,
  selectSelectedTransaction,
  selectSelectedLoading: selectSelectedTransactionLoading,
  selectSelectedError: selectSelectedTransactionError,
} = transactionsFeature;

export const selectCanLoadMore = createSelector(
  selectTransactionsLast,
  selectTransactionsLoading,
  (last, loading) => !last && !loading,
);

// Balance time-series for the chart (oldest -> newest).
export const selectBalanceSeries = createSelector(selectTransactions, (items) =>
  [...items]
    .sort((a, b) => new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime())
    .map((t) => ({ x: t.occurredAt, y: t.balanceAfter })),
);
