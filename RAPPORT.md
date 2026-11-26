# Rapport de Projet Angular — BudgetZen

## 1. Présentation générale

**BudgetZen** est une application web de suivi des dépenses personnelles conçue pour rester **simple, claire et efficace**, tout en couvrant l'ensemble des critères du barème :

- **Base de données JSON Server** (`db.json`) avec deux ressources REST (`/expenses` et `/budgets`)
- **Appels à des API multiples** :
  - API REST locale **JSON Server** (`GET`, `POST`, `PATCH`, `DELETE` sur `/expenses` et `GET`, `PATCH` sur `/budgets/1`)
  - API publique externe de taux de change (`https://open.er-api.com/v6/latest/MAD`) avec repli hors-ligne (`catchError`)
- **Partage d'état réactif** entre composants via deux services `providedIn: 'root'` (`ExpenseService` et `BudgetService` avec `BehaviorSubject`)
- **Composants autonomes (standalone)** et **composants imbriqués** (`@Input()` / `@Output()`)
- **Routage** avec routes statiques et dynamiques (`ActivatedRoute`, `Router`)
- **Formulaire réactif** avec validateurs natifs et personnalisés (`ReactiveFormsModule`)
- **Directives et pipes** (prédéfinis et personnalisés)
- **Design responsive** avec **Tailwind CSS**
- **Tests unitaires** automatisés avec **Vitest**

---

## 2. Architecture du projet

```text
projet angular/
├── db.json                                          # Base JSON Server (/expenses + /budgets)
├── package.json                                     # Scripts (start, api, dev, test, build)
└── src/
    ├── index.html                                   # Page hôte (<app-root>)
    ├── styles.css                                   # Point d'entrée Tailwind CSS
    └── app/
        ├── app.config.ts                            # provideRouter + provideHttpClient
        ├── app.routes.ts                            # Table des routes (/expenses...)
        ├── app.component.ts / .html                 # Coque racine (Header + RouterOutlet)
        ├── models/
        │   ├── expense.model.ts                     # Interface Expense + types associés
        │   └── budget.model.ts                      # BudgetConfig, CurrencyCode, ExchangeRatesResponse
        ├── services/
        │   ├── expense.service.ts                   # CRUD HTTP /expenses + BehaviorSubject
        │   ├── expense.service.spec.ts
        │   ├── budget.service.ts                    # HTTP /budgets + API externe open.er-api.com
        │   └── budget.service.spec.ts
        ├── pipes/
        │   ├── payment-label.pipe.ts                # Pipe personnalisé (paymentLabel)
        │   ├── payment-label.pipe.spec.ts
        │   ├── convert-amount.pipe.ts               # Pipe personnalisé (convertAmount)
        │   └── convert-amount.pipe.spec.ts
        ├── directives/
        │   ├── high-amount.directive.ts             # Directive personnalisée [appHighAmount]
        │   └── high-amount.directive.spec.ts
        └── components/
            ├── header/header.component.ts           # En-tête + total live + sélecteur de devise
            ├── expense-summary/expense-summary.component.ts # Composant imbriqué (3 KPI + jauge budget)
            ├── expense-item/                        # Composant imbriqué (ligne dépense)
            │   ├── expense-item.component.ts
            │   └── expense-item.component.spec.ts
            ├── expense-list/expense-list.component.ts       # Page /expenses (filtres, tri, recherche)
            ├── expense-form/                                # Pages /expenses/new & edit/:id
            │   ├── expense-form.component.ts
            │   └── expense-form.component.spec.ts
            └── expense-detail/expense-detail.component.ts   # Page /expenses/:id (fiche)
```

### Flux de données

