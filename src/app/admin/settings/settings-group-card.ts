import { Component, OnChanges, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';
import { DynamicForm } from '../shared/dynamic-form';
import { buildForm, cleanValue } from '../shared/field-defs';
import { Notify } from '../shared/notify';
import { SettingsGroup } from './settings-schema';

@Component({
  selector: 'app-settings-group-card',
  imports: [MatButtonModule, MatIconModule, DynamicForm],
  template: `
    <section class="admin-card card">
      <header><mat-icon>{{ group().icon }}</mat-icon><div><h2>{{ group().title }}</h2>@if (group().description) {<p>{{ group().description }}</p>}</div></header>
      @if (form(); as f) {
        <form (submit)="$event.preventDefault(); save()" novalidate>
          <app-dynamic-form [fields]="group().fields" [form]="f" />
          <div class="actions">
            @if (error()) { <span class="err">{{ error() }}</span> }
            <button mat-flat-button type="submit" [disabled]="busy()"><mat-icon>save</mat-icon>Save {{ group().title.toLowerCase() }}</button>
          </div>
        </form>
      }
    </section>
  `,
  styles: `
    .card { margin-bottom: 16px; }
    header { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 18px;
      > .mat-icon { color: var(--mat-sys-primary); background: var(--mat-sys-primary-container); border-radius: 10px; padding: 8px; box-sizing: content-box; }
      h2 { margin: 0; font: 600 1.05rem Inter, sans-serif; } p { margin: 4px 0 0; color: var(--mat-sys-on-surface-variant); font-size: 14px; } }
    .actions { display: flex; justify-content: flex-end; align-items: center; gap: 12px; } .err { color: #b91c1c; font-size: 14px; }
  `,
})
export class SettingsGroupCard implements OnChanges {
  readonly group = input.required<SettingsGroup>();
  readonly values = input<Record<string, unknown> | null>(null);
  private api = inject(ApiService);
  private notify = inject(Notify);
  readonly form = signal<FormGroup | null>(null);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  ngOnChanges(): void {
    if (this.values()) this.form.set(buildForm(this.group().fields, this.values()!));
  }

  save(): void {
    const f = this.form();
    if (!f) return;
    if (f.invalid) { f.markAllAsTouched(); this.error.set('Please fix the highlighted fields.'); return; }
    this.busy.set(true);
    this.error.set(null);
    this.api.put(`admin/settings/${this.group().group}`, cleanValue(this.group().fields, f.getRawValue())).subscribe({
      next: r => { this.busy.set(false); f.markAsPristine(); this.notify.ok(r.message); },
      error: (e: unknown) => {
        this.busy.set(false);
        if (e instanceof HttpErrorResponse && e.error?.errors) {
          for (const [k, msgs] of Object.entries(e.error.errors as Record<string, string[]>)) f.get(k.split('.')[0])?.setErrors({ server: msgs[0] });
        }
        this.error.set(ApiService.errorMessage(e));
      },
    });
  }
}
