import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { PageResponse, Transaction } from '../../models/banking.models';

export const TransactionsActions = createActionGroup({
  source: 'Transactions',
  events: {
    // List with infinite scroll
    'Load Transactions': props<{ accountId: number }>(),
    'Load More Transactions': emptyProps(),
    'Load Transactions Page Success': props<{ page: PageResponse<Transaction>; append: boolean }>(),
    'Load Transactions Failure': props<{ error: string }>(),

    // Single transaction (overview page)
    'Load Transaction': props<{ transactionId: number }>(),
    'Load Transaction Success': props<{ transaction: Transaction }>(),
    'Load Transaction Failure': props<{ error: string }>(),
  },
});
