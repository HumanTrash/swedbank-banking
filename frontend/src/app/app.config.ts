import { ApplicationConfig, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

import { routes } from './app.routes';
import { usersFeature } from './store/users/users.feature';
import { accountsFeature } from './store/accounts/accounts.feature';
import { transactionsFeature } from './store/transactions/transactions.feature';
import * as usersEffects from './store/users/users.effects';
import * as accountsEffects from './store/accounts/accounts.effects';
import * as transactionsEffects from './store/transactions/transactions.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch()),
    provideStore({
      [usersFeature.name]: usersFeature.reducer,
      [accountsFeature.name]: accountsFeature.reducer,
      [transactionsFeature.name]: transactionsFeature.reducer,
    }),
    provideEffects(usersEffects, accountsEffects, transactionsEffects),
    provideCharts(withDefaultRegisterables()),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
  ],
};
