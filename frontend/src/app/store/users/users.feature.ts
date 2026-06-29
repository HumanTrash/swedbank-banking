import { createFeature, createReducer, on } from '@ngrx/store';
import { User } from '../../models/banking.models';
import { UsersActions } from './users.actions';

export interface UsersState {
  users: User[];
  currentUserId: number | null;
  loading: boolean;
  error: string | null;
  registering: boolean;
  registerError: string | null;
}

const initialState: UsersState = {
  users: [],
  currentUserId: null,
  loading: false,
  error: null,
  registering: false,
  registerError: null,
};

export const usersFeature = createFeature({
  name: 'users',
  reducer: createReducer(
    initialState,
    on(UsersActions.loadUsers, (state) => ({ ...state, loading: true, error: null })),
    on(UsersActions.loadUsersSuccess, (state, { users }) => ({
      ...state,
      users,
      loading: false,
      currentUserId: state.currentUserId ?? (users.length ? users[0].id : null),
    })),
    on(UsersActions.loadUsersFailure, (state, { error }) => ({ ...state, loading: false, error })),
    on(UsersActions.selectUser, (state, { userId }) => ({ ...state, currentUserId: userId })),

    on(UsersActions.registerUser, (state) => ({
      ...state,
      registering: true,
      registerError: null,
    })),
    on(UsersActions.registerUserSuccess, (state, { user }) => ({
      ...state,
      users: [...state.users, user],
      registering: false,
    })),
    on(UsersActions.registerUserFailure, (state, { error }) => ({
      ...state,
      registering: false,
      registerError: error,
    })),
  ),
});

export const {
  name: usersFeatureKey,
  reducer: usersReducer,
  selectUsers,
  selectCurrentUserId,
  selectLoading: selectUsersLoading,
  selectError: selectUsersError,
  selectRegistering: selectUsersRegistering,
  selectRegisterError: selectUsersRegisterError,
} = usersFeature;
