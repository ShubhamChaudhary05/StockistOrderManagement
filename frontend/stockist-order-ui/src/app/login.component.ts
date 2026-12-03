import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <main class="auth-shell">
    <form class="auth-card" (ngSubmit)="submit()">
      <div class="brand-mark">SO</div>
      <h1>Stockist Orders</h1>
      <p class="muted">Sign in to manage your orders</p>
      <label>Username</label>
      <input name="username" [(ngModel)]="username" required autocomplete="username">
      <label>Password</label>
      <input name="password" type="password" [(ngModel)]="password" required autocomplete="current-password">
      <p class="error" *ngIf="error">{{ error }}</p>
      <button class="primary full" [disabled]="loading">{{ loading ? 'Signing in...' : 'Sign in' }}</button>
      <p class="hint">Demo: admin / Admin&#64;123</p>
    </form>
  </main>`
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  username = 'admin';
  password = 'Admin@123';
  error = '';
  loading = false;
  submit() {
    this.error = ''; this.loading = true;
    this.auth.login(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/orders']),
      error: err => { this.error = err.error?.message ?? 'Could not sign in. Check that the API is running.'; this.loading = false; }
    });
  }
}
