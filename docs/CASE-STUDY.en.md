# Case study: Kpedo

## Problem
Cutting down starts with seeing how much you smoke. Logging must take one second, or it does not happen.

## From v1 to v2
| Topic | v1 | v2 | Accepted trade-off |
|---|---|---|---|
| Account | Google sign-in required | None | No sync across devices |
| Data | Firestore | `localStorage` | Clearing the browser clears the log; export partly compensates (no import) |
| Hosting | Application server needed for Next | Static site on GitHub Pages | No server-side logic |
| Going over | Logging blocked at the quota | Logging always possible | The target is guidance only |
| Date | Day computed in UTC | Local day | Travelling shifts day boundaries |
| Interface | Cards, badges, carousel | One screen, tally marks | Fewer features |

Removed from v1: badges, weekly challenge, awareness carousel.

## Architecture
```mermaid
flowchart LR
  U[User] --> UI[React interface]
  UI --> R[Pure rules: journal.ts]
  UI <--> S[(localStorage)]
  CI[GitHub Actions: test then build] --> P[GitHub Pages]
```

## Verification
Six tests on the business rules, run before every deployment. Journey checked in a browser: open, count, exceed, reload, undo.

## Limitations and next steps
Not installable offline, no import, not evaluated with users.
