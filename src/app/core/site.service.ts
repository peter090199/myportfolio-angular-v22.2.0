import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import { MenuItem, SiteBootstrap, TemplateConfig } from './models';

/**
 * Common content/data layer for every template. Templates never fetch or own content —
 * they only change presentation. Loaded once from GET /api/public/site.
 */
@Injectable({ providedIn: 'root' })
export class SiteService {
  private api = inject(ApiService);
  private loading?: Promise<void>;

  readonly data = signal<SiteBootstrap | null>(null);
  readonly error = signal<string | null>(null);

  /** Admin preview overrides (only ever set inside the authenticated /preview route). */
  readonly previewConfig = signal<TemplateConfig | null>(null);
  readonly previewKey = signal<string | null>(null);
  readonly previewMenus = signal<MenuItem[] | null>(null);
  readonly isPreview = computed(() => !!this.previewConfig());

  readonly settings = computed(() => this.data()?.settings ?? {});
  readonly content = computed(() => this.data()?.content ?? { projects: [], clients: [], skills: [], experiences: [], services: [] });
  readonly menus = computed(() => this.previewMenus() ?? this.data()?.menus ?? []);
  readonly askpeds = computed(() => this.data()?.askpeds ?? null);
  readonly templateKey = computed(() => this.previewKey() ?? this.data()?.template.key ?? 'developer-portfolio');
  readonly config = computed<TemplateConfig | null>(() => this.previewConfig() ?? this.data()?.template.config ?? null);

  /** Visible sections, in template order. */
  readonly sections = computed(() => (this.config()?.sections ?? []).filter(s => s.visible).map(s => s.key));

  load(force = false): Promise<void> {
    if (this.loading && !force) return this.loading;
    this.loading = firstValueFrom(this.api.get<SiteBootstrap>('public/site'))
      .then(d => {
        this.data.set(d);
        this.error.set(null);
      })
      .catch(err => {
        this.error.set(ApiService.errorMessage(err, 'The website content could not be loaded.'));
        this.loading = undefined;
      });
    return this.loading;
  }
}
