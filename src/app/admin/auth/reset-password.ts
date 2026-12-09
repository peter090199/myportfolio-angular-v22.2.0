import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  styleUrl: './auth-shell.scss',
  template: `
    <aside class="art" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><div class="grid"></div><a class="art-brand" routerLink="/" tabindex="-1"><span class="mark">&lt;/&gt;</span><span>Pedsfolio<small>Portfolio CMS</small></span></a><div class="art-copy"><span class="eyebrow"><span class="dot"></span>Account security</span><h2>Choose a new password</h2><p>All existing admin sessions are signed out after a reset.</p></div><div class="art-foot">Admin access only</div></aside>
    <section class="panel"><div class="card">
      <a class="brand" routerLink="/"><span class="mark">&lt;/&gt;</span>Pedsfolio Admin</a>
      <h1>New password</h1>
      <p class="sub">{{ email }}</p>
      @if (done()) {
        <div class="alert ok"><mat-icon>check_circle</mat-icon>{{ done() }}</div>
        <a mat-flat-button class="submit" routerLink="/admin/login">Go to sign in</a>
      } @else {
        @if (error()) { <div class="alert error">{{ error() }}</div> }
        @if (!token) { <div class="alert error">This reset link is incomplete. Request a new one.</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field class="w-100"><mat-label>New password</mat-label><input matInput type="password" formControlName="password" autocomplete="new-password" />
            <mat-hint>10+ characters, upper & lower case, and a number.</mat-hint></mat-form-field>
          <mat-form-field class="w-100"><mat-label>Confirm password</mat-label><input matInput type="password" formControlName="password_confirmation" autocomplete="new-password" /></mat-form-field>
          <button mat-flat-button class="submit" type="submit" [disabled]="busy() || form.invalid || !token">Update password</button>
        </form>
      }
      <p class="foot"><a routerLink="/admin/forgot-password"><mat-icon>arrow_back</mat-icon>Request a new link</a></p>
    </div></section>
  `,
})
export class ResetPassword {
  private api = inject(ApiService);
  private q = inject(ActivatedRoute).snapshot.queryParamMap;
  readonly token = this.q.get('token') ?? '';
  readonly email = this.q.get('email') ?? '';
  readonly busy = signal(false);
  readonly done = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  form = inject(FormBuilder).nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(10)]],
    password_confirmation: ['', Validators.required],
  });

  submit(): void {
    const v = this.form.getRawValue();
    if (v.password !== v.password_confirmation) { this.error.set('Passwords do not match.'); return; }
    this.busy.set(true);
    this.api.post('admin/auth/reset-password', { ...v, token: this.token, email: this.email }).subscribe({
      next: r => this.done.set(r.message),
      error: e => { this.busy.set(false); this.error.set(ApiService.errorMessage(e)); },
    });
  }
}
