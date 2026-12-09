import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../core/api.service';
import { Notify } from '../shared/notify';
import { PreviewDialog } from './preview-dialog';
import { HistoryRow, TemplateIndex, TemplateListItem } from './template-types';

/** Template gallery: browse, preview, customize, publish; publication history with rollback. */
@Component({
  selector: 'app-templates',
  imports: [DatePipe, RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, MatTooltipModule],
  templateUrl: './templates.html',
  styleUrl: './templates.scss',
})
export class Templates implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private notify = inject(Notify);

  readonly index = signal<TemplateIndex | null>(null);
  readonly history = signal<HistoryRow[]>([]);
  readonly busy = signal(false);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.get<TemplateIndex>('admin/templates').subscribe({ next: d => this.index.set(d), error: e => this.notify.error(e) });
    this.api.get<HistoryRow[]>('admin/templates/history').subscribe(h => this.history.set(h));
  }

  preview(t: TemplateListItem): void {
    this.dialog.open(PreviewDialog, { data: { key: t.key, name: t.name }, width: '96vw', maxWidth: '1500px', autoFocus: false, panelClass: 'preview-dialog' });
  }

  async publish(t: TemplateListItem): Promise<void> {
    const ok = await this.notify.confirm({
      title: `Publish “${t.name}”?`,
      message: `${t.has_draft ? 'Your saved draft customizations' : 'The default settings'} for this template will become the live website design.\n\nAll content (projects, menus, clients, media, AskPeds AI) stays exactly as it is. You can roll back at any time.`,
      confirm: 'Publish now', icon: 'rocket_launch',
    });
    if (!ok) return;
    this.busy.set(true);
    this.api.post(`admin/templates/${t.key}/publish`, { confirm: true }).subscribe({
      next: r => { this.busy.set(false); this.notify.ok(r.message); this.load(); },
      error: e => { this.busy.set(false); this.notify.error(e); },
    });
  }

  async rollback(row?: HistoryRow): Promise<void> {
    const ok = await this.notify.confirm({
      title: 'Roll back the live design?',
      message: row ? `Version #${row.id} (${row.template.name}) will be republished as the live design.` : 'The previously published version will become live again.',
      confirm: 'Roll back', icon: 'history',
    });
    if (!ok) return;
    this.api.post('admin/templates/rollback', { confirm: true, history_id: row?.id ?? null }).subscribe({
      next: r => { this.notify.ok(r.message); this.load(); },
      error: e => this.notify.error(e),
    });
  }

  sectionsOf(t: TemplateListItem): string[] {
    return t.defaults.sections.filter(s => s.visible).map(s => s.key).slice(0, 6);
  }
}
