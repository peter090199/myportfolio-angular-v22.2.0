import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, firstValueFrom, map, of, tap } from 'rxjs';
import { ApiService } from './api.service';
import { AdminUser } from './models';

const KEY = 'peds_admin_token';
const EXP = 'peds_admin_exp';

/**
 * Admin session. The bearer token is issued by the backend (no credentials live in the frontend).
 * "Remember me" → localStorage (30-day token); otherwise sessionStorage (12-hour token, cleared with the tab).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);

  readonly user = signal<AdminUser | null>(null);
  readonly isLoggedIn = computed(() => !!this.user());

  token(): string | null {
    const store = localStorage.getItem(KEY) ? localStorage : sessionStorage;
    const token = store.getItem(KEY);
    const exp = store.getItem(EXP);
    if (token && exp && new Date(exp).getTime() < Date.now()) {
      this.clear();
      return null;
    }
    return token;
  }

  login(email: string, password: string, remember: boolean): Observable<AdminUser> {
    return this.api.post<{ token: string; expires_at: string; user: AdminUser }>('admin/auth/login', { email, password, remember }).pipe(
      map(r => r.data),
      tap(d => {
        this.clear();
        const store = remember ? localStorage : sessionStorage;
        store.setItem(KEY, d.token);
        store.setItem(EXP, d.expires_at);
        this.user.set(d.user);
      }),
      map(d => d.user),
    );
  }

  /** Validate the stored token with the server (used by the guard). */
  async restore(): Promise<boolean> {
    if (this.user()) return true;
    if (!this.token()) return false;
    const me = await firstValueFrom(this.api.get<AdminUser>('admin/auth/me').pipe(catchError(() => of(null))));
    if (!me) {
      this.clear();
      return false;
    }
    this.user.set(me);
    return true;
  }

  logout(): void {
    const done = () => {
      this.clear();
      this.router.navigate(['/admin/login']);
    };
    if (this.token()) {
      this.api.post('admin/auth/logout').subscribe({ next: done, error: done });
    } else {
      done();
    }
  }

  clear(): void {
    for (const s of [localStorage, sessionStorage]) {
      s.removeItem(KEY);
      s.removeItem(EXP);
    }
    this.user.set(null);
  }
}