```text
 [JSON Server :3000/expenses & /budgets]        [API Externe open.er-api.com]
                  ▲                                           ▲
                  │ HttpClient                                │ HttpClient (GET)
                  ▼                                           ▼
     [ExpenseService (root)]                     [BudgetService (root)]
       └── expenses$ (BehaviorSubject)             └── monthlyLimit$, currency$, rates$
                  │                                           │
                  └───────────────────┬───────────────────────┘
                                      ▼
       ┌──────────────────────────────┼──────────────────────────────┐
       ▼                              ▼                              ▼
[HeaderComponent]          [ExpenseListComponent]         [ExpenseForm / Detail]
(total + sélecteur          (filtres catégorie/statut,     (ajout / édition /
 de devise MAD/EUR/USD)      tri & recherche)               détail converti)
                                      │
                         ┌────────────┴────────────┐
                         ▼                         ▼
            [ExpenseSummaryComponent]     [ExpenseItemComponent]
              (@Input() expenses,           (@Input() expense, currency, rates)
               monthlyLimit, currency)      (@Output() togglePaid, deleteRequest)
              (@Output() limitChange)
```

---

## 3. Correspondance avec le barème

### 3.1 Composants Angular (Minimum 4 composants) — 4 pts
L'application comporte **7 composants** autonomes (standalone) :
1. `App` (`src/app/app.component.ts`) : coque principale (`<app-header>` + `<router-outlet>`).
2. `HeaderComponent` (`src/app/components/header/header.component.ts`) : navigation, badge du total et sélecteur de devise (`MAD`, `EUR`, `USD`).
3. `ExpenseListComponent` (`src/app/components/expense-list/expense-list.component.ts`) : page principale avec filtres (catégorie, statut), tri et recherche.
4. `ExpenseSummaryComponent` (`src/app/components/expense-summary/expense-summary.component.ts`) : 3 indicateurs + barre de progression du budget mensuel éditable.
5. `ExpenseItemComponent` (`src/app/components/expense-item/expense-item.component.ts`) : ligne d'une dépense.
6. `ExpenseFormComponent` (`src/app/components/expense-form/expense-form.component.ts`) : ajout et modification.
7. `ExpenseDetailComponent` (`src/app/components/expense-detail/expense-detail.component.ts`) : consultation détaillée.

### 3.2 Composants Imbriqués — 4 pts
- **`App`** imbrique `<app-header>`.
- **`ExpenseListComponent`** (parent) imbrique :
  - `<app-expense-summary [expenses]="expenses" [monthlyLimit]="monthlyLimit" [currency]="currency" [rates]="rates" (limitChange)="onLimitChange($event)" />`
  - `<app-expense-item [expense]="item" [currency]="currency" [rates]="rates" (togglePaid)="onTogglePaid($event)" (deleteRequest)="onDelete($event)" />`

### 3.3 Services Angular partagés entre composants — 5 pts
- `ExpenseService` (`providedIn: 'root'`) partage `expenses$` entre `HeaderComponent`, `ExpenseListComponent`, `ExpenseFormComponent` et `ExpenseDetailComponent`.
- `BudgetService` (`providedIn: 'root'`) partage `monthlyLimit$`, `currency$` et `rates$` entre `HeaderComponent`, `ExpenseListComponent` et `ExpenseDetailComponent`. Changer la devise dans le header met instantanément à jour tous les montants affichés.

### 3.4 Services HTTP (JSON Server + API externe) — 3 pts
- `provideHttpClient()` est configuré dans `src/app/app.config.ts`.
- **JSON Server** (`db.json`) expose `/expenses` (`GET`, `POST`, `PATCH`, `DELETE`) et `/budgets` (`GET`, `PATCH`).
- **API publique externe** : `BudgetService.loadExchangeRates()` interroge `https://open.er-api.com/v6/latest/MAD` avec `catchError` pour garantir un fonctionnement fluide même hors-ligne.

### 3.5 Formulaires + validation — 5 pts
`ExpenseFormComponent` utilise les **Reactive Forms** (`ReactiveFormsModule`, `FormBuilder`) :
- **Validateurs intégrés** : `Validators.required`, `Validators.minLength(3)`, `Validators.min(1)`, `Validators.max(100000)`.
- **Validateur personnalisé** : `notBlankValidator` empêche la validation d'un libellé contenant uniquement des espaces.
- **Ergonomie** : messages d'erreur ciblés (`dirty || touched`) et `markAllAsTouched()` à la soumission.

