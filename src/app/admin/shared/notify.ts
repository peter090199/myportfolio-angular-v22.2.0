import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { ConfirmDialog, ConfirmData } from './confirm-dialog';

@Injectable({ providedIn: 'root' })
export class Notify {
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  ok(message: string | null | undefined): void {
    this.snack.open(message || 'Saved.', 'OK', { duration: 3000, panelClass: 'snack-success' });
  }

  error(err: unknown, fallback?: string): void {
    this.snack.open(ApiService.errorMessage(err, fallback), 'Dismiss', { duration: 6000, panelClass: 'snack-error' });
  }

  confirm(data: ConfirmData): Promise<boolean> {
    return firstValueFrom(this.dialog.open(ConfirmDialog, { data, width: '440px' }).afterClosed()).then(r => !!r);
  }
}
