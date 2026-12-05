# Kpedo

Un carnet pour compter ses cigarettes et en fumer moins. Sans compte : les données restent sur l'appareil.
*A tally notebook to count cigarettes and smoke fewer. No account: data stays on the device.*

**[Essayer la démo · Try the live demo](https://olotoby.github.io/kpedo/)** · [Étude de cas (FR)](docs/ETUDE-DE-CAS.fr.md) · [Case study (EN)](docs/CASE-STUDY.en.md)

| 1. Choisir son repère | 2. Compter | 3. Au-delà du repère |
|---|---|---|
| ![Ouvrir la journée](docs/captures/1-ouvrir.png) | ![Compter](docs/captures/2-compter.png) | ![Dépassement](docs/captures/3-depassement.png) |

<img src="docs/captures/4-historique.png" width="390" alt="Trois semaines : moyenne, série et graphique">

## Lancer · Run

```bash
npm ci
npm run dev     # http://localhost:3000
npm test        # règles métier (Node 24)
npm run build   # site statique dans out/
```

## Structure

| Fichier | Rôle |
|---|---|
| `src/lib/journal.ts` | Règles métier pures |
| `src/app/page.tsx` | Interface |
| `test/journal.test.ts` | Tests des règles |

La première version (connexion Google et Firestore) reste disponible sous l'étiquette [`v1-firebase`](https://github.com/OloToby/kpedo/tree/v1-firebase).

Kpedo n'est pas un dispositif médical. *Kpedo is not a medical device.*
