import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Currency, User } from '../../models/banking.models';

export const UsersActions = createActionGroup({
  source: 'Users',
  events: {
    'Load Users': emptyProps(),
    'Load Users Success': props<{ users: User[] }>(),
    'Load Users Failure': props<{ error: string }>(),
    'Select User': props<{ userId: number }>(),

    'Register User': props<{ firstName: string; lastName: string; currency: Currency }>(),
    'Register User Success': props<{ user: User }>(),
    'Register User Failure': props<{ error: string }>(),
  },
});
