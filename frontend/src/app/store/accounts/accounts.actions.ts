import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Account, Currency } from '../../models/banking.models';

export const AccountsActions = createActionGroup({
  source: 'Accounts',
  events: {
    'Load Accounts': props<{ userId: number }>(),
    'Load Accounts Success': props<{ accounts: Account[] }>(),
    'Load Accounts Failure': props<{ error: string }>(),

    'Load Account': props<{ accountId: number }>(),
    'Load Account Success': props<{ account: Account }>(),
    'Load Account Failure': props<{ error: string }>(),

    'Create Account': props<{ userId: number; currency: Currency }>(),
    'Create Account Success': props<{ account: Account }>(),
    'Create Account Failure': props<{ error: string }>(),

    'Deposit': props<{ accountId: number; amount: number; description?: string }>(),
    'Debit': props<{ accountId: number; amount: number; description?: string }>(),
    'Exchange': props<{ accountId: number; targetAccountId: number; amount: number }>(),
    'Operation Success': props<{ accountId: number }>(),
    'Operation Failure': props<{ error: string }>(),

    'Clear Selected Account': emptyProps(),
  },
});
