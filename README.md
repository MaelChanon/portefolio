# Portefolio

Monorepo (workspaces Yarn) :

| Dossier   | Rôle |
|-----------|------|
| `shared/` | Contrat commun : schémas du domaine (`effect/Schema`) et définition de l'API (`effect/http-api`). |
| `back/`   | API HTTP Effect + Drizzle (PostgreSQL), sert aussi les médias sous `/public`. |
| `front/`  | Next.js, appelle l'API via le client typé généré depuis `shared/`. |

## Démarrage

Node 22.18 ou plus (le back est exécuté directement en TypeScript par Node).

```sh
yarn install
cp back/.env.example back/.env   # puis renseigner DATABASE_URL
yarn workspace portefolio-back db:migrate   # base vide uniquement, voir plus bas
yarn dev:back    # http://localhost:4000
yarn dev:front   # http://localhost:3000 (API_URL=http://localhost:4000 par défaut)
yarn typecheck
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

## Docker (front)

```sh
docker build -f front/Dockerfile .
```

### TODO

- [ ] finish edit mode system
- [ ] create deployment system (docker, pipeline)
- [ ] add style to edit mode
- [ ] add i18n