### 3.6 Directives et pipes (prédéfinis et personnalisés) — 3 pts
- **Directives prédéfinies** : `@if`, `@for`, `[ngClass]` (`NgClass`).
- **Directive personnalisée** : `[appHighAmount]` (`src/app/directives/high-amount.directive.ts`) utilise `ElementRef` et `Renderer2` dans `ngOnChanges()` pour mettre en évidence les dépenses `>= 500 DH`.
- **Pipes prédéfinis** : `date:'dd/MM/yyyy'` (`DatePipe`), `uppercase` (`UpperCasePipe`), `async` (`AsyncPipe`).
- **Pipes personnalisés** :
  - `paymentLabel` (`src/app/pipes/payment-label.pipe.ts`) : libellé français du mode de paiement.
  - `convertAmount` (`src/app/pipes/convert-amount.pipe.ts`) : conversion et formatage dynamique selon la devise (`DH`, `€`, `$`).

### 3.7 Routing — 3 pts
Configuré dans `src/app/app.routes.ts` :
- `''` → redirection vers `/expenses`
- `'expenses'` → `ExpenseListComponent`
- `'expenses/new'` → `ExpenseFormComponent` (création)
- `'expenses/edit/:id'` → `ExpenseFormComponent` (édition)
- `'expenses/:id'` → `ExpenseDetailComponent` (détail via `ActivatedRoute`)
- `'**'` → redirection vers `/expenses`

### 3.8 Design (Tailwind + choix de couleurs + IHM) — 3 pts
- **Palette cohérente** : fond clair `slate-50`, cartes blanches `border-slate-200`, couleur principale **Teal** (`teal-600`) et couleurs sémantiques (**Émeraude** = payée, **Ambre** = en attente / alerte 80% budget, **Rose** = montant élevé / dépassement).
- **IHM soignée** : en-tête fixe avec sélecteur de devise, jauge de budget mensuel éditable, filtres par catégorie et statut, tri par date/montant et recherche instantanée.

### 3.9 Test des fonctionnalités implémentées — 3 pts
Suite de **8 fichiers de tests (14 tests)** exécutée via Vitest (`npx ng test --watch=false`) :
- `app.component.spec.ts` : instanciation de `App` et rendu de `BudgetZen`.
- `payment-label.pipe.spec.ts` et `convert-amount.pipe.spec.ts` : vérification des deux pipes personnalisés.
- `high-amount.directive.spec.ts` : vérification des styles DOM appliqués au-dessus du seuil.
- `expense.service.spec.ts` et `budget.service.spec.ts` : simulation HTTP (`GET`, `POST`, `PATCH`, `DELETE`, API externe) via `HttpTestingController`.
- `expense-item.component.spec.ts` : affichage et émission des événements `@Output()`.
- `expense-form.component.spec.ts` : validation du formulaire et soumission `POST`.

---

## 4. Captures d'écran de l'application

### 4.1 Journal des dépenses et jauge budgétaire (`/expenses`)
Vue principale affichant les 3 indicateurs synthétiques, la barre de budget mensuel éditable, les filtres (catégorie, statut, recherche, tri) et la mise en évidence des montants élevés (`[appHighAmount]`).

![Journal des dépenses BudgetZen](./docs/screenshots/01-accueil-depenses.png)

### 4.2 Conversion multi-devises via API externe (`MAD` → `EUR`)
Changement de devise depuis la barre de navigation alimenté par l'API `https://open.er-api.com/v6/latest/MAD` et le pipe `convertAmount`.

![Conversion des montants en Euro](./docs/screenshots/02-conversion-eur.png)

### 4.3 Formulaire d'ajout et validation réactive (`/expenses/new`)
Formulaire réactif (`ReactiveFormsModule`) avec affichage des erreurs de validation lorsque les champs obligatoires sont invalides.

![Formulaire nouvelle dépense](./docs/screenshots/03-formulaire-ajout.png)

![Validation du formulaire réactif](./docs/screenshots/04-formulaire-validation.png)

