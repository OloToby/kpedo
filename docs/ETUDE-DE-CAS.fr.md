# Étude de cas : Kpedo

## Problème
Réduire sa consommation demande d'abord de la voir. Le geste de noter doit prendre une seconde, sinon il n'est pas fait.

## Ce qui a changé entre la v1 et la v2
| Sujet | v1 | v2 | Compromis accepté |
|---|---|---|---|
| Compte | Connexion Google obligatoire | Aucun | Plus de synchronisation entre appareils |
| Données | Firestore | `localStorage` | Effacer le navigateur efface le carnet ; l'export compense en partie (pas d'import) |
| Hébergement | Serveur d'application nécessaire pour Next | Site statique sur GitHub Pages | Aucune logique côté serveur |
| Dépassement | Saisie bloquée au quota | Saisie toujours possible | Le repère devient indicatif |
| Date | Jour calculé en UTC | Jour local | Un voyage change le découpage des journées |
| Interface | Cartes, badges, carrousel | Un écran, des traits comptés | Moins de fonctions |

Fonctions de la v1 retirées : badges, défi hebdomadaire, carrousel de sensibilisation.

## Architecture
```mermaid
flowchart LR
  U[Personne] --> UI[Interface React]
  UI --> R[Règles pures : journal.ts]
  UI <--> S[(localStorage)]
  CI[GitHub Actions : tests puis build] --> P[GitHub Pages]
```

## Vérification
Six tests sur les règles métier, exécutés avant chaque déploiement. Parcours vérifié dans un navigateur : ouvrir, compter, dépasser, recharger, annuler.

## Limites et suites
Pas de mode hors ligne installable, pas d'import, pas d'évaluation auprès d'utilisateurs.
