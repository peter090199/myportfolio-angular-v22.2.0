import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/api.service';
import { Notify } from '../shared/notify';
import { SETTINGS_GROUPS, SETTINGS_SECTIONS } from './settings-schema';
import { SettingsGroupCard } from './settings-group-card';

/** Portfolio Content / Domain & SEO / Website Settings — chosen by route data `section`. */
@Component({
  selector: 'app-settings-page',
  imports: [MatProgressBarModule, SettingsGroupCard],
  template: `
    <div class="admin-page narrow">
      <div class="admin-page-head"><div><h1>{{ meta().title }}</h1><p>{{ meta().subtitle }}</p></div></div>
      @if (!values()) { <mat-progress-bar mode="indeterminate" /> }
      @for (g of groups(); track g.group) {
        <app-settings-group-card [group]="g" [values]="values()?.[g.group] ?? null" />
      }
    </div>
  `,
  styles: `.narrow { max-width: 980px; }`,
})
export class SettingsPage implements OnInit {
  readonly section = input.required<string>();
  private api = inject(ApiService);
  private notify = inject(Notify);
  readonly values = signal<Record<string, Record<string, unknown>> | null>(null);
  readonly meta = computed(() => SETTINGS_SECTIONS[this.section()]);
  readonly groups = computed(() => this.meta().groups.map(g => SETTINGS_GROUPS[g]));

  ngOnInit(): void {
    this.api.get<Record<string, Record<string, unknown>>>('admin/settings').subscribe({ next: v => this.values.set(v), error: e => this.notify.error(e) });
  }
}
