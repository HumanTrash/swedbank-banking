import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { UsersActions } from './store/users/users.actions';
import {
  selectCurrentUserId,
  selectUsers,
} from './store/users/users.feature';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  private readonly store = inject(Store);

  readonly users$ = this.store.select(selectUsers);
  readonly currentUserId$ = this.store.select(selectCurrentUserId);

  ngOnInit(): void {
    this.store.dispatch(UsersActions.loadUsers());
  }

  onUserChange(userId: number): void {
    this.store.dispatch(UsersActions.selectUser({ userId: Number(userId) }));
  }
}
