# Rapport de Projet Angular — BudgetZen

## 1. Présentation générale

**BudgetZen** est une application web Angular pleine largeur de gestion des dépenses personnelles multi-utilisateurs, conçue pour être **simple, claire et complète** vis-à-vis de chaque critère du barème :

- **Authentification multi-utilisateurs (`/login`)** : connexion, inscription avec budget initial et isolation des dépenses et du plafond mensuel par utilisateur (`Sara`, `Youssef` ou nouveau compte) via `AuthService` et `authGuard`.
- **Base de données JSON Server** (`db.json`) avec 3 ressources (`/users`, `/budgets`, `/expenses` — 26 dépenses dont 22 pour Sara et 4 pour Youssef).
- **Appels à des API multiples** :
  - API REST locale **JSON Server** (`http://localhost:3000/users`, `/budgets`, `/expenses`)
  - API publique externe de taux de change (`https://open.er-api.com/v6/latest/MAD`) avec repli hors-ligne (`catchError`)
- **Popups modales dédiées** :
  - Ajout / modification d'une dépense (`ExpenseFormComponent`)
  - Confirmation avant suppression (`ConfirmDialogComponent`)
  - Filtrage & tri avancé par date (`DateFilterModalComponent` : durée rapide, mois précis, plage Du/Au, tri croissant/décroissant)
- **Barre de filtres sur une ligne & pagination** : recherche texte, catégorie, statut, mode de paiement, seuil de montant, bouton **`Filtre date`**, tri, réinitialisation et **pagination à 10 éléments par page**.
- **Design pleine largeur & identité visuelle** : mise en page `w-full`, grille 2 colonnes à cartes uniformes (`114px`), palette `slate / teal / emerald / amber / rose` et **icône personnalisée** (`favicon.svg` + `favicon.ico`).
- **Tests unitaires** : **12 fichiers de tests (19 tests)** exécutés avec **Vitest**.

---

## 2. Architecture du projet

```text
projet angular/
├── db.json                                              # Base JSON Server (/users, /budgets, /expenses)
├── docs/screenshots/                                    # Captures d'écran de l'application
├── public/
│   ├── favicon.svg                                      # Icône SVG BudgetZen ("BZ")
│   └── favicon.ico                                      # Icône ICO de repli
└── src/
    ├── index.html                                       # Page hôte (<app-root> + favicon BudgetZen)
    ├── styles.css                                       # Point d'entrée Tailwind CSS
    └── app/
        ├── app.config.ts                                # provideRouter + provideHttpClient
        ├── app.routes.ts                                # '', login, expenses, expenses/:id, statistiques, budget, **
        ├── app.component.ts / .html                     # Coque pleine largeur + Header + Modales globales
        ├── guards/
        │   └── auth.guard.ts                            # Protection des routes privées (CanActivateFn)
        ├── models/
        │   ├── user.model.ts                            # Interface User
        │   ├── expense.model.ts                         # Interface Expense (avec userId)
        │   └── budget.model.ts                          # BudgetConfig, CurrencyCode, ExchangeRatesResponse
        ├── services/
        │   ├── auth.service.ts / .spec.ts               # Connexion, inscription, session localStorage
        │   ├── expense.service.ts / .spec.ts            # CRUD HTTP /expenses filtré par userId
        │   ├── budget.service.ts / .spec.ts             # HTTP /budgets par userId + API open.er-api.com
        │   └── modal.service.ts                         # État partagé des popups ajout/édition/suppression
        ├── pipes/
        │   ├── payment-label.pipe.ts / .spec.ts         # Pipe personnalisé (paymentLabel)
        │   └── convert-amount.pipe.ts / .spec.ts        # Pipe personnalisé (convertAmount)
        ├── directives/
        │   └── high-amount.directive.ts / .spec.ts      # Directive personnalisée [appHighAmount]
        └── components/
            ├── login/login.component.ts                 # Page /login (connexion + inscription + comptes démo)
            ├── header/header.component.ts               # Barre pleine largeur, routes, devise, utilisateur, + Ajouter
            ├── expense-summary/expense-summary.component.ts     # Composant imbriqué (3 KPI + jauge budget)
            ├── expense-item/expense-item.component.ts / .spec.ts# Composant imbriqué (carte uniforme 2 lignes)
            ├── expense-list/expense-list.component.ts / .spec.ts# Page /expenses (filtres 1 ligne + pagination 10/page)
            ├── date-filter-modal/date-filter-modal.component.ts / .spec.ts # Popup filtrage par date
            ├── expense-form/expense-form.component.ts / .spec.ts# Popup modale d'ajout et de modification
            ├── confirm-dialog/confirm-dialog.component.ts / .spec.ts # Popup de confirmation suppression
            ├── expense-detail/expense-detail.component.ts       # Page /expenses/:id
            ├── stats-page/stats-page.component.ts               # Page /statistiques
            ├── budget-settings/budget-settings.component.ts     # Page /budget
            └── not-found/not-found.component.ts                 # Page 404 (**)
```

---

## 3. Correspondance avec le barème

