import { Component, effect, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ApiService } from '../../core/api.service';
import { ProjectDetail as ProjectDetailModel } from '../../core/models';
import { SeoService } from '../../core/seo.service';
import { ProjectCard } from '../../shared/project-card/project-card';
import { Lightbox } from './lightbox';

/** /projects/:slug — e.g. /projects/payroll-system. Slugs come from the database. */
@Component({
  selector: 'app-project-detail',
  imports: [RouterLink, DatePipe, MatIconModule, MatProgressBarModule, MatDialogModule, ProjectCard],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetail {
  readonly slug = input.required<string>();
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private dialog = inject(MatDialog);

  readonly project = signal<ProjectDetailModel | null>(null);
  readonly notFound = signal(false);
  readonly statusLabel: Record<string, string> = { completed: 'Completed', in_progress: 'In progress', coming_soon: 'Coming soon', maintenance: 'Maintenance' };

  constructor() {
    effect(() => {
      const slug = this.slug();
      this.project.set(null);
      this.notFound.set(false);
      this.api.get<ProjectDetailModel>(`public/projects/${encodeURIComponent(slug)}`).subscribe({
        next: p => {
          this.project.set(p);
          this.seo.set({ title: p.name, description: p.short_description, image: p.cover_url, path: `/projects/${p.slug}` });
          window.scrollTo({ top: 0 });
        },
        error: () => this.notFound.set(true),
      });
    });
  }

  paragraphs(text: string | null): string[] {
    return (text || '').split(/\n{2,}/).filter(Boolean);
  }

  open(index: number): void {
    const p = this.project();
    if (!p) return;
    this.dialog.open(Lightbox, { data: { images: p.images, index }, maxWidth: '96vw', panelClass: 'lightbox-panel' });
  }
}
