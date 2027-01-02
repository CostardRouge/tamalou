# Contribuer à Tamalou

Comment le projet est fait, comment le lancer et le vérifier. Pour découvrir le jeu, voir le [readme](README.md).

## Lancer le jeu

Il faut Node 26 (`.nvmrc`), 22.18 au minimum.

```bash
npm install -g corepack@0.36.0   # Node 25+ ne le fournit plus
corepack enable   # active la version de pnpm fixée dans package.json
pnpm install
pnpm dev          # le jeu sur http://localhost:5173 (et sur l'IP de la machine pour un autre appareil du même réseau)
node apps/server/src/main.ts   # à côté de pnpm dev : les salles en ligne (pnpm dev relaie /api vers :8080)
pnpm worker:dev   # le jeu et les salles sur workerd, comme en ligne (http://localhost:8787)
```

## Vérifier

```bash
pnpm check        # lint + typecheck + tests + build
pnpm coverage     # tests avec couverture (seuil 90 %)
pnpm simulate     # 1000 parties aléatoires, de 2 à 10 joueurs
pnpm simulate --games 200 --players 4 --preset quick
pnpm bots         # taux de victoire des niveaux de bots, deux à deux
pnpm bots --levels hard,medium,easy --games 500
```

## Ce qu'il y a dans le dépôt

- `packages/shared` : le `RuleSet` (toutes les règles, typées et validées, avec leurs valeurs par défaut), les presets « Classique », « Rapide » et « Débutant », et les types échangés (actions, événements, vues).
- `packages/engine` : le moteur pur. Une partie se rejoue à l'identique depuis sa graine et ses actions, et chaque joueur ne reçoit que sa vue filtrée.
- `packages/room` : l'hôte d'une partie (les bots à leur rythme, la fenêtre de défausse rapide, l'enchaînement des manches, le timer de tour) et la salle autour (maître de jeu, tokens de reconnexion, bot qui remplace un absent, spectateurs, expiration), les mêmes dans le navigateur et sur les serveurs.
- `packages/bots` : trois niveaux de bots qui ne voient que leur propre vue. **Facile** joue au hasard (coups légaux), **moyen** a une mémoire imparfaite et une heuristique simple, **difficile** retient tout, estime les cartes inconnues, vise le joueur le plus dangereux et choisit son moment pour annoncer Tamalou.
- `packages/lessons`, `packages/path`, `packages/ranking` : les huit leçons, le parcours solo et le classement.
- `apps/web` : le jeu et son site, en neuf langues, mobile d'abord, clair ou sombre selon le système, avec la charte de Versus.
- `apps/server` : le serveur du réseau local (Node + WebSocket), qui sert aussi le jeu.
- `apps/worker` : le même protocole en ligne, sur Cloudflare (un Durable Object par salle).

## Où il est publié

À chaque changement de `main` :

- <https://tamalou.steevepommier.com/>, sur Cloudflare : le jeu complet, avec les salles en ligne. La racine est la page d'accueil (français, `/en/` en anglais…) ; le jeu est sous `play/`.
- <https://costardrouge.github.io/tamalou/>, sur GitHub Pages : une copie sans les salles, pour le solo et le jeu à plusieurs sur un appareil.
- `ghcr.io/costardrouge/tamalou:latest` : l'image du serveur local.

## Le serveur du réseau local

```bash
pnpm serve:lan    # construit le jeu et lance le serveur : il affiche l'adresse et un QR code à scanner
```

Sur un serveur maison (Portainer : Stacks → Add stack → Repository, fichier `docker-compose.yml`) :

```bash
docker compose up -d    # puis http://<adresse du serveur>:8080/ ; les logs affichent l'adresse et le QR code
```

Avec Docker Desktop (Mac, Windows), le conteneur ne voit pas le réseau de la machine : remplacez `network_mode: host` par `ports: ["8080:8080"]` et donnez son adresse dans `PUBLIC_URL`, ou utilisez `pnpm serve:lan`.

Les réglages (port, interface, adresse affichée pour les autres appareils…) et ceux du build du jeu sont listés, avec leur valeur par défaut, dans [`.env.example`](.env.example). Le serveur ne lit aucun fichier `.env` : définissez-les dans `environment:` de `docker-compose.yml`, exportez-les, ou lancez `node --env-file=.env apps/server/src/main.ts`. Le build du jeu lit `apps/web/.env`, pas celui de la racine.

## Les documents

- [`docs/SPEC.md`](docs/SPEC.md) : la spécification, tenue à jour.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) : les décisions structurantes (ADR).
- [`CLAUDE.md`](CLAUDE.md) et [`MEMORY.md`](MEMORY.md) : les conventions et la mémoire du projet, pour les agents.

Les images du readme sont dans `.github/readme/`. Elles montrent le vrai jeu ; celles des cartes sont rendues par son propre thème.
