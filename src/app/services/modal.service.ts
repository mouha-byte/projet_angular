import { Injectable, signal } from '@angular/core';
import { Expense } from '../models/expense.model';

/** Service léger gérant l'ouverture des popups (ajout/modification et confirmation suppression). */
@Injectable({
  providedIn: 'root',
})
export class ModalService {
  readonly formOpen = signal(false);
  readonly editingExpense = signal<Expense | null>(null);
  readonly deleteTarget = signal<{ expense: Expense; onDeleted?: () => void } | null>(null);

  openAdd(): void {
    this.editingExpense.set(null);
    this.formOpen.set(true);
  }

  openEdit(expense: Expense): void {
    this.editingExpense.set(expense);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingExpense.set(null);
  }

  openDeleteConfirm(expense: Expense, onDeleted?: () => void): void {
    this.deleteTarget.set({ expense, onDeleted });
  }

  closeDeleteConfirm(): void {
    this.deleteTarget.set(null);
  }
}
