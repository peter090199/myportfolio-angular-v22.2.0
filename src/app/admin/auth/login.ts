import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

/** Admin-only sign in. There is intentionally no registration link anywhere. */
@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatCheckboxModule, MatIconModule, MatProgressSpinnerModule],
  styleUrl: './auth-shell.scss',
  template: `
    <aside class="art" aria-hidden="true">
      <span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><div class="grid"></div>

      <a class="art-brand" routerLink="/" tabindex="-1">
        <span class="mark">&lt;/&gt;</span>
        <span>Pedsfolio<small>Portfolio CMS</small></span>
      </a>

      <div class="art-copy">
        <span class="eyebrow"><span class="dot"></span>Admin workspace</span>
        <h2>Your portfolio,<br /><span>fully in your control.</span></h2>
        <p>Design, content and AskPeds AI — managed from one secure dashboard. No code edits required.</p>
        <ul class="features">
          <li><mat-icon>palette</mat-icon>Website templates</li>
          <li><mat-icon>menu_open</mat-icon>Menus & submenus</li>
          <li><mat-icon>work</mat-icon>Projects & clients</li>
          <li><mat-icon>smart_toy</mat-icon>AskPeds AI</li>
        </ul>
      </div>

      <div class="float-wrap">
        <div class="float f1"><span class="ic"><mat-icon>rocket_launch</mat-icon></span><div><small>Live template</small><strong>Published</strong></div></div>
        <div class="float f2"><small>Visitor questions</small>
          <div class="bars">@for (h of bars; track $index) { <i [style.height.%]="h"></i> }</div>
        </div>
        <div class="float f3"><mat-icon class="ic">verified_user</mat-icon>Secure admin session</div>
      </div>

      <div class="art-foot">© {{ year }} Pedsfolio · Admin access only</div>
    </aside>

    <section class="panel">
      <div class="card">
        <a class="brand" routerLink="/"><span class="mark">&lt;/&gt;</span>Pedsfolio Admin</a>
        <span class="badge"><mat-icon>lock</mat-icon>Administrator sign in</span>
        <h1>Welcome back 👋</h1>
        <p class="sub">Sign in to manage your portfolio.</p>

        @if (expired) { <div class="alert info" role="status"><mat-icon>schedule</mat-icon>Your session ended. Please sign in again.</div> }
        @if (error()) { <div class="alert error" role="alert"><mat-icon>error</mat-icon>{{ error() }}</div> }

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <mat-form-field class="w-100">
            <mat-label>Email address</mat-label>
            <mat-icon matPrefix>mail</mat-icon>
            <input matInput type="email" formControlName="email" autocomplete="username" />
            @if (form.controls.email.invalid) { <mat-error>Enter a valid email address.</mat-error> }
          </mat-form-field>
          <mat-form-field class="w-100">
            <mat-label>Password</mat-label>
            <mat-icon matPrefix>lock</mat-icon>
            <input matInput [type]="show() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" />
            <button mat-icon-button matSuffix type="button" (click)="show.set(!show())" [attr.aria-label]="show() ? 'Hide password' : 'Show password'">
              <mat-icon>{{ show() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (form.controls.password.invalid) { <mat-error>Password is required.</mat-error> }
          </mat-form-field>
          <div class="options">
            <mat-checkbox formControlName="remember">Remember me</mat-checkbox>
            <a routerLink="/admin/forgot-password">Forgot password?</a>
          </div>
          <button mat-flat-button class="submit" type="submit" [disabled]="busy()">
            @if (busy()) { <mat-spinner diameter="22" /> } @else { <span class="label">Sign in <mat-icon>arrow_forward</mat-icon></span> }
          </button>
        </form>

        <div class="secure"><mat-icon>shield</mat-icon>Protected sign-in · rate-limited · encrypted session</div>
        <p class="foot"><a routerLink="/"><mat-icon>arrow_back</mat-icon>Back to website</a></p>
      </div>
    </section>
  `,
})
export class AdminLogin {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly show = signal(false);
  readonly expired = this.route.snapshot.queryParamMap.has('expired');
  readonly year = new Date().getFullYear();
  readonly bars = [38, 62, 45, 80, 56, 92, 70];

  form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    remember: [false],
  });

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.busy.set(true);
    this.error.set(null);
    const { email, password, remember } = this.form.getRawValue();
    this.auth.login(email, password, remember).subscribe({
      next: () => {
        const next = this.route.snapshot.queryParamMap.get('next');
        this.router.navigateByUrl(next && next.startsWith('/admin') ? next : '/admin');
      },
      error: e => { this.busy.set(false); this.error.set(ApiService.errorMessage(e, 'Sign in failed.')); },
    });
  }
}
