import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/api.service';
import { DynamicForm } from '../shared/dynamic-form';
import { buildForm, cleanValue } from '../shared/field-defs';
import { Notify } from '../shared/notify';
import { CrudConfig } from './crud-types';

export interface CrudDialogData { config: CrudConfig; id: number | null; }

@Component({
  selector: 'app-crud-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatProgressBarModule, DynamicForm],
  template: `
    <h2 mat-dialog-title>{{ data.id ? 'Edit' : 'New' }} {{ data.config.singular }}</h2>
    @if (loading()) { <mat-progress-bar mode="indeterminate" /> }
    <mat-dialog-content>
      @if (form(); as f) {
        <form id="crud-form" (submit)="$event.preventDefault(); save()" novalidate><app-dynamic-form [fields]="data.config.fields" [form]="f" /></form>
      }
      @if (formError()) { <p class="err" role="alert"><mat-icon>error</mat-icon>{{ formError() }}</p> }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close type="button">Cancel</button>
      <button mat-flat-button type="submit" form="crud-form" [disabled]="saving() || !form()"><mat-icon>save</mat-icon>{{ saving() ? 'Saving…' : 'Save' }}</button>
    </mat-dialog-actions>
  `,
  styles: `.err { display: flex; gap: 8px; align-items: center; color: #b91c1c; }`,
})
export class CrudDialog implements OnInit {
  data = inject<CrudDialogData>(MAT_DIALOG_DATA);
  private ref = inject(MatDialogRef<CrudDialog>);
  private api = inject(ApiService);
  private notify = inject(Notify);

  readonly form = signal<FormGroup | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);

  ngOnInit(): void {
    if (!this.data.id) {
      this.form.set(buildForm(this.data.config.fields));
      return;
    }
    this.loading.set(true);
    this.api.get<Record<string, any>>(`${this.data.config.endpoint}/${this.data.id}`).subscribe({
      next: row => {
        // Normalise relations to plain form values.
        if (Array.isArray(row['images'])) row['images'] = row['images'].map((i: any) => ({ path: i.path, caption: i.caption }));
        this.form.set(buildForm(this.data.config.fields, row));
        this.loading.set(false);
      },
      error: e => { this.loading.set(false); this.notify.error(e); this.ref.close(); },
    });
  }

  save(): void {
    const f = this.form();
    if (!f) return;
    if (f.invalid) {
      f.markAllAsTouched();
      this.formError.set('Please fix the highlighted fields.');
      return;
    }
    this.saving.set(true);
    this.formError.set(null);
    const body = cleanValue(this.data.config.fields, f.getRawValue());
    const req = this.data.id ? this.api.put(`${this.data.config.endpoint}/${this.data.id}`, body) : this.api.post(this.data.config.endpoint, body);
    req.subscribe({
      next: r => { this.notify.ok(r.message); this.ref.close(true); },
      error: (e: unknown) => {
        this.saving.set(false);
        if (e instanceof HttpErrorResponse && e.status === 422 && e.error?.errors) {
          for (const [key, msgs] of Object.entries(e.error.errors as Record<string, string[]>)) {
            f.get(key.split('.')[0])?.setErrors({ server: msgs[0] });
          }
          f.markAllAsTouched();
        }
        this.formError.set(ApiService.errorMessage(e));
      },
    });
  }
}
