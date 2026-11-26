import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HighAmountDirective } from '../../directives/high-amount.directive';
import { CurrencyCode } from '../../models/budget.model';
import { Expense } from '../../models/expense.model';
import { ConvertAmountPipe } from '../../pipes/convert-amount.pipe';
import { PaymentLabelPipe } from '../../pipes/payment-label.pipe';

/** Composant imbriqué représentant une ligne de dépense (@Input / @Output). */
@Component({
  selector: 'app-expense-item',
  standalone: true,
  imports: [
    NgClass,
    DatePipe,
    UpperCasePipe,
    RouterLink,
    PaymentLabelPipe,
    ConvertAmountPipe,
    HighAmountDirective,
  ],
  template: `
    <article
      [appHighAmount]="expense.amount"
      class="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:shadow-md sm:flex-row sm:items-center"
    >
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {{ expense.category | uppercase }}
          </span>
          <span
            class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
            [ngClass]="
              expense.paid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            "
          >
            {{ expense.paid ? 'Payée' : 'En attente' }}
          </span>
          @if (expense.amount >= 500) {
            <span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
              Montant élevé
            </span>
          }
        </div>

        <a
          [routerLink]="['/expenses', expense.id]"
          class="block text-base font-semibold text-slate-900 transition hover:text-teal-700"
        >
          {{ expense.label }}
        </a>

        <p class="text-xs text-slate-500">
          {{ expense.date | date: 'dd/MM/yyyy' }} · {{ expense.paymentMethod | paymentLabel }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        <span class="text-lg font-bold text-slate-900">
          {{ expense.amount | convertAmount: currency : rates }}
        </span>

        <div class="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            (click)="togglePaid.emit(expense)"
            class="rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
          >
            {{ expense.paid ? 'Marquer impayée' : 'Marquer payée' }}
          </button>
          <a
            [routerLink]="['/expenses/edit', expense.id]"
            class="rounded-md border border-teal-200 px-2.5 py-1 font-medium text-teal-700 hover:bg-teal-50"
          >
            Modifier
          </a>
          <button
            type="button"
            (click)="expense.id && deleteRequest.emit(expense.id)"
            class="rounded-md border border-rose-200 px-2.5 py-1 font-medium text-rose-700 hover:bg-rose-50"
          >
            Supprimer
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ExpenseItemComponent {
  @Input({ required: true }) expense!: Expense;
  @Input() currency: CurrencyCode = 'MAD';
  @Input() rates: Record<CurrencyCode, number> = { MAD: 1, EUR: 0.092, USD: 0.1 };
  @Output() togglePaid = new EventEmitter<Expense>();
  @Output() deleteRequest = new EventEmitter<string>();
}
