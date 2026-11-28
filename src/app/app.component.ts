import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { ExpenseFormComponent } from './components/expense-form/expense-form.component';
import { HeaderComponent } from './components/header/header.component';
import { ExpenseService } from './services/expense.service';
import { ModalService } from './services/modal.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, ExpenseFormComponent, ConfirmDialogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class App {
  readonly title = 'BudgetZen';
  readonly modal = inject(ModalService);
  private readonly expenseService = inject(ExpenseService);

  confirmDelete(): void {
    const target = this.modal.deleteTarget();
    if (!target?.expense.id) {
      this.modal.closeDeleteConfirm();
      return;
    }

    this.expenseService.deleteExpense(target.expense.id).subscribe(() => {
      this.modal.closeDeleteConfirm();
      target.onDeleted?.();
    });
  }
}
