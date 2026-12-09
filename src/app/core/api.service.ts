import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiEnvelope, Paged } from './models';

/** Thin wrapper over HttpClient that unwraps the backend's { success, message, data } envelope. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  readonly base = environment.apiUrl.replace(/\/$/, '');

  /** Origin of the backend (for /storage/... media URLs). */
  readonly backendOrigin = this.base.replace(/\/api$/, '');

  get<T>(path: string, params?: Record<string, unknown>): Observable<T> {
    return this.http.get<ApiEnvelope<T>>(this.url(path), { params: this.params(params) }).pipe(map(r => r.data));
  }

  page<T>(path: string, params?: Record<string, unknown>): Observable<Paged<T>> {
    return this.http.get<ApiEnvelope<T[]>>(this.url(path), { params: this.params(params) })
      .pipe(map(r => ({ data: r.data, meta: r.meta! })));
  }

  post<T>(path: string, body: unknown = {}): Observable<ApiEnvelope<T>> {
    return this.http.post<ApiEnvelope<T>>(this.url(path), body);
  }

  put<T>(path: string, body: unknown = {}): Observable<ApiEnvelope<T>> {
    return this.http.put<ApiEnvelope<T>>(this.url(path), body);
  }

  patch<T>(path: string, body: unknown = {}): Observable<ApiEnvelope<T>> {
    return this.http.patch<ApiEnvelope<T>>(this.url(path), body);
  }

  delete<T>(path: string): Observable<ApiEnvelope<T>> {
    return this.http.delete<ApiEnvelope<T>>(this.url(path));
  }

  /** Resolve a stored media path (relative to the public disk) into a browser URL. */
  media(path: string | null | undefined): string | null {
    if (!path) return null;
    if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path;
    return `${this.backendOrigin}/storage/${path.replace(/^\/+/, '')}`;
  }

  /** Human-readable message from any API error. */
  static errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as Partial<ApiEnvelope<unknown>> | null;
      if (body?.errors) {
        const first = Object.values(body.errors)[0];
        if (first?.length) return first[0];
      }
      if (body?.message) return body.message;
      if (err.status === 0) return 'Cannot reach the server. Is the API running?';
    }
    return fallback;
  }

  private url(path: string): string {
    return `${this.base}/${path.replace(/^\//, '')}`;
  }

  private params(params?: Record<string, unknown>): HttpParams | undefined {
    if (!params) return undefined;
    let p = new HttpParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
    }
    return p;
  }
}
