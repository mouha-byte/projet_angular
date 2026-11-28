import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <p class="text-4xl font-extrabold text-teal-600">404</p>
      <h1 class="mt-2 text-lg font-bold text-slate-900">Page introuvable</h1>
      <p class="mt-1 text-sm text-slate-500">La route demandée n'existe pas dans BudgetZen.</p>
      <a
        routerLink="/expenses"
        class="mt-5 inline-block rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
      >
        Retour au journal
      </a>
    </section>
  `,
})
export class NotFoundComponent {}
