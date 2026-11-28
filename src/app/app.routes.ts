import { Routes } from '@angular/router';
import { BudgetSettingsComponent } from './components/budget-settings/budget-settings.component';
import { ExpenseDetailComponent } from './components/expense-detail/expense-detail.component';
import { ExpenseListComponent } from './components/expense-list/expense-list.component';
import { LoginComponent } from './components/login/login.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { StatsPageComponent } from './components/stats-page/stats-page.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'expenses', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'expenses', component: ExpenseListComponent, canActivate: [authGuard] },
  { path: 'expenses/:id', component: ExpenseDetailComponent, canActivate: [authGuard] },
  { path: 'statistiques', component: StatsPageComponent, canActivate: [authGuard] },
  { path: 'budget', component: BudgetSettingsComponent, canActivate: [authGuard] },
  { path: '**', component: NotFoundComponent },
];
