# BudgetZen — Gestionnaire de Dépenses Angular

Application Angular simple et modulaire pour suivre ses dépenses personnelles, piloter un plafond mensuel et convertir les montants en temps réel (`MAD`, `EUR`, `USD`).

## API utilisées

- **Base de données JSON Server** ([`db.json`](./db.json)) sur `http://localhost:3000` :
  - `/expenses` : CRUD complet (`GET`, `POST`, `PATCH`, `DELETE`)
  - `/budgets` : gestion du plafond mensuel (`GET`, `PATCH`)
- **API publique externe** : `https://open.er-api.com/v6/latest/MAD` pour récupérer les taux de change en direct (avec repli automatique hors-ligne).

## Lancement rapide

1. Lancer **JSON Server** + **Angular** en une seule commande :
   ```bash
   npm run dev
   ```
   - Application Angular : `http://localhost:4200`
   - API JSON Server : `http://localhost:3000/expenses` et `http://localhost:3000/budgets`

2. Lancer les tests unitaires :
   ```bash
   npx ng test --watch=false
   ```

3. Consulter le rapport d'architecture et les réponses aux questions de cours/code : [`RAPPORT.md`](./RAPPORT.md)
# projet_angular
