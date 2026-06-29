import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Welcome - Swedbank Demo',
    loadComponent: () =>
      import('./pages/landing/landing.component').then((m) => m.LandingComponent),
  },
  {
    path: 'accounts',
    title: 'Accounts - Swedbank Demo',
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'accounts/:accountId',
    title: 'Account Overview - Swedbank Demo',
    loadComponent: () =>
      import('./pages/account-overview/account-overview.component').then(
        (m) => m.AccountOverviewComponent,
      ),
  },
  {
    path: 'transactions/:transactionId',
    title: 'Transaction - Swedbank Demo',
    loadComponent: () =>
      import('./pages/transaction-overview/transaction-overview.component').then(
        (m) => m.TransactionOverviewComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];
