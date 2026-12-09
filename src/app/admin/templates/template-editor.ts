import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { MediaItem, TemplateConfig } from '../../core/models';
import { Notify } from '../shared/notify';
import { MediaPicker } from '../shared/media-picker';
import { PreviewFrame } from './preview-frame';
import { Device, TemplateIndex, TemplateOptions } from './template-types';

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero', about: 'About me', skills: 'Skills', projects: 'Projects', experience: 'Experience',
  services: 'Services', clients: 'Clients', askpeds: 'AskPeds AI', contact: 'Contact',
};

@Component({
  selector: 'app-template-editor',
  imports: [FormsModule, RouterLink, DragDropModule, MatExpansionModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule,
    MatSliderModule, MatButtonModule, MatButtonToggleModule, MatIconModule, MatTooltipModule, MatProgressBarModule, PreviewFrame],
  templateUrl: './template-editor.html',
  styleUrl: './template-editor.scss',
})
export class TemplateEditor implements OnInit {
  readonly key = input.required<string>();
  private api = inject(ApiService);
  private notify = inject(Notify);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  readonly name = signal('');
  readonly cfg = signal<TemplateConfig | null>(null);
  readonly saved = signal<string>('');
  readonly options = signal<TemplateOptions | null>(null);
  readonly isLive = signal(false);
  readonly device = signal<Device>('desktop');
  readonly busy = signal(false);
  readonly dirty = computed(() => !!this.cfg() && JSON.stringify(this.cfg()) !== this.saved());
  readonly labels = SECTION_LABELS;

  async ngOnInit(): Promise<void> {
    try {
      const [draft, idx] = await Promise.all([
        firstValueFrom(this.api.get<{ key: string; name: string; config: TemplateConfig }>(`admin/templates/${this.key()}/draft`)),
        firstValueFrom(this.api.get<TemplateIndex>('admin/templates')),
      ]);
      this.name.set(draft.name);
      this.cfg.set(draft.config);
      this.saved.set(JSON.stringify(draft.config));
      this.options.set(idx.options);
      this.isLive.set(idx.live?.key === this.key());
    } catch (e) {
      this.notify.error(e, 'Template not found.');
      this.router.navigate(['/admin/templates']);
    }
  }

  /** Immutable update of a nested config value: set('colors', 'primary', '#fff') or set('radius', null, 8). */
  set<K extends keyof TemplateConfig>(group: K, key: string | null, value: unknown): void {
    this.cfg.update(c => {
      if (!c) return c;
      if (key === null) return { ...c, [group]: value };
      return { ...c, [group]: { ...(c[group] as object), [key]: value } };
    });
  }

  toggleSection(i: number): void {
    this.cfg.update(c => c && { ...c, sections: c.sections.map((s, j) => (j === i ? { ...s, visible: !s.visible } : s)) });
  }

  dropSection(e: CdkDragDrop<unknown>): void {
    this.cfg.update(c => {
      if (!c) return c;
      const list = [...c.sections];
      moveItemInArray(list, e.previousIndex, e.currentIndex);
      return { ...c, sections: list };
    });
  }

  pickImage(group: 'branding' | 'hero', key: string): void {
    this.dialog.open(MediaPicker, { data: { multiple: false, category: group === 'hero' ? 'hero' : 'branding' }, width: '900px', maxWidth: '96vw' })
      .afterClosed().subscribe((items?: MediaItem[]) => items?.length && this.set(group, key, items[0].url));
  }

  saveDraft(): Promise<boolean> {
    const c = this.cfg();
    if (!c) return Promise.resolve(false);
    this.busy.set(true);
    return firstValueFrom(this.api.put<{ config: TemplateConfig }>(`admin/templates/${this.key()}/draft`, { config: c }))
      .then(r => {
        this.cfg.set(r.data.config);
        this.saved.set(JSON.stringify(r.data.config));
        this.notify.ok(r.message);
        return true;
      })
      .catch(e => { this.notify.error(e); return false; })
      .finally(() => this.busy.set(false));
  }

  async reset(): Promise<void> {
    if (!(await this.notify.confirm({ title: 'Reset to template defaults?', message: 'Your draft customizations for this template will be replaced by its original settings. The live site is not affected.', confirm: 'Reset draft', danger: true }))) return;
    this.api.post<{ config: TemplateConfig }>(`admin/templates/${this.key()}/reset`).subscribe({
      next: r => { this.cfg.set(r.data.config); this.saved.set(JSON.stringify(r.data.config)); this.notify.ok(r.message); },
      error: e => this.notify.error(e),
    });
  }

  discard(): void {
    if (this.saved()) this.cfg.set(JSON.parse(this.saved()));
  }

  async publish(): Promise<void> {
    const ok = await this.notify.confirm({
      title: `Publish “${this.name()}”?`,
      message: 'These settings will become the live public design immediately. Content is untouched, and you can roll back from the Templates page.',
      confirm: 'Publish', icon: 'rocket_launch',
    });
    if (!ok) return;
    if (this.dirty() && !(await this.saveDraft())) return;
    this.busy.set(true);
    this.api.post(`admin/templates/${this.key()}/publish`, { confirm: true }).subscribe({
      next: r => { this.busy.set(false); this.isLive.set(true); this.notify.ok(r.message); },
      error: e => { this.busy.set(false); this.notify.error(e); },
    });
  }
}
