import { NgClass } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  template: `
    <section class="mx-auto mt-6 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="mb-5 text-center">
        <span
          class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-lg font-extrabold text-white shadow-xs"
        >
          BZ
        </span>
        <h1 class="mt-3 text-xl font-bold text-slate-900">
          {{ isRegister() ? 'Créer un compte BudgetZen' : 'Connexion à BudgetZen' }}
        </h1>
        <p class="mt-1 text-xs text-slate-500">
          Chaque utilisateur dispose de ses dépenses et de son budget mensuel personnel.
        </p>
      </div>

      <div class="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
        <button
          type="button"
          (click)="switchMode(false)"
          class="rounded-lg py-2 transition"
          [ngClass]="!isRegister() ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'"
        >
          Se connecter
        </button>
        <button
          type="button"
          (click)="switchMode(true)"
          class="rounded-lg py-2 transition"
          [ngClass]="isRegister() ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'"
        >
          Créer un compte
        </button>
      </div>

      <form [formGroup]="authForm" (ngSubmit)="onSubmit()" class="space-y-4">
        @if (isRegister()) {
          <div>
            <label for="name" class="block text-sm font-medium text-slate-700">Nom complet *</label>
            <input
              id="name"
              type="text"
              formControlName="name"
              placeholder="Ex : Nadia"
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
            @if (isInvalid('name')) {
              <p class="mt-1 text-xs text-rose-600">Le nom est requis (min. 2 caractères).</p>
            }
          </div>
        }

        <div>
          <label for="email" class="block text-sm font-medium text-slate-700">Email *</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            placeholder="sara@budgetzen.ma"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
          @if (isInvalid('email')) {
            <p class="mt-1 text-xs text-rose-600">Entrez une adresse email valide.</p>
          }
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-slate-700">Mot de passe *</label>
          <input
            id="password"
            type="password"
            formControlName="password"
            placeholder="••••"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
          @if (isInvalid('password')) {
            <p class="mt-1 text-xs text-rose-600">Minimum 4 caractères requis.</p>
          }
        </div>

        @if (isRegister()) {
          <div>
            <label for="monthlyLimit" class="block text-sm font-medium text-slate-700">
              Budget mensuel initial (DT) *
            </label>
            <input
              id="monthlyLimit"
              type="number"
              min="100"
              formControlName="monthlyLimit"
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>
        }

        @if (errorMsg()) {
          <p class="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{{ errorMsg() }}</p>
        }

        <button
          type="submit"
          [disabled]="loading()"
          class="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-50"
        >
          {{ isRegister() ? 'Créer mon espace' : 'Se connecter' }}
        </button>
      </form>

      @if (!isRegister()) {
        <div class="mt-5 border-t border-slate-100 pt-4">
          <p class="mb-2 text-center text-xs font-medium text-slate-500">
            Comptes de démonstration (mot de passe : 1234)
          </p>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              (click)="fillDemo('sara@budgetzen.ma')"
              class="rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2 font-medium text-teal-800 hover:bg-teal-100"
            >
              Sara (12 000 DT)
            </button>
            <button
              type="button"
              (click)="fillDemo('youssef@budgetzen.ma')"
              class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              Youssef (7 000 DT)
            </button>
          </div>
        </div>
      }
    </section>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isRegister = signal(false);
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  readonly authForm = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    monthlyLimit: [6000, [Validators.min(100)]],
  });

  switchMode(registerMode: boolean): void {
    this.isRegister.set(registerMode);
    this.errorMsg.set('');
    const nameCtrl = this.authForm.controls.name;
    if (registerMode) {
      nameCtrl.setValidators([Validators.required, Validators.minLength(2)]);
    } else {
      nameCtrl.clearValidators();
    }
    nameCtrl.updateValueAndValidity();
  }

  fillDemo(email: string): void {
    this.authForm.patchValue({ email, password: '1234' });
  }

  isInvalid(field: 'name' | 'email' | 'password'): boolean {
    const ctrl = this.authForm.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  onSubmit(): void {
    if (this.authForm.invalid) {
      this.authForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');
    const { name, email, password, monthlyLimit } = this.authForm.getRawValue();

    const request$ = this.isRegister()
      ? this.auth.register(name, email, password, monthlyLimit)
      : this.auth.login(email, password);

    request$.subscribe({
      next: () => this.router.navigate(['/expenses']),
      error: (err: Error) => {
        this.errorMsg.set(err.message || 'Impossible de contacter JSON Server.');
        this.loading.set(false);
      },
    });
  }
}
