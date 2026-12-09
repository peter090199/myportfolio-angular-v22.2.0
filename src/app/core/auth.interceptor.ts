import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

/** Attaches the admin bearer token to admin API calls only; a 401 ends the session. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isAdminApi = req.url.startsWith(`${environment.apiUrl.replace(/\/$/, '')}/admin/`);
  const token = isAdminApi ? auth.token() : null;

  const request = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })
    : req.clone({ setHeaders: { Accept: 'application/json' } });

  return next(request).pipe(
    catchError((err: unknown) => {
      if (isAdminApi && err instanceof HttpErrorResponse && err.status === 401 && !req.url.endsWith('/auth/login')) {
        auth.clear();
        if (router.url.startsWith('/admin')) router.navigate(['/admin/login'], { queryParams: { expired: 1 } });
      }
      return throwError(() => err);
    }),
  );
};
