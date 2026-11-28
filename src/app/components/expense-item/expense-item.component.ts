import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { Component, EventEmitter, HostBinding, Input, Output } from '@angular/core';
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
      class="flex h-full flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:shadow-md"
    >
      <div class="flex items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="whitespace-nowrap rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {{ expense.category | uppercase }}
          </span>
          <span
            class="whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold"
            [ngClass]="
              expense.paid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            "
          >
            {{ expense.paid ? 'Payée' : 'En attente' }}
          </span>
          @if (expense.amount >= 500) {
            <span class="whitespace-nowrap rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
              Montant élevé
            </span>
          }
        </div>

        <span class="shrink-0 whitespace-nowrap text-lg font-bold text-slate-900">
          {{ expense.amount | convertAmount: currency : rates }}
        </span>
      </div>

      <div class="flex flex-wrap items-end justify-between gap-3">
        <div class="min-w-0">
          <a
            [routerLink]="['/expenses', expense.id]"
            class="block truncate text-base font-semibold text-slate-900 transition hover:text-teal-700"
          >
            {{ expense.label }}
          </a>
          <p class="text-xs text-slate-500">
            {{ expense.date | date: 'dd/MM/yyyy' }} · {{ expense.paymentMethod | paymentLabel }}
          </p>
        </div>

        <div class="flex shrink-0 items-center gap-1.5 text-xs">
          <button
            type="button"
            (click)="togglePaid.emit(expense)"
            class="whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
          >
            {{ expense.paid ? 'Marquer impayée' : 'Marquer payée' }}
          </button>
          <button
            type="button"
            (click)="editRequest.emit(expense)"
            class="whitespace-nowrap rounded-md border border-teal-200 px-2.5 py-1 font-medium text-teal-700 hover:bg-teal-50"
          >
            Modifier
          </button>
          <button
            type="button"
            (click)="deleteRequest.emit(expense)"
            class="whitespace-nowrap rounded-md border border-rose-200 px-2.5 py-1 font-medium text-rose-700 hover:bg-rose-50"
          >
            Supprimer
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ExpenseItemComponent {
  @HostBinding('class') readonly hostClass = 'block h-full';

  @Input({ required: true }) expense!: Expense;
  @Input() currency: CurrencyCode = 'MAD';
  @Input() rates: Record<CurrencyCode, number> = { MAD: 1, EUR: 0.092, USD: 0.1 };
  @Output() togglePaid = new EventEmitter<Expense>();
  @Output() editRequest = new EventEmitter<Expense>();
  @Output() deleteRequest = new EventEmitter<Expense>();
}
