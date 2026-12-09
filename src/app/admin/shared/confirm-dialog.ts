import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmData { title: string; message: string; confirm?: string; danger?: boolean; icon?: string; }

@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title class="t"><mat-icon [class.danger]="data.danger">{{ data.icon || (data.danger ? 'warning' : 'help') }}</mat-icon>{{ data.title }}</h2>
    <mat-dialog-content><p>{{ data.message }}</p></mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button [class.danger-btn]="data.danger" [mat-dialog-close]="true" cdkFocusInitial>{{ data.confirm || 'Confirm' }}</button>
    </mat-dialog-actions>
  `,
  styles: `
    .t { display: flex; align-items: center; gap: 10px; } .danger { color: #dc2626; }
    p { margin: 0; line-height: 1.6; white-space: pre-line; }
    .danger-btn { --mat-button-filled-container-color: #dc2626; --mat-button-filled-label-text-color: #fff; }
  `,
})
export class ConfirmDialog {
  data = inject<ConfirmData>(MAT_DIALOG_DATA);
}
