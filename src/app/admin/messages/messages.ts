import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, debounceTime } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { PageMeta } from '../../core/models';
import { Notify } from '../shared/notify';

interface Msg { id: number; name: string; email: string; subject: string | null; message: string; status: string; is_read: boolean; created_at: string; user_agent?: string; }

const STATUSES = [
  { value: 'new', label: 'New', cls: 'info' }, { value: 'in_progress', label: 'In progress', cls: 'warn' },
  { value: 'replied', label: 'Replied', cls: 'ok' }, { value: 'archived', label: 'Archived', cls: '' }, { value: 'spam', label: 'Spam', cls: 'danger' },
];

@Component({
  selector: 'app-messages',
  imports: [DatePipe, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatProgressBarModule, MatPaginatorModule, MatTooltipModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-head"><div><h1>Contact messages</h1><p>Messages sent through the public contact form.</p></div></div>
      <div class="layout">
        <div class="admin-card list-card">
          <div class="admin-toolbar">
            <mat-form-field><mat-icon matPrefix>search</mat-icon><mat-label>Search</mat-label><input matInput (input)="search$.next($any($event.target).value)" /></mat-form-field>
            <mat-form-field><mat-label>Status</mat-label>
              <mat-select [value]="status()" (selectionChange)="status.set($event.value); load(1)">
                <mat-option value="">All</mat-option>@for (s of statuses; track s.value) { <mat-option [value]="s.value">{{ s.label }}</mat-option> }
              </mat-select></mat-form-field>
            <mat-form-field><mat-label>Read</mat-label>
              <mat-select [value]="read()" (selectionChange)="read.set($event.value); load(1)">
                <mat-option value="">All</mat-option><mat-option value="false">Unread</mat-option><mat-option value="true">Read</mat-option>
              </mat-select></mat-form-field>
          </div>
          @if (busy()) { <mat-progress-bar mode="indeterminate" /> }
          @for (m of items(); track m.id) {
            <button type="button" class="item" [class.unread]="!m.is_read" [class.sel]="sel()?.id === m.id" (click)="open(m)">
              <span class="avatar">{{ m.name.charAt(0).toUpperCase() }}</span>
              <span class="main"><span class="top"><strong>{{ m.name }}</strong><small>{{ m.created_at | date: 'MMM d, h:mm a' }}</small></span>
                <span class="subj">{{ m.subject || '(no subject)' }}</span><span class="prev">{{ m.message }}</span></span>
              <span class="status-pill" [class]="'status-pill ' + cls(m.status)">{{ label(m.status) }}</span>
            </button>
          } @empty { @if (!busy()) { <div class="empty-state"><mat-icon>inbox</mat-icon><p>No messages.</p></div> } }
          @if (meta() && meta()!.last_page > 1) {
            <mat-paginator [length]="meta()!.total" [pageSize]="meta()!.per_page" [pageIndex]="meta()!.current_page - 1" (page)="onPage($event)" hidePageSize />
          }
        </div>

        <div class="admin-card reader">
          @if (sel(); as m) {
            <div class="r-head">
              <div><h2>{{ m.subject || '(no subject)' }}</h2><p>{{ m.name }} · <a [href]="'mailto:' + m.email + '?subject=Re: ' + (m.subject || '')">{{ m.email }}</a></p>
                <small class="muted">{{ m.created_at | date: 'full' }}</small></div>
            </div>
            <p class="body">{{ m.message }}</p>
            <div class="r-actions">
              <a mat-flat-button [href]="'mailto:' + m.email + '?subject=Re: ' + (m.subject || '')"><mat-icon>reply</mat-icon>Reply by email</a>
              <mat-form-field subscriptSizing="dynamic"><mat-label>Status</mat-label>
                <mat-select [value]="m.status" (selectionChange)="update(m, { status: $event.value })">
                  @for (s of statuses; track s.value) { <mat-option [value]="s.value">{{ s.label }}</mat-option> }
                </mat-select></mat-form-field>
              <button mat-stroked-button (click)="update(m, { is_read: !m.is_read })"><mat-icon>{{ m.is_read ? 'mark_email_unread' : 'mark_email_read' }}</mat-icon>{{ m.is_read ? 'Mark unread' : 'Mark read' }}</button>
              <button mat-button class="danger" (click)="remove(m)"><mat-icon>delete</mat-icon>Delete</button>
            </div>
          } @else {
            <div class="empty-state"><mat-icon>mail</mat-icon><p>Select a message to read it.</p></div>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: 420px 1fr; gap: 16px; align-items: start; @media (max-width: 1000px) { grid-template-columns: 1fr; } }
    .item { width: 100%; display: flex; gap: 12px; align-items: flex-start; padding: 12px 8px; border: 0; border-bottom: 1px solid var(--mat-sys-outline-variant); background: none; cursor: pointer; text-align: left; color: inherit; border-radius: 8px;
      &:hover { background: var(--mat-sys-surface-container-low); } &.sel { background: var(--mat-sys-secondary-container); }
      &.unread strong::before { content: ''; display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--mat-sys-primary); margin-right: 6px; }
      .avatar { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--mat-sys-primary-container); font-weight: 600; flex-shrink: 0; }
      .main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
      .top { display: flex; justify-content: space-between; gap: 8px; small { color: var(--mat-sys-on-surface-variant); white-space: nowrap; } }
      .subj { font-size: 14px; } .prev { font-size: 13px; color: var(--mat-sys-on-surface-variant); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }
    .reader { position: sticky; top: 80px; min-height: 300px;
      h2 { margin: 0 0 4px; font: 600 1.25rem Inter, sans-serif; } p { margin: 0; }
      .body { white-space: pre-line; line-height: 1.7; margin: 20px 0; padding: 16px; border-radius: 12px; background: var(--mat-sys-surface-container-low); }
      .r-actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; } .danger { color: #dc2626; } }
  `,
})
export class Messages implements OnInit {
  private api = inject(ApiService);
  private notify = inject(Notify);
  readonly items = signal<Msg[]>([]);
  readonly meta = signal<PageMeta | null>(null);
  readonly sel = signal<Msg | null>(null);
  readonly busy = signal(false);
  readonly status = signal('');
  readonly read = signal('');
  readonly search = signal('');
  readonly statuses = STATUSES;
  readonly search$ = new Subject<string>();

  constructor() {
    this.search$.pipe(debounceTime(300)).subscribe(v => { this.search.set(v); this.load(1); });
  }

  ngOnInit(): void { this.load(1); }

  load(page = this.meta()?.current_page ?? 1): void {
    this.busy.set(true);
    this.api.page<Msg>('admin/messages', { page, per_page: 20, search: this.search(), status: this.status(), read: this.read() }).subscribe({
      next: r => { this.items.set(r.data); this.meta.set(r.meta); this.busy.set(false); },
      error: e => { this.busy.set(false); this.notify.error(e); },
    });
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex + 1); }

  open(m: Msg): void {
    this.api.get<Msg>(`admin/messages/${m.id}`).subscribe(full => {
      this.sel.set(full);
      m.is_read = true;
      this.items.update(i => [...i]);
    });
  }

  update(m: Msg, patch: Partial<Msg>): void {
    this.api.patch<Msg>(`admin/messages/${m.id}`, patch).subscribe({
      next: r => { this.sel.set(r.data); this.items.update(list => list.map(x => (x.id === m.id ? { ...x, ...r.data } : x))); this.notify.ok(r.message); },
      error: e => this.notify.error(e),
    });
  }

  async remove(m: Msg): Promise<void> {
    if (!(await this.notify.confirm({ title: 'Delete message?', message: `The message from ${m.name} will be permanently deleted.`, confirm: 'Delete', danger: true }))) return;
    this.api.delete(`admin/messages/${m.id}`).subscribe({ next: r => { this.notify.ok(r.message); this.sel.set(null); this.load(); }, error: e => this.notify.error(e) });
  }

  label(s: string): string { return STATUSES.find(x => x.value === s)?.label ?? s; }
  cls(s: string): string { return STATUSES.find(x => x.value === s)?.cls ?? ''; }
}
