import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyCode } from '../../models/budget.model';
import { Expense } from '../../models/expense.model';
import { ConvertAmountPipe } from '../../pipes/convert-amount.pipe';

/** Composant imbriqué affichant le résumé financier et la barre de budget mensuel. */
@Component({
  selector: 'app-expense-summary',
  standalone: true,
  imports: [NgClass, FormsModule, ConvertAmountPipe],
  template: `
    <div class="space-y-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Total global</p>
          <p class="mt-1 text-2xl font-bold text-slate-900">
            {{ totalAmount | convertAmount: currency : rates }}
          </p>
        </div>

        <div class="rounded-xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs">
          <p class="text-xs font-medium uppercase tracking-wide text-amber-700">Reste à payer</p>
          <p class="mt-1 text-2xl font-bold text-amber-800">
            {{ unpaidAmount | convertAmount: currency : rates }}
          </p>
        </div>

        <div class="rounded-xl border border-teal-200 bg-teal-50/70 p-4 shadow-xs">
          <p class="text-xs font-medium uppercase tracking-wide text-teal-700">Dépense max</p>
          <p class="mt-1 text-2xl font-bold text-teal-800">
            {{ maxAmount | convertAmount: currency : rates }}
          </p>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div>
            <span class="font-semibold text-slate-800">Budget mensuel :</span>
            <span class="ml-1 font-bold text-teal-700">
              {{ monthlyLimit | convertAmount: currency : rates }}
            </span>
            <span class="ml-2 text-xs text-slate-500">({{ usagePercent }}% utilisé)</span>
          </div>

          @if (!editing) {
            <button
              type="button"
              (click)="startEdit()"
              class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Modifier le plafond
            </button>
          } @else {
            <div class="flex items-center gap-2">
              <input
                type="number"
                min="100"
                [(ngModel)]="draftLimit"
                class="w-28 rounded-md border border-slate-300 px-2 py-1 text-xs focus:border-teal-500 focus:outline-none"
              />
              <button
                type="button"
                (click)="saveLimit()"
                class="rounded-md bg-teal-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-700"
              >
                OK
              </button>
              <button
                type="button"
                (click)="editing = false"
                class="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
            </div>
          }
        </div>

        <div class="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            class="h-full rounded-full transition-all duration-300"
            [style.width.%]="clampedPercent"
            [ngClass]="{
              'bg-teal-600': usagePercent < 80,
              'bg-amber-500': usagePercent >= 80 && usagePercent <= 100,
              'bg-rose-600': usagePercent > 100,
            }"
          ></div>
        </div>
      </div>
    </div>
  `,
})
export class ExpenseSummaryComponent {
  @Input() expenses: Expense[] = [];
  @Input() monthlyLimit = 5500;
  @Input() currency: CurrencyCode = 'MAD';
  @Input() rates: Record<CurrencyCode, number> = { MAD: 1, EUR: 0.092, USD: 0.1 };
  @Output() limitChange = new EventEmitter<number>();

  editing = false;
  draftLimit = 5500;

  get totalAmount(): number {
    return this.expenses.reduce((acc, e) => acc + e.amount, 0);
  }

  get unpaidAmount(): number {
    return this.expenses.filter((e) => !e.paid).reduce((acc, e) => acc + e.amount, 0);
  }

  get maxAmount(): number {
    return this.expenses.length ? Math.max(...this.expenses.map((e) => e.amount)) : 0;
  }

  get usagePercent(): number {
    if (!this.monthlyLimit) return 0;
    return Math.round((this.totalAmount / this.monthlyLimit) * 100);
  }

  get clampedPercent(): number {
    return Math.min(100, Math.max(0, this.usagePercent));
  }

  startEdit(): void {
    this.draftLimit = this.monthlyLimit;
    this.editing = true;
  }

  saveLimit(): void {
    if (this.draftLimit >= 100) {
      this.limitChange.emit(this.draftLimit);
      this.editing = false;
    }
  }
}
