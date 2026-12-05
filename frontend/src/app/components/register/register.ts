import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h1 class="login-title">Create your account</h1>
        <p class="login-subtitle">Join ThreadLine and start exploring.</p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="login-form">
          <div class="form-group">
            <label for="firstName" class="form-label">First name</label>
            <input id="firstName" type="text" formControlName="firstName"
              class="form-input" autocomplete="given-name" maxlength="60" />
            @if (form.controls.firstName.touched && form.controls.firstName.invalid) {
              <p class="error-message">Enter your first name.</p>
            }
          </div>

          <div class="form-group">
            <label for="lastName" class="form-label">Last name</label>
            <input id="lastName" type="text" formControlName="lastName"
              class="form-input" autocomplete="family-name" maxlength="60" />
            @if (form.controls.lastName.touched && form.controls.lastName.invalid) {
              <p class="error-message">Enter your last name.</p>
            }
          </div>

          <div class="form-group">
            <label for="registerEmail" class="form-label">Email</label>
            <input id="registerEmail" type="email" formControlName="email"
              class="form-input" autocomplete="email" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <p class="error-message">Enter a valid email address.</p>
            }
          </div>

          <div class="form-group">
            <label for="registerPassword" class="form-label">Password</label>
            <input id="registerPassword" type="password" formControlName="password"
              class="form-input" autocomplete="new-password" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <p class="error-message">Use at least 8 characters.</p>
            }
          </div>

          @if (errorMessage) {
            <div class="error-banner"><p>{{ errorMessage }}</p></div>
          }

          <button type="submit" class="login-button" [disabled]="submitting || form.invalid">
            {{ submitting ? 'Creating account…' : 'Create account' }}
          </button>
        </form>

        <p class="login-subtitle" style="margin-top: 1.25rem">
          Already registered? <a routerLink="/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styleUrl: '../login/login.css',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(60)]],
    lastName: ['', [Validators.required, Validators.maxLength(60)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });

  protected submitting = false;
  protected errorMessage = '';

  submit(): void {
    if (this.form.invalid || this.submitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/']),
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Registration failed. Please try again.';
        this.submitting = false;
      },
    });
  }
}
