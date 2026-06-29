import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { map } from 'rxjs';
import { Currency } from '../../models/banking.models';
import { AccountsActions } from '../../store/accounts/accounts.actions';
import {
  selectAccounts,
  selectAccountsLoading,
} from '../../store/accounts/accounts.feature';
import { selectCurrentUserId } from '../../store/users/users.feature';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly currencies: Currency[] = ['EUR', 'USD', 'SEK', 'GBP', 'VND'];

  readonly accounts$ = this.store.select(selectAccounts);
  readonly loading$ = this.store.select(selectAccountsLoading);
  readonly currentUserId$ = this.store.select(selectCurrentUserId);

  private currentUserId: number | null = null;

  constructor() {
    this.currentUserId$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((id) => (this.currentUserId = id));
  }

  readonly totalsByCurrency$ = this.accounts$.pipe(
    map((accounts) => {
      const totals = new Map<Currency, number>();
      for (const a of accounts) {
        totals.set(a.currency, (totals.get(a.currency) ?? 0) + a.balance);
      }
      return Array.from(totals.entries()).map(([currency, balance]) => ({ currency, balance }));
    }),
  );

  newCurrency: Currency | null = null;

  openAccount(accountId: number): void {
    this.router.navigate(['/accounts', accountId]);
  }

  addAccount(): void {
    if (this.currentUserId == null || !this.newCurrency) {
      return;
    }
    this.store.dispatch(
      AccountsActions.createAccount({ userId: this.currentUserId, currency: this.newCurrency }),
    );
    this.newCurrency = null;
  }
}
