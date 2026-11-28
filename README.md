# BudgetZen — Gestionnaire de Dépenses Multi-Utilisateurs Angular

Application Angular pleine largeur permettant à chaque utilisateur connecté de gérer ses propres dépenses, piloter son budget mensuel personnel et convertir les montants en temps réel (`MAD`, `EUR`, `USD`).

## Comptes de démonstration (`db.json`)

- **Sara** : `sara@budgetzen.ma` / `1234` (22 dépenses, plafond mensuel `12 000 DH`)
- **Youssef** : `youssef@budgetzen.ma` / `1234` (4 dépenses, plafond mensuel `7 000 DH`)
- Ou créez un nouveau compte directement depuis `/login`.

## API utilisées

- **Base de données JSON Server** ([`db.json`](./db.json)) sur `http://localhost:3000` :
  - `/users` : connexion et création de compte (`GET`, `POST`)
  - `/expenses` : CRUD complet filtré par `userId` (`GET`, `POST`, `PATCH`, `DELETE`)
  - `/budgets` : plafond mensuel propre à chaque utilisateur (`GET`, `POST`, `PATCH`)
- **API publique externe** : `https://open.er-api.com/v6/latest/MAD` pour les taux de change en direct (avec repli hors-ligne).

## Lancement rapide

```bash
npm start
```

- Application Angular : `http://localhost:4200`
- API JSON Server : `http://localhost:3000`
- Tests unitaires : `npx ng test --watch=false`
- Rapport complet illustré : [`RAPPORT.md`](./RAPPORT.md)
