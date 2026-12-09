import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../core/api.service';
import { CrudPage } from '../crud/crud-page';
import { CrudDialog } from '../crud/crud-dialog';
import { CRUD_CONFIGS } from '../crud/crud-configs';
import { SettingsGroupCard } from '../settings/settings-group-card';
import { SETTINGS_GROUPS } from '../settings/settings-schema';
import { Notify } from '../shared/notify';

interface Analytics {
  conversations: number; questions: number; answered: number; answer_rate: number;
  top_intents: { intent: string; total: number }[];
  top_knowledge: { id: number; question: string; hits: number }[];
  unanswered: { text: string; total: number; last_asked: string }[];
  daily: { day: string; total: number }[];
}
interface TestReply { reply: string; intent: string | null; confidence: number; answered: boolean; related_questions: string[]; }

@Component({
  selector: 'app-askpeds-admin',
  imports: [DatePipe, FormsModule, MatTabsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatProgressBarModule, CrudPage, SettingsGroupCard],
  templateUrl: './askpeds.html',
  styleUrl: './askpeds.scss',
})
export class AskPedsAdmin implements OnInit {
  private api = inject(ApiService);
  private notify = inject(Notify);
  private dialog = inject(MatDialog);

  readonly analytics = signal<Analytics | null>(null);
  readonly settings = signal<Record<string, unknown> | null>(null);
  readonly behaviour = SETTINGS_GROUPS['askpeds'];
  readonly test = signal<{ q: string; r: TestReply }[]>([]);
  readonly testing = signal(false);
  question = '';

  ngOnInit(): void {
    this.loadAnalytics();
    this.api.get<Record<string, Record<string, unknown>>>('admin/settings').subscribe(v => this.settings.set(v['askpeds'] ?? {}));
  }

  loadAnalytics(): void {
    this.api.get<Analytics>('admin/askpeds/analytics').subscribe({ next: a => this.analytics.set(a), error: e => this.notify.error(e) });
  }

  maxDaily(): number {
    return Math.max(1, ...(this.analytics()?.daily ?? []).map(d => d.total));
  }

  ask(): void {
    const q = this.question.trim();
    if (!q) return;
    this.testing.set(true);
    this.api.post<TestReply>('admin/askpeds/test', { message: q }).subscribe({
      next: r => { this.test.update(t => [{ q, r: r.data }, ...t].slice(0, 20)); this.testing.set(false); this.question = ''; },
      error: e => { this.testing.set(false); this.notify.error(e); },
    });
  }

  /** Turn an unanswered visitor question into a new knowledge entry. */
  teach(text: string): void {
    const cfg = { ...CRUD_CONFIGS['ai-knowledge'], fields: CRUD_CONFIGS['ai-knowledge'].fields.map(f => (f.key === 'question' ? { ...f, default: text } : f)) };
    this.dialog.open(CrudDialog, { data: { config: cfg, id: null }, width: '820px', maxWidth: '96vw', autoFocus: false })
      .afterClosed().subscribe(ok => ok && this.loadAnalytics());
  }
}
