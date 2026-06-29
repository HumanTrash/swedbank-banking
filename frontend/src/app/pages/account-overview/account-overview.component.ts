import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { combineLatest, map } from 'rxjs';
import { AccountsActions } from '../../store/accounts/accounts.actions';
import {
  selectAccountOperationError,
  selectAccountOperationPending,
  selectAccounts,
  selectSelectedAccount,
} from '../../store/accounts/accounts.feature';
import { TransactionsActions } from '../../store/transactions/transactions.actions';
import {
  selectBalanceSeries,
  selectCanLoadMore,
  selectTransactions,
  selectTransactionsLoading,
  selectTransactionsTotal,
} from '../../store/transactions/transactions.feature';

@Component({
  selector: 'app-account-overview',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, BaseChartDirective],
  templateUrl: './account-overview.component.html',
  styleUrl: './account-overview.component.scss',
})
export class AccountOverviewComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() accountId!: string;
  @ViewChild('sentinel') sentinel?: ElementRef<HTMLElement>;

  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private id!: number;
  private canLoadMore = false;
  private sentinelVisible = false;
  private observer?: IntersectionObserver;
  private accountsLoadedForUser: number | null = null;

  readonly account$ = this.store.select(selectSelectedAccount);
  readonly accounts$ = this.store.select(selectAccounts);
  readonly transactions$ = this.store.select(selectTransactions);
  readonly loading$ = this.store.select(selectTransactionsLoading);
  readonly total$ = this.store.select(selectTransactionsTotal);
  readonly canLoadMore$ = this.store.select(selectCanLoadMore);
  readonly operationPending$ = this.store.select(selectAccountOperationPending);
  readonly operationError$ = this.store.select(selectAccountOperationError);

  // Eligible exchange destinations: the user's other accounts in a different currency.
  readonly exchangeTargets$ = combineLatest([this.account$, this.accounts$]).pipe(
    map(([acc, accounts]) =>
      acc ? accounts.filter((a) => a.id !== acc.id && a.currency !== acc.currency) : [],
    ),
  );

  readonly lineChartData$ = this.store.select(selectBalanceSeries).pipe(
    map((series): ChartConfiguration<'line'>['data'] => ({
      labels: series.map((p) => new Date(p.x).toLocaleDateString()),
      datasets: [
        {
          data: series.map((p) => p.y),
          label: 'Balance',
          fill: true,
          borderColor: '#fa5400',
          backgroundColor: 'rgba(250, 84, 0, 0.12)',
          pointRadius: 0,
          pointHoverRadius: 4,
          tension: 0.25,
        },
      ],
    })),
  );

  readonly lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { maxTicksLimit: 8, autoSkip: true }, grid: { display: false } },
      y: { beginAtZero: false },
    },
  };

  // Action form state
  amount: number | null = null;
  description = '';
  exchangeTargetAccountId: number | null = null;
  exchangeAmount: number | null = null;

  ngOnInit(): void {
    this.id = Number(this.accountId);
    this.store.dispatch(AccountsActions.loadAccount({ accountId: this.id }));
    this.store.dispatch(TransactionsActions.loadTransactions({ accountId: this.id }));

    this.canLoadMore$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.canLoadMore = value;
        this.maybeLoadMore();
      });

    // Once the account is known, ensure the owner's accounts are loaded so the
    // exchange destination picker can be populated (e.g. on a deep link).
    this.account$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((acc) => {
      if (acc && this.accountsLoadedForUser !== acc.userId) {
        this.accountsLoadedForUser = acc.userId;
        this.store.dispatch(AccountsActions.loadAccounts({ userId: acc.userId }));
      }
    });
  }

  ngAfterViewInit(): void {
    if (!this.sentinel) {
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        this.sentinelVisible = entries.some((e) => e.isIntersecting);
        this.maybeLoadMore();
      },
      { rootMargin: '200px' },
    );
    this.observer.observe(this.sentinel.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  // Loads more whenever the bottom sentinel is in view and more pages exist.
  // Re-checked on both intersection changes and store state changes, so it keeps
  // filling the viewport even when the sentinel stays continuously visible.
  private maybeLoadMore(): void {
    if (this.sentinelVisible && this.canLoadMore) {
      this.store.dispatch(TransactionsActions.loadMoreTransactions());
    }
  }

  openTransaction(transactionId: number): void {
    this.router.navigate(['/transactions', transactionId]);
  }

  deposit(): void {
    if (!this.amount || this.amount <= 0) {
      return;
    }
    this.store.dispatch(
      AccountsActions.deposit({
        accountId: this.id,
        amount: this.amount,
        description: this.description || undefined,
      }),
    );
    this.resetMoneyForm();
  }

  debit(): void {
    if (!this.amount || this.amount <= 0) {
      return;
    }
    this.store.dispatch(
      AccountsActions.debit({
        accountId: this.id,
        amount: this.amount,
        description: this.description || undefined,
      }),
    );
    this.resetMoneyForm();
  }

  exchange(): void {
    if (!this.exchangeTargetAccountId || !this.exchangeAmount || this.exchangeAmount <= 0) {
      return;
    }
    this.store.dispatch(
      AccountsActions.exchange({
        accountId: this.id,
        targetAccountId: this.exchangeTargetAccountId,
        amount: this.exchangeAmount,
      }),
    );
    this.exchangeAmount = null;
    this.exchangeTargetAccountId = null;
  }

  private resetMoneyForm(): void {
    this.amount = null;
    this.description = '';
  }
}