### 4.4 Fiche détaillée d'une dépense (`/expenses/:id`)
Consultation d'une dépense avec lecture du paramètre `:id` via `ActivatedRoute`, changement de statut et actions d'édition/suppression.

![Fiche détaillée d'une dépense](./docs/screenshots/05-detail-depense.png)

---

## 5. Réponses aux questions de cours et du code (Soutenance) — 5 pts

### Q1. Qu'est-ce qu'un composant *standalone* et quel est son avantage ?
Un composant `standalone: true` importe directement ses dépendances dans `@Component({ imports: [...] })`, sans nécessiter de `NgModule`. Le code est plus léger et plus simple à maintenir.

### Q2. Comment communiquent le parent et l'enfant ?
- **Parent → Enfant (`@Input`)** : `ExpenseListComponent` transmet `expenses`, `monthlyLimit`, `currency` et `rates` à `ExpenseSummaryComponent` et `ExpenseItemComponent`.
- **Enfant → Parent (`@Output`)** : `ExpenseItemComponent` émet `togglePaid` et `deleteRequest`, tandis que `ExpenseSummaryComponent` émet `limitChange`.

### Q3. Pourquoi combiner `ExpenseService` et `BudgetService` avec `BehaviorSubject` ?
Chaque service est un singleton (`providedIn: 'root'`). Un `BehaviorSubject` conserve toujours la dernière valeur émise et notifie immédiatement tous les composants abonnés (`HeaderComponent`, `ExpenseListComponent`, `ExpenseDetailComponent`), par exemple lors d'un changement de devise ou de plafond mensuel.

### Q4. Comment gérer l'échec d'une API externe dans `HttpClient` ?
Dans `BudgetService.loadExchangeRates()`, l'opérateur RxJS `catchError(() => of(FALLBACK_RATES))` intercepte toute erreur réseau et renvoie des taux par défaut afin que l'application continue de fonctionner hors-ligne.

### Q5. Quelle est la différence entre `ReactiveFormsModule` et `FormsModule` ?
- `FormsModule` (`[(ngModel)]`) convient aux champs simples (recherche, tri, édition rapide du plafond).
- `ReactiveFormsModule` (`FormBuilder`, `Validators`) centralise la validation et les validateurs personnalisés (`notBlankValidator`) côté TypeScript dans `ExpenseFormComponent`.

### Q6. Quelle est la différence entre une directive et un pipe ?
- Une **directive** modifie le **DOM** ou le comportement d'un élément (`[ngClass]`, `@if`/`@for`, `[appHighAmount]` via `Renderer2`).
- Un **pipe** transforme une **valeur** à l'affichage (`paymentLabel`, `convertAmount`, `date`, `uppercase`).

### Q7. Pourquoi utiliser `combineLatest` dans `HeaderComponent` et `ExpenseDetailComponent` ?
`combineLatest` fusionne plusieurs flux RxJS (`expenses$`, `currency$`, `rates$`) et réémet automatiquement dès que l'un d'eux change, garantissant un affichage toujours synchronisé avec le pipe `async`.

### Q8. Pourquoi l'ordre des routes dans `app.routes.ts` est-il important ?
Angular choisit la première route qui correspond : `'expenses/new'` doit précéder `'expenses/:id'`, sinon `/expenses/new` serait interprété comme `id = "new"`.

### Q9. Comment teste-t-on les appels API sans lancer de serveur ?
Avec `provideHttpClientTesting()` et `HttpTestingController` : les requêtes vers JSON Server et vers `open.er-api.com` sont interceptées en mémoire, vérifiées (`method`, URL, body) puis simulées via `req.flush(...)`.

### Q10. Pourquoi utiliser `toSignal()`, `signal()` et `computed()` dans les composants ?
Angular 22 fonctionne en mode **zoneless** (sans `zone.js`). Utiliser `toSignal()` (sur les `Observable` des services), `signal()` et `computed()` déclenche automatiquement la détection de changement dès qu'une réponse HTTP ou une action utilisateur arrive, tout en gérant automatiquement le désabonnement à la destruction du composant (pas besoin de `ngOnDestroy()` manuel).
