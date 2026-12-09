import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/api.service';
import { PageMeta, ProjectCard as ProjectCardModel } from '../../core/models';
import { SeoService } from '../../core/seo.service';
import { SiteService } from '../../core/site.service';
import { ProjectCard } from '../../shared/project-card/project-card';

/** /projects — full, paginated listing (also the target of "project listing" menu links). */
@Component({
  selector: 'app-project-list',
  imports: [MatButtonToggleModule, MatPaginatorModule, MatProgressBarModule, ProjectCard],
  template: `
    <section class="p-section">
      <div class="p-container">
        <div class="p-head">
          <span class="p-eyebrow">Portfolio</span>
          <h1 class="p-title">All projects</h1>
          @if (site.settings().projects_intro) { <p class="p-lead">{{ site.settings().projects_intro }}</p> }
        </div>
        @if (categories().length > 1) {
          <mat-button-toggle-group class="filters" [value]="category() || 'All'" (change)="setCategory($event.value)" hideSingleSelectionIndicator aria-label="Category">
            <mat-button-toggle value="All">All</mat-button-toggle>
            @for (c of categories(); track c) { <mat-button-toggle [value]="c">{{ c }}</mat-button-toggle> }
          </mat-button-toggle-group>
        }
        @if (loading()) { <mat-progress-bar mode="indeterminate" /> }
        <div class="grid">
          @for (p of items(); track p.id) { <app-project-card class="reveal" [project]="p" /> }
          @empty { @if (!loading()) { <p class="p-muted">No published projects in this category yet.</p> } }
        </div>
        @if (meta() && meta()!.last_page > 1) {
          <mat-paginator [length]="meta()!.total" [pageSize]="meta()!.per_page" [pageIndex]="meta()!.current_page - 1" (page)="onPage($event)" hidePageSize />
        }
      </div>
    </section>
  `,
  styles: `
    .filters { margin-bottom: 28px; --mat-button-toggle-shape: 999px; --mat-button-toggle-selected-state-background-color: var(--tpl-primary); --mat-button-toggle-selected-state-text-color: var(--tpl-on-primary); }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 22px; margin-bottom: 24px; }
    :host-context([data-card='list']) .grid { grid-template-columns: 1fr; }
    mat-paginator { background: transparent; }
  `,
})
export class ProjectList implements OnInit {
  readonly category = input<string | undefined>(undefined); // ?category= query param
  site = inject(SiteService);
  private api = inject(ApiService);
  private router = inject(Router);
  private seo = inject(SeoService);

  readonly items = signal<ProjectCardModel[]>([]);
  readonly meta = signal<PageMeta | null>(null);
  readonly loading = signal(false);
  readonly categories = computed(() => [...new Set(this.site.content().projects.map(p => p.category).filter((c): c is string => !!c))]);

  ngOnInit(): void {
    this.seo.set({ title: 'Projects', description: this.site.settings().projects_intro, path: '/projects' });
    this.fetch(1);
  }

  setCategory(c: string): void {
    this.router.navigate(['/projects'], { queryParams: { category: c === 'All' ? null : c } }).then(() => this.fetch(1));
  }

  onPage(e: PageEvent): void {
    this.fetch(e.pageIndex + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private fetch(page: number): void {
    this.loading.set(true);
    const category = new URLSearchParams(location.search).get('category') ?? this.category();
    this.api.page<ProjectCardModel>('public/projects', { page, per_page: 12, category }).subscribe({
      next: r => { this.items.set(r.data); this.meta.set(r.meta); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
