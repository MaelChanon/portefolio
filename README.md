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

## Playgrounds

Certains projets peuvent être testés sur le site, à `/playground/<nom>/`, sur le même port que le portfolio. Le nginx du front (`front/nginx.conf`) envoie `/playground/<nom>/...` au service `playground-<nom>` de `docker-compose.yml`, port 80, en retirant le préfixe.

Pour en ajouter un, il suffit de déclarer le service dans `docker-compose.yml` :

```yaml
  playground-mon-projet:
    build:
      context: https://github.com/MaelChanon/mon-projet.git#main   # cloné et construit par Compose
      # dockerfile_inline: |   # si le dépôt n'a pas de Dockerfile
      #   FROM nginx:1.27-alpine
      #   COPY . /usr/share/nginx/html
    restart: unless-stopped
```

L'application doit écouter sur le port 80 et utiliser des liens relatifs (`src="app.js"`, pas `src="/app.js"`), puisqu'elle est servie sous un préfixe. Le préfixe est aussi transmis dans l'en-tête `X-Forwarded-Prefix`. Un playground arrêté répond 502 sans gêner le reste du site.

## Déploiement

À chaque push sur `main`, le workflow `.github/workflows/deploy.yml` construit les images (le front et chaque playground) sur le runner self-hosted, les pousse sur `ghcr.io/maelchanon/portefolio-<service>` (tags `latest` et le SHA du commit), puis appelle le webhook Portainer (secret `PORTAINER_WEBHOOK_URL`).

Portainer fait tourner `docker-compose.prod.yml`, qui n'utilise que ces images : rien n'est construit sur le serveur. Un nouveau playground s'ajoute dans les deux compose et dans la matrice du workflow.

Les playgrounds construits depuis le dépôt d'un autre projet ne sont reconstruits qu'à un push ici : pour récupérer une modification de ce dépôt, lancer le workflow à la main (onglet Actions, « Run workflow »).

## Contenu

Tout se modifie dans `front/src/data/portfolio.json`. Le site est en français et en anglais : chaque texte traduit s'écrit `{ "fr": "...", "en": "..." }` (rôle, descriptions des projets, titres et descriptions des expériences).

| Clé | Contenu |
|-----|---------|
| `owner` | prénom, nom, rôle, photo, liens GitHub et LinkedIn (`linkedin` est facultatif) |
| `technologies` | les technologies citées par les projets, indexées par une clé libre (`"python"`, `"js"`…) : nom, logo, couleur au survol, lien, et `logoScale` facultatif pour agrandir un logo tout en largeur (`1.5` = 50 % plus grand) |
| `projects` | projets dans l'ordre d'affichage : nom, description, lien GitHub, vidéo, `playground` facultatif (chemin du playground, par exemple `/playground/blackfriday/`, qui affiche un lien « Tester le projet ») et `technologies` (liste de clés de l'objet ci-dessus) |
| `experiences` | expériences : entreprise, titre, logo, dates `start` / `end` (`AAAA-MM-JJ`), description. Elles sont triées par date de début décroissante à l'affichage. |

Les médias (photos, logos, vidéos) sont dans `front/public/media/` et référencés par leur chemin public, par exemple `/media/profile.jpeg`.

Le fichier est décrit par des schémas `effect/Schema` dans `front/src/data/Portfolio.ts`. `vite.config.ts` le décode au lancement du serveur de dev et du build : un champ manquant, une date invalide ou une technologie inconnue arrête le build avec un message qui indique l'endroit fautif.

## Front (Effect UI)

Chaque composant est un programme à l'architecture Elm : un Model décrit par un `Schema`, des messages, un `update` pur et une `view` construite avec `h` (pas de JSX).

- `src/main.ts` : monte `Portfolio` dans `#app` avec `BrowserHost.mount`.
- `src/data/` : le contenu (`portfolio.json`) et ses schémas (`Portfolio.ts`).
- `src/components/` : `Portfolio` (racine), `Presentation` (fonction de vue), `Projects` (apparition au scroll par un `Mount` IntersectionObserver), `Timeline` (`Accordion` de `@effect/ui-kit`).
- Style : [Panda CSS](https://panda-css.com) v2, via `@pandacss/vite`. Chaque composant déclare ses classes avec `css()` / `cva()` à côté de sa vue. `panda.config.ts` porte les tokens (couleurs clair/sombre en `semanticTokens`, condition `_dark` sur `[data-theme="dark"]`), les keyframes et le style global. `src/styles.css` ne fait que déclarer les layers. Le dossier `styled-system/` est généré (ignoré par git) : `pnpm typecheck` lance `panda codegen` avant `tsc`.
- `src/i18n.ts` : langues (`fr`, `en`) et textes de l'interface. La langue est dans le Model de `Portfolio` ; le bouton FR/EN la change et la garde dans `localStorage`. Sans choix enregistré, le site suit la langue du navigateur (français si elle commence par `fr`, anglais sinon).
- `src/theme.ts` : bouton clair/sombre. Le site est clair par défaut ; le choix du visiteur est gardé dans `localStorage` et appliqué avant le premier rendu par un script inline dans `index.html`.

`@effect/ui` n'est pas publié sur npm : les paquets viennent des snapshots pkg.pr.new, épinglés sur un commit dans `front/package.json`.

### TODO

- [x] create deployment system (docker, pipeline)
- [x] add i18n
- [ ] ajouter playground semi-de-paris
- [ ] ajouter playground particle js
- [ ] ajouter projet backfriday
- [ ] ajouter http_to_epub
- [x] mettre mode jour par défaut
- [ ] ajouter bobby
- [ ] ajouter projet antlr