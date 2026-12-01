# Portefolio

Site statique : une SPA [Effect UI](https://ui.effect.website/) (`@effect/ui` + `@effect/ui-kit`) servie par Vite, dans `front/`. Il n'y a pas de back-end : tout le contenu vient d'un fichier JSON embarqué au build.

L'ancienne API (Effect + Drizzle + PostgreSQL, dossiers `back/` et `shared/`) a été retirée ; elle reste dans l'historique git (commit `3d4a971`) si elle redevient utile.

## Démarrage

Node 22.18 ou plus et pnpm (`corepack enable` installe la version épinglée dans `package.json`).

```sh
pnpm install
pnpm dev         # http://localhost:3000
pnpm build       # front/dist
pnpm typecheck
```

Avec Docker :

```sh
docker compose up --build   # http://localhost:3000 (port réglable par FRONT_PORT, voir .env.example)
```

L'image est un nginx qui sert `front/dist`.

## Contenu

Tout se modifie dans `front/src/data/portfolio.json` :

| Clé | Contenu |
|-----|---------|
| `owner` | prénom, nom, rôle, photo, liens GitHub et LinkedIn (`linkedin` est facultatif) |
| `technologies` | les technologies citées par les projets, indexées par une clé libre (`"python"`, `"js"`…) : nom, logo, couleur au survol, lien |
| `projects` | projets dans l'ordre d'affichage : nom, description, lien GitHub, vidéo, et `technologies` (liste de clés de l'objet ci-dessus) |
| `experiences` | expériences : entreprise, titre, logo, dates `start` / `end` (`AAAA-MM-JJ`), description. Elles sont triées par date de début décroissante à l'affichage. |

Les médias (photos, logos, vidéos) sont dans `front/public/media/` et référencés par leur chemin public, par exemple `/media/profile.jpeg`.

Le fichier est décrit par des schémas `effect/Schema` dans `front/src/data/Portfolio.ts`. `vite.config.ts` le décode au lancement du serveur de dev et du build : un champ manquant, une date invalide ou une technologie inconnue arrête le build avec un message qui indique l'endroit fautif.

## Front (Effect UI)

Chaque composant est un programme à l'architecture Elm : un Model décrit par un `Schema`, des messages, un `update` pur et une `view` construite avec `h` (pas de JSX).

- `src/main.ts` : monte `Portfolio` dans `#app` avec `BrowserHost.mount`.
- `src/data/` : le contenu (`portfolio.json`) et ses schémas (`Portfolio.ts`).
- `src/components/` : `Portfolio` (racine), `Presentation` (fonction de vue), `Projects` (apparition au scroll par un `Mount` IntersectionObserver), `Timeline` (`Accordion` de `@effect/ui-kit`).
- Style : [Panda CSS](https://panda-css.com) v2, via `@pandacss/vite`. Chaque composant déclare ses classes avec `css()` / `cva()` à côté de sa vue. `panda.config.ts` porte les tokens (couleurs clair/sombre en `semanticTokens`, condition `_dark` sur `[data-theme="dark"]`), les keyframes et le style global. `src/styles.css` ne fait que déclarer les layers. Le dossier `styled-system/` est généré (ignoré par git) : `pnpm typecheck` lance `panda codegen` avant `tsc`.
- `src/theme.ts` : bouton clair/sombre. Le site est clair par défaut ; le choix du visiteur est gardé dans `localStorage` et appliqué avant le premier rendu par un script inline dans `index.html`.

`@effect/ui` n'est pas publié sur npm : les paquets viennent des snapshots pkg.pr.new, épinglés sur un commit dans `front/package.json`.

### TODO

- [ ] finish edit mode system
- [ ] create deployment system (docker, pipeline)
- [ ] add style to edit mode
- [ ] add i18n
