import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { Subject, debounceTime } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { PageMeta } from '../../core/models';
import { Notify } from '../shared/notify';
import { CRUD_CONFIGS } from './crud-configs';
import { CrudConfig } from './crud-types';
import { CrudDialog } from './crud-dialog';

/** Generic admin list: search, filters, pagination, publish toggle, drag-and-drop ordering, edit dialog. */
@Component({
  selector: 'app-crud-page',
  imports: [DatePipe, DragDropModule, MatTableModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatSlideToggleModule, MatPaginatorModule, MatProgressBarModule, MatTooltipModule],
  templateUrl: './crud-page.html',
  styles: `
    table { width: 100%; background: transparent; }
    .thumb { width: 44px; height: 44px; border-radius: 8px; object-fit: cover; background: var(--mat-sys-surface-container); display: block; }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; max-width: 320px; span { font-size: 11px; padding: 2px 8px; border-radius: 6px; background: var(--mat-sys-surface-container-high); } }
    .title-cell { font-weight: 600; }
    .level { display: flex; align-items: center; gap: 8px; .bar { width: 80px; height: 6px; border-radius: 6px; background: var(--mat-sys-surface-container-high); overflow: hidden; }
      .fill { height: 100%; background: var(--mat-sys-primary); } }
    .actions-cell { white-space: nowrap; text-align: right; }
    tr.mat-mdc-row:hover { background: var(--mat-sys-surface-container-low); }
    .table-wrap { overflow-x: auto; }
  `,
})
export class CrudPage implements OnInit {
  readonly crud = input.required<string>(); // route data key
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private notify = inject(Notify);

  readonly cfg = computed<CrudConfig>(() => CRUD_CONFIGS[this.crud()]);
  readonly rows = signal<Record<string, any>[]>([]);
  readonly meta = signal<PageMeta | null>(null);
  readonly loading = signal(false);
  readonly search = signal('');
  readonly filterValues = signal<Record<string, unknown>>({});
  readonly page = signal(1);
  readonly displayed = computed(() => [
    ...(this.canDrag() ? ['drag'] : []),
    ...this.cfg().columns.map(c => c.key),
    ...(this.cfg().publishKey ? ['publish'] : []),
    'actions',
  ]);
  readonly canDrag = computed(() => !!this.cfg().reorderable && !this.search() && (this.meta()?.last_page ?? 1) === 1);

  private search$ = new Subject<string>();

  constructor() {
    this.search$.pipe(debounceTime(300)).subscribe(v => { this.search.set(v); this.load(1); });
  }

  ngOnInit(): void {
    this.load(1);
  }

  load(page = this.page()): void {
    this.page.set(page);
    this.loading.set(true);
    this.api.page<Record<string, any>>(this.cfg().endpoint, { page, per_page: 50, search: this.search(), ...this.filterValues() }).subscribe({
      next: r => { this.rows.set(r.data); this.meta.set(r.meta); this.loading.set(false); },
      error: e => { this.loading.set(false); this.notify.error(e); },
    });
  }

  onSearch(v: string): void { this.search$.next(v); }

  setFilter(key: string, value: unknown): void {
    this.filterValues.update(f => ({ ...f, [key]: value }));
    this.load(1);
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex + 1); }

  open(id: number | null = null): void {
    this.dialog.open(CrudDialog, { data: { config: this.cfg(), id }, width: this.cfg().dialogWidth ?? '760px', maxWidth: '96vw', autoFocus: false })
      .afterClosed().subscribe(changed => changed && this.load());
  }

  async remove(row: Record<string, any>): Promise<void> {
    const name = row[this.cfg().primary];
    if (!(await this.notify.confirm({ title: `Delete ${this.cfg().singular}?`, message: `“${name}” will be permanently deleted.`, confirm: 'Delete', danger: true }))) return;
    this.api.delete(`${this.cfg().endpoint}/${row['id']}`).subscribe({
      next: r => { this.notify.ok(r.message); this.load(); },
      error: e => this.notify.error(e),
    });
  }

  togglePublish(row: Record<string, any>, value: boolean): void {
    const key = this.cfg().publishKey!;
    const body: Record<string, unknown> = { [key]: value };
    // Send the row's required fields too so update validation passes.
    for (const f of this.cfg().fields) if (f.required) body[f.key] = row[f.key];
    this.api.put(`${this.cfg().endpoint}/${row['id']}`, body).subscribe({
      next: () => { row[key] = value; this.rows.update(r => [...r]); this.notify.ok(value ? 'Published.' : 'Hidden from the public site.'); },
      error: e => { this.notify.error(e); this.load(); },
    });
  }

  drop(e: CdkDragDrop<unknown>): void {
    const list = [...this.rows()];
    moveItemInArray(list, e.previousIndex, e.currentIndex);
    this.rows.set(list);
    this.api.post(`${this.cfg().endpoint}/reorder`, { ids: list.map(r => r['id']) }).subscribe({
      next: () => this.notify.ok('Order saved.'),
      error: err => { this.notify.error(err); this.load(); },
    });
  }

  media(path: string | null): string | null { return this.api.media(path); }
}