### 3.1 Composants Angular (Minimum 4 composants) — 4 pts
**13 composants** autonomes (standalone), chacun avec une responsabilité claire : `App`, `HeaderComponent`, `LoginComponent`, `ExpenseListComponent`, `ExpenseSummaryComponent`, `ExpenseItemComponent`, `ExpenseFormComponent`, `ConfirmDialogComponent`, `DateFilterModalComponent`, `ExpenseDetailComponent`, `StatsPageComponent`, `BudgetSettingsComponent`, `NotFoundComponent`.

### 3.2 Composants Imbriqués — 4 pts
- **`App`** imbrique `<app-header>`, `<app-expense-form [expense]="..." (closed)="...">` et `<app-confirm-dialog [title]="..." [message]="..." (confirmed)="..." (cancelled)="...">`.
- **`ExpenseListComponent`** imbrique `<app-expense-summary [expenses]="..." (limitChange)="...">`, `<app-expense-item [expense]="..." (togglePaid)="..." (editRequest)="..." (deleteRequest)="...">` et `<app-date-filter-modal [state]="..." (applied)="..." (closed)="...">`.

### 3.3 Services Angular partagés entre composants — 5 pts
- `AuthService` partage l'utilisateur connecté (`currentUser$`) entre `HeaderComponent`, `LoginComponent`, `authGuard`, `ExpenseService` et `BudgetService`.
- `ExpenseService` et `BudgetService` partagent respectivement `expenses$`, `loading$`, `error$`, `monthlyLimit$`, `currency$` et `rates$` via `BehaviorSubject`.
- `ModalService` coordonne les popups d'ajout, d'édition et de confirmation de suppression depuis `HeaderComponent`, `ExpenseListComponent` et `ExpenseDetailComponent`.

### 3.4 Services HTTP (JSON Server + API externe) — 3 pts
- `provideHttpClient()` configuré dans `src/app/app.config.ts`.
- **JSON Server** (`db.json`) : `/users`, `/budgets`, `/expenses` (`GET`, `POST`, `PATCH`, `DELETE`).
- **API publique externe** : `https://open.er-api.com/v6/latest/MAD` avec repli automatique (`catchError`).

### 3.5 Formulaires + validation — 5 pts
- **Popup d'ajout / édition** (`ExpenseFormComponent`) : `ReactiveFormsModule` + `FormBuilder` avec `Validators.required`, `Validators.minLength(3)`, `Validators.min(1)`, `Validators.max(100000)` et le validateur personnalisé `notBlankValidator`.
- **Page de connexion / inscription** (`LoginComponent`) : formulaire réactif validant `email`, `password` (`minLength(4)`), `name` et `monthlyLimit` en mode création de compte.

### 3.6 Directives et pipes (prédéfinis et personnalisés) — 3 pts
- **Directives prédéfinies** : `@if`, `@for`, `[ngClass]`.
- **Directive personnalisée** : `[appHighAmount]` (`Renderer2` pour bordure rouge et fond rose si `>= 500 DH`).
- **Pipes prédéfinis** : `date:'dd/MM/yyyy'`, `number:'1.4-4'`, `uppercase`, `async`.
- **Pipes personnalisés** : `paymentLabel` et `convertAmount`.

### 3.7 Routing — 3 pts
Configuré dans `src/app/app.routes.ts` avec protection par `authGuard` :
- `''` → redirection vers `/expenses`
- `'login'` → `LoginComponent`
- `'expenses'` → `ExpenseListComponent` (`canActivate: [authGuard]`)
- `'expenses/:id'` → `ExpenseDetailComponent` (`canActivate: [authGuard]`, paramètre `:id` via `ActivatedRoute`)
- `'statistiques'` → `StatsPageComponent` (`canActivate: [authGuard]`)
- `'budget'` → `BudgetSettingsComponent` (`canActivate: [authGuard]`)
- `'**'` → `NotFoundComponent` (404)

### 3.8 Design (Tailwind + choix de couleurs + IHM) — 3 pts
- Mise en page **pleine largeur** (`w-full px-4 sm:px-6 lg:px-8`), grille à 2 colonnes de cartes uniformes (`114px` de hauteur), barre de filtres alignée sur une seule ligne, popups centrées à fond flouté et icône personnalisée `BZ` (`favicon.svg`).

### 3.9 Test des fonctionnalités implémentées — 3 pts
Suite de **12 fichiers de tests (19 tests)** exécutée avec Vitest (`npx ng test --watch=false`) :
- Composants (`App`, `ExpenseItemComponent`, `ExpenseFormComponent`, `ExpenseListComponent`, `DateFilterModalComponent`, `ConfirmDialogComponent`)
- Services HTTP simulés (`AuthService`, `ExpenseService`, `BudgetService` via `HttpTestingController`)
- Pipes personnalisés (`PaymentLabelPipe`, `ConvertAmountPipe`) et directive (`HighAmountDirective`)

---

## 4. Captures d'écran de l'application

### 4.1 Connexion multi-utilisateurs (`/login`)
![Page de connexion BudgetZen](./docs/screenshots/09-login.png)

### 4.2 Journal pleine largeur, grille 2 colonnes, filtres 1 ligne et pagination (`/expenses`)
![Journal des dépenses Sara](./docs/screenshots/01-accueil-depenses.png)

