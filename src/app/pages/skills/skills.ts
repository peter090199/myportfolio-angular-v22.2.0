import { Component, computed, inject } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SiteService } from '../../core/site.service';
import { SkillItem } from '../../core/models';

@Component({
  selector: 'app-skills',
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
  imports: [MatProgressBarModule],
})
export class Skills {
  site = inject(SiteService);
  readonly skills = computed(() => this.site.content().skills);

  /** Grouped by category, preserving admin ordering. */
  readonly groups = computed(() => {
    const map = new Map<string, SkillItem[]>();
    for (const s of this.skills()) {
      const k = s.category || 'Skills';
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    return [...map.entries()].map(([name, items]) => ({ name, items }));
  });
}
