import { Component, OnInit, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../core/api.service';
import { MenuItem } from '../../core/models';
import { Notify } from '../shared/notify';
import { PreviewDialog } from '../templates/preview-dialog';
import { MenuDialog } from './menu-dialog';

const TYPE_LABEL: Record<string, string> = {
  normal: 'Internal link', dropdown: 'Dropdown', content_page: 'Content page', project_listing: 'Project listing', external: 'External link',
};

@Component({
  selector: 'app-menus',
  imports: [NgTemplateOutlet, DragDropModule, MatButtonModule, MatIconModule, MatSlideToggleModule, MatTooltipModule, MatProgressBarModule],
  templateUrl: './menus.html',
  styleUrl: './menus.scss',
})
export class Menus implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private notify = inject(Notify);

  readonly tree = signal<MenuItem[]>([]);
  readonly loading = signal(false);
  readonly typeLabel = TYPE_LABEL;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.get<MenuItem[]>('admin/menus').subscribe({
      next: t => { this.tree.set(t); this.loading.set(false); },
      error: e => { this.loading.set(false); this.notify.error(e); },
    });
  }

  open(item: MenuItem | null = null, parentId: number | null = null): void {
    this.dialog.open(MenuDialog, { data: { item, parentId, tree: this.tree() }, width: '760px', maxWidth: '96vw', autoFocus: false })
      .afterClosed().subscribe(changed => changed && this.load());
  }

  /** Reorder siblings; nested lists are independent drop zones. */
  drop(list: MenuItem[], parentId: number | null, e: CdkDragDrop<MenuItem[]>): void {
    if (e.previousIndex === e.currentIndex) return;
    moveItemInArray(list, e.previousIndex, e.currentIndex);
    this.tree.update(t => [...t]);
    const items = list.map((m, i) => ({ id: m.id, parent_id: parentId, sort_order: i + 1 }));
    this.api.post<MenuItem[]>('admin/menus/reorder', { items }).subscribe({
      next: r => { this.notify.ok(r.message); this.tree.set(r.data); },
      error: err => { this.notify.error(err); this.load(); },
    });
  }

  toggle(item: MenuItem, visible: boolean): void {
    const { children, image_url, banner_url, ...rest } = item;
    void children; void image_url; void banner_url;
    this.api.put(`admin/menus/${item.id}`, { ...rest, record_status: visible ? 1 : 0 }).subscribe({
      next: () => { item.record_status = visible ? 1 : 0; this.tree.update(t => [...t]); this.notify.ok(visible ? 'Menu is now visible.' : 'Menu hidden from the public site.'); },
      error: e => { this.notify.error(e); this.load(); },
    });
  }

  async remove(item: MenuItem): Promise<void> {
    const extra = item.children.length ? `\n\nIts ${item.children.length} submenu(s) will move up one level.` : '';
    if (!(await this.notify.confirm({ title: 'Delete menu?', message: `“${item.label || item.menu_name}” will be deleted.${extra}`, confirm: 'Delete', danger: true }))) return;
    this.api.delete(`admin/menus/${item.id}`).subscribe({ next: r => { this.notify.ok(r.message); this.load(); }, error: e => this.notify.error(e) });
  }

  preview(): void {
    this.api.get<{ templates: { key: string; name: string; is_live: boolean }[] }>('admin/templates').subscribe(d => {
      const live = d.templates.find(t => t.is_live) ?? d.templates[0];
      this.dialog.open(PreviewDialog, { data: { key: live.key, name: 'Navigation', query: 'menus=all', customize: false }, width: '96vw', maxWidth: '1500px', autoFocus: false });
    });
  }

  target(m: MenuItem): string {
    if (m.link_type === 'external') return m.url ?? '';
    if (m.link_type === 'dropdown') return `${m.children.length} item(s)`;
    if (m.link_type === 'content_page') return `/page/${m.slug}`;
    return m.route ?? '';
  }
}
