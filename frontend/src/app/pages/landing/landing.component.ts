import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Currency } from '../../models/banking.models';
import { UsersActions } from '../../store/users/users.actions';
import {
  selectUsers,
  selectUsersRegisterError,
  selectUsersRegistering,
} from '../../store/users/users.feature';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly destroyRef = inject(DestroyRef);

  readonly currencies: Currency[] = ['EUR', 'USD', 'SEK', 'GBP', 'VND'];

  readonly users$ = this.store.select(selectUsers);
  readonly registering$ = this.store.select(selectUsersRegistering);
  readonly registerError$ = this.store.select(selectUsersRegisterError);

  selectedUserId: number | null = null;

  firstName = '';
  lastName = '';
  currency: Currency = 'EUR';

  ngOnInit(): void {
    this.store.dispatch(UsersActions.loadUsers());

    // Default the dropdown to the first available user.
    this.users$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((users) => {
      if (this.selectedUserId == null && users.length > 0) {
        this.selectedUserId = users[0].id;
      }
    });

    // Navigate once a newly registered user has been created.
    this.actions$
      .pipe(ofType(UsersActions.registerUserSuccess), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.router.navigate(['/accounts']));
  }

  continueAsExisting(): void {
    if (this.selectedUserId == null) {
      return;
    }
    this.store.dispatch(UsersActions.selectUser({ userId: this.selectedUserId }));
    this.router.navigate(['/accounts']);
  }

  createUser(): void {
    if (!this.firstName.trim() || !this.lastName.trim()) {
      return;
    }
    this.store.dispatch(
      UsersActions.registerUser({
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        currency: this.currency,
      }),
    );
  }
}
