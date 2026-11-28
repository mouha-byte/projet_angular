import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Popup réutilisable de confirmation avant suppression. */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      (click)="cancelled.emit()"
    >
      <div
        role="dialog"
        aria-modal="true"
        class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        (click)="$event.stopPropagation()"
      >
        <div class="flex items-start gap-3">
          <span
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-base font-bold text-rose-600"
          >
            !
          </span>
          <div>
            <h2 class="text-base font-bold text-slate-900">{{ title }}</h2>
            <p class="mt-1 text-sm text-slate-600">{{ message }}</p>
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-2">
          <button
            type="button"
            (click)="cancelled.emit()"
            class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Annuler
          </button>
          <button
            type="button"
            (click)="confirmed.emit()"
            class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-rose-700"
          >
            Confirmer la suppression
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) message!: string;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
