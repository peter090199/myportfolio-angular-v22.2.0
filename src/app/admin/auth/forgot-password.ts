import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  styleUrl: './auth-shell.scss',
  template: `
    <aside class="art" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><div class="grid"></div><a class="art-brand" routerLink="/" tabindex="-1"><span class="mark">&lt;/&gt;</span><span>Pedsfolio<small>Portfolio CMS</small></span></a><div class="art-copy"><span class="eyebrow"><span class="dot"></span>Account security</span><h2>Locked out?</h2><p>We'll email a secure, single-use reset link to the administrator address.</p></div><div class="art-foot">Admin access only</div></aside>
    <section class="panel"><div class="card">
      <a class="brand" routerLink="/"><span class="mark">&lt;/&gt;</span>Pedsfolio Admin</a>
      <h1>Reset password</h1>
      <p class="sub">Enter the administrator email address.</p>
      @if (done()) {
        <div class="alert ok"><mat-icon>mark_email_read</mat-icon>{{ done() }}</div>
      } @else {
        @if (error()) { <div class="alert error">{{ error() }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field class="w-100"><mat-label>Email</mat-label><input matInput type="email" formControlName="email" autocomplete="username" /><mat-icon matPrefix>mail</mat-icon></mat-form-field>
          <button mat-flat-button class="submit" type="submit" [disabled]="busy() || form.invalid">Send reset link</button>
        </form>
      }
      <p class="foot"><a routerLink="/admin/login"><mat-icon>arrow_back</mat-icon>Back to sign in</a></p>
    </div></section>
  `,
})
export class ForgotPassword {
  private api = inject(ApiService);
  readonly busy = signal(false);
  readonly done = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  form = inject(FormBuilder).nonNullable.group({ email: ['', [Validators.required, Validators.email]] });

  submit(): void {
    this.busy.set(true);
    this.api.post('admin/auth/forgot-password', this.form.getRawValue()).subscribe({
      next: r => this.done.set(r.message),
      error: e => { this.busy.set(false); this.error.set(ApiService.errorMessage(e)); },
    });
  }
}