### 4.3 Espace isolé d'un autre utilisateur (`Youssef`, budget `7 000 DH`, 4 dépenses)
![Espace personnel Youssef](./docs/screenshots/10-espace-youssef.png)

### 4.4 Popup de filtrage et tri par date (`Filtre date`)
![Popup filtre par date](./docs/screenshots/11-popup-filtre-date.png)

### 4.5 Popups modales : ajout (validation), édition et confirmation de suppression
![Popup ajout et validation](./docs/screenshots/03-formulaire-ajout.png)

![Popup édition pré-remplie](./docs/screenshots/04-formulaire-validation.png)

![Confirmation avant suppression](./docs/screenshots/06-confirmation-suppression.png)

### 4.6 Conversion multi-devises et nouvelles routes (`/statistiques`, `/budget`)
![Conversion des montants en Euro](./docs/screenshots/02-conversion-eur.png)

![Page Statistiques](./docs/screenshots/07-statistiques.png)

![Page Paramètres du budget](./docs/screenshots/08-budget.png)

---

## 5. Réponses aux questions de cours et du code (Soutenance) — 5 pts

### Q1. Qu'est-ce qu'un composant *standalone* et quel est son avantage ?
Un composant `standalone: true` importe directement ses dépendances dans `@Component({ imports: [...] })`, sans nécessiter de `NgModule`. Le code est plus léger et plus simple à maintenir.

### Q2. Comment communiquent le parent et l'enfant ?
- **Parent → Enfant (`@Input`)** : `ExpenseListComponent` transmet `expenses`, `monthlyLimit`, `currency` et `rates` à `ExpenseSummaryComponent` et `ExpenseItemComponent`, et `state` à `DateFilterModalComponent`.
- **Enfant → Parent (`@Output`)** : `ExpenseItemComponent` émet `togglePaid`, `editRequest` et `deleteRequest` ; `DateFilterModalComponent` émet `applied` et `closed` ; `ConfirmDialogComponent` émet `confirmed` et `cancelled`.

### Q3. Comment fonctionne la séparation des budgets et dépenses par utilisateur ?
Lors de la connexion (`AuthService`), l'utilisateur courant est stocké dans un `BehaviorSubject` et dans `localStorage`. `HeaderComponent` observe `currentUser$` et recharge automatiquement `ExpenseService.loadExpenses()` (filtré par `userId`) et `BudgetService.loadBudget()` (propre à ce `userId`). Un `authGuard` bloque l'accès aux routes privées si l'utilisateur n'est pas connecté.

### Q4. Comment gérer l'échec d'une API externe dans `HttpClient` ?
Dans `BudgetService.loadExchangeRates()`, l'opérateur RxJS `catchError(() => of(FALLBACK_RATES))` intercepte toute erreur réseau et renvoie des taux par défaut afin que l'application continue de fonctionner hors-ligne.

### Q5. Quelle est la différence entre `ReactiveFormsModule` et `FormsModule` ?
- `FormsModule` (`[(ngModel)]`) convient aux filtres simples (recherche, sélecteurs, champs du popup date).
- `ReactiveFormsModule` (`FormBuilder`, `Validators`) centralise la validation et les validateurs personnalisés (`notBlankValidator`) côté TypeScript dans `ExpenseFormComponent` et `LoginComponent`.

### Q6. Quelle est la différence entre une directive et un pipe ?
- Une **directive** modifie le **DOM** ou le comportement d'un élément (`[ngClass]`, `@if`/`@for`, `[appHighAmount]` via `Renderer2`).
- Un **pipe** transforme une **valeur** à l'affichage (`paymentLabel`, `convertAmount`, `date`, `uppercase`).

### Q7. Comment fonctionne la pagination à 10 éléments par page ?
`ExpenseListComponent` calcule `filteredExpenses()` via `computed()`, puis `paginatedExpenses()` découpe le tableau filtré avec `.slice((safePage() - 1) * 10, safePage() * 10)`. À chaque changement de filtre ou de plage de dates, `currentPage` est réinitialisé à `1`.

### Q8. Pourquoi l'ordre des routes dans `app.routes.ts` est-il important ?
Angular sélectionne la première route correspondante : les routes nommées (`'login'`, `'statistiques'`, `'budget'`) doivent précéder la route joker `'**'` (`NotFoundComponent`), placée impérativement en dernier.

### Q9. Comment teste-t-on les appels API sans lancer de serveur ?
Avec `provideHttpClientTesting()` et `HttpTestingController` : les requêtes vers JSON Server et vers `open.er-api.com` sont interceptées en mémoire, vérifiées (`method`, URL, body) puis simulées via `req.flush(...)`.

### Q10. Pourquoi utiliser `toSignal()`, `signal()` et `computed()` dans les composants ?
Angular 22 fonctionne en mode **zoneless** (sans `zone.js`). Utiliser `toSignal()`, `signal()` et `computed()` déclenche automatiquement la détection de changement dès qu'une réponse HTTP ou une action utilisateur arrive, tout en gérant automatiquement le désabonnement.
