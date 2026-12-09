import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { SiteService } from '../../core/site.service';
import { ProjectCard } from '../../shared/project-card/project-card';

/** Projects section on the landing page (published projects, featured first). */
@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [RouterLink, MatButtonToggleModule, MatIconModule, ProjectCard],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  site = inject(SiteService);
  readonly filter = signal('All');
  readonly limit = 6;

  readonly projects = computed(() => this.site.content().projects);
  readonly filters = computed(() => ['All', ...new Set(this.projects().map(p => p.category).filter((c): c is string => !!c))]);
  readonly filteredProjects = computed(() => {
    const f = this.filter();
    return (f === 'All' ? this.projects() : this.projects().filter(p => p.category === f)).slice(0, this.limit);
  });
  readonly list = computed(() => this.site.config()?.projectCardStyle === 'list');

  setFilter(filter: string): void {
    this.filter.set(filter);
  }
}
