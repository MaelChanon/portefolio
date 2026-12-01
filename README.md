# Portefolio

Monorepo (workspaces pnpm) :

| Dossier   | Rôle |
|-----------|------|
| `shared/` | Contrat commun : schémas du domaine (`effect/Schema`) et définition de l'API (`effect/http-api`). |
| `back/`   | API HTTP Effect + Drizzle (PostgreSQL), sert aussi les médias sous `/public`. |
| `front/`  | SPA [Effect UI](https://ui.effect.website/) (`@effect/ui` + `@effect/ui-kit`) servie par Vite, appelle l'API via le client typé généré depuis `shared/`. |

## Démarrage

### Tout en Docker

```sh
cp .env.example .env   # déjà fait si .env existe
docker compose up --build
```

- front : http://localhost:3000
- API : http://localhost:4000 (doc interactive sur `/api/docs`)
- PostgreSQL : `localhost:5432` (`postgres` / `postgres`, base `portefolio`)

Le service `migrate` applique les migrations puis charge les données de test si la base est vide. Les données sont conservées dans le volume `db-data` : `docker compose down -v` repart d'une base vide.

### En local

Node 22.18 ou plus (le back est exécuté directement en TypeScript par Node) et pnpm (`corepack enable` installe la version épinglée dans `package.json`).

```sh
pnpm install
cp back/.env.example back/.env
cp front/.env.example front/.env
docker compose up -d db                    # ou un PostgreSQL à vous, voir DATABASE_URL
pnpm --filter portefolio-back db:migrate   # base vide uniquement, voir plus bas
pnpm --filter portefolio-back db:seed      # vide les tables et charge les données de test
pnpm dev:back    # http://localhost:4000
pnpm dev:front   # http://localhost:3000 (VITE_API_URL=http://localhost:4000 par défaut)
pnpm typecheck
```

## API

| Méthode | Route | Réponse |
|---------|-------|---------|
| GET | `/api/owners/:id` | profil complet (projets avec logos, expériences triées par date décroissante), 404 `OwnerNotFound` |
| GET | `/api/projects` | projets avec leurs logos |
| GET | `/api/logos` | logos |
| GET | `/api/experiences` | expériences |

Documentation interactive : `/api/docs`, spec OpenAPI : `/api/openapi.json`.

## Base de données

Le schéma Drizzle (`back/src/db/schema.ts`) reprend exactement les tables et contraintes créées par l'ancienne migration Prisma : une base existante fonctionne telle quelle (`drizzle-kit push` n'y détecte aucun changement). La migration `back/drizzle/0000_baseline.sql` sert uniquement à créer une base vide.

- `db:generate` : génère une migration après modification du schéma
- `db:migrate` : applique les migrations
- `db:push` : synchronise directement le schéma (pratique en local)
- `db:studio` : Drizzle Studio
- `db:seed` : vide les tables du portfolio et charge les données de test (`back/src/db/seed.ts`, médias pris dans `back/public`). Avec `--if-empty`, ne fait rien si la base contient déjà un propriétaire.

## Front (Effect UI)

Chaque composant est un programme à l'architecture Elm : un Model décrit par un `Schema`, des messages, un `update` pur et une `view` construite avec `h` (pas de JSX).

- `src/main.ts` : monte `Portfolio` dans `#app` avec `BrowserHost.mount` et fournit `FetchHttpClient`.
- `src/api/GetOwnerProfile.ts` : `Query.Service` qui appelle `GET /api/owners/:id` via `HttpApiClient` (mise en cache par le runtime).
- `src/components/` : `Portfolio` (racine, lit la query), `Presentation` (fonction de vue), `Projects` (apparition au scroll par un `Mount` IntersectionObserver), `Timeline` (`Accordion` de `@effect/ui-kit`).
- Style : [Panda CSS](https://panda-css.com) v2, via `@pandacss/vite`. Chaque composant déclare ses classes avec `css()` / `cva()` à côté de sa vue. `panda.config.ts` porte les tokens (couleurs clair/sombre en `semanticTokens`, condition `_dark` sur `[data-theme="dark"]`), les keyframes et le style global. `src/styles.css` ne fait que déclarer les layers. Le dossier `styled-system/` est généré (ignoré par git) : `pnpm typecheck` lance `panda codegen` avant `tsc`.
- `src/theme.ts` : bouton clair/sombre. Le site est clair par défaut ; le choix du visiteur est gardé dans `localStorage` et appliqué avant le premier rendu par un script inline dans `index.html`.

`@effect/ui` n'est pas publié sur npm : les paquets viennent des snapshots pkg.pr.new, épinglés sur un commit dans `front/package.json`.

Le rendu se fait côté client : l'URL de l'API est fixée au build par `VITE_API_URL` (voir `front/.env.example`), et le back doit autoriser l'origine du front en CORS (c'est le cas, `HttpRouter.cors()`).

## Images Docker

```sh
docker build -f back/Dockerfile .
docker build -f front/Dockerfile --build-arg VITE_API_URL=https://mon-api.example .
```

L'image du front est un nginx qui sert `front/dist` ; l'URL de l'API y est figée au build.

### TODO

- [ ] finish edit mode system
- [ ] create deployment system (docker, pipeline)
- [ ] add style to edit mode
- [ ] add i18n
