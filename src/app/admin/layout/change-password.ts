import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ApiService } from '../../core/api.service';
import { Notify } from '../shared/notify';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Change password</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <mat-form-field class="w-100"><mat-label>Current password</mat-label><input matInput type="password" formControlName="current_password" autocomplete="current-password" /></mat-form-field>
        <mat-form-field class="w-100"><mat-label>New password</mat-label><input matInput type="password" formControlName="password" autocomplete="new-password" />
          <mat-hint>At least 10 characters with upper & lower case letters and a number.</mat-hint></mat-form-field>
        <mat-form-field class="w-100"><mat-label>Confirm new password</mat-label><input matInput type="password" formControlName="password_confirmation" autocomplete="new-password" /></mat-form-field>
        @if (error()) { <p style="color:#b91c1c">{{ error() }}</p> }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button type="submit" [disabled]="form.invalid || busy()">Update password</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class ChangePasswordDialog {
  private api = inject(ApiService);
  private notify = inject(Notify);
  private ref = inject(MatDialogRef<ChangePasswordDialog>);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  form = inject(FormBuilder).nonNullable.group({
    current_password: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(10)]],
    password_confirmation: ['', Validators.required],
  });

  save(): void {
    this.busy.set(true);
    this.api.post('admin/auth/change-password', this.form.getRawValue()).subscribe({
      next: r => { this.notify.ok(r.message); this.ref.close(); },
      error: e => { this.busy.set(false); this.error.set(ApiService.errorMessage(e)); },
    });
  }
}
