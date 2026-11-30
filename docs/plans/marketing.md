# Plan — faire connaître Tamalou

Le plan de la piste 9 de `docs/IDEAS.md` (2026-11-29). Tamalou est un jeu web gratuit, sans compte et sans publicité, aimé par un cercle d'amis. Il lui faut des joueurs. Le propriétaire ne veut pas d'application de store pour l'instant : la PWA suffit (ADR-0020).

La ressource rare est **le temps du propriétaire**. Chaque action dit donc ce qu'elle lui coûte, ce qu'un agent fait seul, et comment on mesure le résultat. Les mesures viennent d'Umami (les visites, d'où elles viennent, les événements) et de `/admin/` (les parties, les modes, les appareils qui reviennent). **Ce document ne promet aucun chiffre** : on mesure d'abord une base pendant quatre semaines, puis on compare.

**Mise à jour du 2026-11-30.** Entre la première version du plan et aujourd'hui, la version 0.17.0 « Quinte » a livré presque tout ce que le plan attendait des autres pistes : le jeu et le site en **neuf langues**, la **Partie du jour** et « **Défier un ami** », le **Parcours** solo, les **succès**, les **leçons** et le mode **Classé** (ADR-0028 à 0033). Ce que ça change :
1. **Le partage dans le produit existe déjà.** Il ne reste qu'à soigner son aperçu (B1).
2. **La page des règles sort tout de suite dans les neuf langues**, et non plus langue par langue.
3. **Hors de France, personne ne cherche « Tamalou ».** À l'étranger, le référencement par le nom rapporte peu. Les portails, les vidéos et Reddit comptent davantage, et chaque page de règles décrit le jeu par ce qu'il est (« un jeu de cartes de mémoire »).
4. **Il y a de quoi annoncer.** Neuf langues, un défi par jour, un parcours et des médailles : c'est l'accroche du premier post Reddit, qui peut avancer dès que le référencement est branché.
5. **Le classement a besoin de joueurs.** Le marketing le nourrit, mais une file vide reste le risque (ADR-0029 commence par les bots). `/admin/` dira quand en parler.

**Garde-fous** : rien n'est publié à l'extérieur sans l'accord du propriétaire, publication par publication. L'agent prépare les textes et les visuels, le propriétaire valide et publie. Pas de faux avis, pas de faux comptes, pas de note inventée dans les données structurées. On ne se place ni sur le nom ni sur les visuels d'un jeu commercial cousin. Le dépôt est public : aucun budget chiffré, aucun identifiant de compte ici.

---

## 1. Ce qui est en ligne (vérifié le 2026-11-29, revu le 2026-11-30)

| point | état | comment |
|---|---|---|
| Le site sur son domaine (`SITE_URL`, tamalou.steevepommier.com) | ✅ en ligne | Accueil, jeu, `robots.txt`, `sitemap.xml` et `llms.txt` répondent 200, servis par Cloudflare. En-têtes de sécurité présents, la CSP est toujours en Report-Only. |
| La copie GitHub Pages | ✅ en ligne | Sa balise canonique pointe vers le domaine : pas de contenu en double. |
| Le mode en ligne | ✅ marche | `/api/health` répond `mode: online`. Une salle a été créée depuis le navigateur, à la taille d'un téléphone : WebSocket ouvert, accueil puis salon reçus. |
| Umami | ⚠️ à confirmer par le propriétaire | Le traceur se charge et envoie les visites et les événements depuis le domaine (requêtes interceptées pendant le test, rien n'a été compté). Seul le tableau de bord d'Umami dit si elles arrivent : c'est un point ouvert depuis le 2026-10-17. |
| `/admin/` | ✅ en place | Il redirige vers la connexion Sésame. |
| Les neuf langues | ✅ en ligne (2026-11-30) | `/es/`, `/ja/`, `/zh-hant/`, `/de/legal/`… répondent 200 ; le sitemap liste 18 pages. |
| La Partie du jour | ✅ en ligne (2026-11-30) | La bande « Défi du jour » est sur l'accueil et mène au défi dans le jeu. |
| Le référencement | ❌ **prérequis manquant** | Une recherche du domaine ne trouve aucune page du site. Le site n'est probablement pas encore indexé, ou très peu. Rien n'indique qu'il soit déclaré à Google Search Console ou à Bing Webmaster Tools. |

**Ce que le propriétaire doit faire avant tout le reste** (environ 30 min en tout) :

1. **Google Search Console** (15 min) : ajouter la propriété « domaine » `tamalou.steevepommier.com`. La vérification se fait par un enregistrement TXT dans le DNS de Cloudflare, ou par une balise `google-site-verification` que l'agent ajoute aux pages (son contenu n'est pas secret). Ensuite, soumettre `https://tamalou.steevepommier.com/sitemap.xml` et demander l'indexation de l'accueil.
2. **Bing Webmaster Tools** (5 min) : importer la propriété depuis Search Console. Bing alimente aussi DuckDuckGo, Ecosia et une partie des moteurs de réponse par IA.
3. **Umami** (5 min) : ouvrir le site Tamalou dans le tableau de bord et confirmer que des visites arrivent depuis les deux hôtes, avec des adresses propres et aucun code de salle.
4. **`/admin/`** (2 min) : vérifier que des parties apparaissent pour les derniers jours.

L'agent, de son côté, passe la CSP de Report-Only à appliquée dès qu'une visite du site déployé montre une console propre (`build/security.ts`, une ligne). C'est nécessaire avant de toucher aux portails (§ 4.3).

---

## 2. Le message

**Pour qui** :
1. **Ceux qui connaissent déjà le Tamalou** et cherchent ses règles. Ce sont surtout des francophones. C'est le public le plus facile : il sait ce qu'il veut, il ne lui manque qu'une table.
2. **Les familles et les bandes d'amis** : un seul téléphone qui passe de main en main au repas, ou une salle en ligne quand on est loin. Le jeu se transmet par ceux qui y ont joué.
3. **Les joueurs de jeux web**, qui ne connaissent pas le Tamalou mais aiment les jeux de cartes courts. On les trouve sur les portails et sur Reddit.
4. **Les publics des huit autres langues**, qui n'ont jamais entendu le nom. On leur dit ce qu'est le jeu avant de le nommer, dans leur langue. Le japonais et le chinois traditionnel sont des publics réels. Pour le chinois simplifié, on ne fait pas de promotion en Chine (le site n'a pas de licence ICP, voir `languages.md`).

**Ce qu'on dit, partout pareil** : « Le Tamalou, le jeu de cartes de mémoire et de bluff, à jouer tout de suite. Gratuit, sans compte, sans pub. » Et ses preuves : une première manche guidée en une minute, le jeu qui s'installe comme une application, tout se règle.

**Ce qu'on ne dit pas** : le nom d'un jeu commercial cousin. `llms.txt` le faisait (« a cousin of … ») jusqu'au 2026-11-30 ; la phrase est retirée et un test l'interdit.

---

## 3. Mesurer sans inventer

**Ce qu'on a déjà** :
- **Umami** : les visites par page, l'origine des visiteurs venus d'un autre site (domaine et chemin, jamais la requête), la langue, l'appareil, et les événements `game-started`, `game-over`, `room-created`, `rules-shared`, `app-installed`, `tutorial-finished`, `quiz-answered` et `lesson-finished`.
- **`/admin/`** : les parties lancées et finies par jour, les modes, la taille des tables, la façon dont on entre dans une salle (`via` : QR, lien, code), les parties du jour et celles lancées par le lien d'un ami, les appareils vus et ceux qui reviennent un autre jour, la langue.
- **Search Console** (une fois branché) : les recherches qui affichent le site, les clics, la position moyenne, page par page.

**Ce qui manque, et que l'agent peut ajouter** :
- **Le clic sur « Jouer » depuis une page statique.** Quand on passe d'une page du site au jeu, Umami ne voit pas d'où l'on vient, parce que le référent interne est vidé. L'événement `play-opened` dit d'où l'on part (`home`, `rules`, `legal`). C'est ce qui dira si la page des règles amène des parties. Il est ajouté avec la page des règles et annoncé dans la mention légale, dans les neuf langues.
- **La source d'un lien partagé.** Les navigateurs intégrés de TikTok et d'Instagram transmettent mal le référent, et `audience.ts` retire la requête des adresses. Il faut un paramètre court et sans donnée personnelle, `?via=tiktok`, accepté seulement dans une liste fixe. Il passerait dans la visite comme référent `via:tiktok`. C'est une heure d'agent, et une ligne dans la mention légale. À faire avant la première vidéo.

**La règle** : pendant les quatre premières semaines, on relève une base sans rien lancer de bruyant (visites par semaine, parties par semaine, appareils qui reviennent). Chaque action est ensuite jugée sur ses propres indicateurs, notés dans le tableau du § 4.

---

## 4. Les actions

Le résumé, de la plus rentable à la plus coûteuse. Temps = celui du propriétaire. Agent = ce qu'il fait sans lui.

| # | action | gain attendu | temps propriétaire | argent | agent seul | mesure |
|---|---|---|---|---|---|---|
| A1 | Search Console + Bing | rend tout le référencement possible | 30 min, une fois | 0 | la balise de vérification si besoin | pages indexées |
| A2 | Page « Règles du Tamalou » dans les neuf langues | la recherche « règles du tamalou » → une partie ; ailleurs, une page qui explique un jeu inconnu | 15 min de relecture (le français) | 0 | tout, avec `/translate` | Search Console (requêtes, clics), vues des pages de règles, `play-opened` depuis `rules` |
| A3 | Titres, descriptions, données structurées | meilleur taux de clic, entité « jeu » claire | 0 | 0 | tout | taux de clic dans Search Console |
| A4 | Règles par langue | fait avec A2 (2026-11-30) | — | — | — | — |
| A5 | Liens entrants honnêtes (sites de règles, pagat.com) | autorité, visiteurs qualifiés | 15 min par e-mail envoyé | 0 | rédige les e-mails | référents dans Umami |
| B1 | Carte d'aperçu des liens vers le jeu (salle, défi d'un ami) | une invitation qui donne envie d'ouvrir | 0 | 0 | tout | `roomJoined via: link` et parties lancées par un ami dans `/admin/` |
| B2 | Défi du jour et « Défier un ami » | **livrés** (ADR-0031) : chaque partage est une invitation | 0 | 0 | — | parties du jour et d'un ami dans `/admin/` |
| B3 | « Fais découvrir Tamalou » en fin de partie | bouche-à-oreille | 0 | 0 | tout | événement de partage |
| C1 | itch.io | une communauté de joueurs de jeux web | 30 min, puis 10 min par mise à jour | 0 | la version portail, le texte, les visuels | vues et parties sur la page itch, référent itch.io |
| C2 | CrazyGames, lancement de base | une population toute faite, sans pub | 30 min (l'agent prépare le dossier) | 0 | la version portail, le dossier | statistiques du portail |
| C3 | Poki | — | — | — | — | **non recommandé** (§ 4.3) |
| D | Vidéos courtes (TikTok, Shorts) | découverte hors recherche | 10 à 15 min par vidéo (relire, publier) | 0 | tournage automatique, montage, scripts, légendes | référent ou `?via=` des vidéos |
| E1 | Reddit r/WebGames, r/cardgames | un pic de visiteurs, des retours | 30 min le jour J (répondre) | 0 | les textes | référent reddit.com, parties ce jour-là |
| E2 | Show HN | un public technique, des liens | une demi-journée le jour J : hors calendrier | 0 | le texte | référent news.ycombinator.com, étoiles GitHub |
| E3 | Product Hunt | faible pour un jeu de cartes | une demi-journée : hors calendrier | 0 | les textes, les visuels | référent producthunt.com |
| F | Discord | fidéliser | 1 à 2 h par semaine de modération : plus tard | 0 | la mise en place | membres actifs |

### 4.1 Le référencement

**A1. Search Console et Bing**, voir § 1. Sans eux, on ne sait pas ce que les gens cherchent.

**A2. La page « Règles du Tamalou »**, la première action dans le dépôt : `/regles/` en français, et un dossier dans chaque autre langue, au mot de la langue quand elle s'écrit en latin (`/en/rules/`, `/es/reglas/`, `/it/regole/`, `/pt/regras/`, `/de/regeln/`) et `rules/` sinon (`/ja/rules/`, `/zh-hans/rules/`, `/zh-hant/rules/`).
- **Pourquoi** : « règles du Tamalou » est la recherche par laquelle on découvre ce jeu. Les premiers résultats sont aujourd'hui des sites de règles généralistes, avec du texte seul et rien pour jouer. Une page claire, illustrée, avec « Jouer maintenant » en haut et en bas, est la porte d'entrée la moins chère.
- **Le contenu** : le but en une phrase ; la mise en place (4 cartes, 2 regardées) ; le tour (piocher ou prendre la défausse, puis garder ou jeter) ; les valeurs (une rangée de cartes, le Roi rouge à 0) ; les pouvoirs (7–8, 9–10, Valet, Dame) ; la défausse rapide ; l'appel « Tamalou ! » et le dernier tour ; le décompte, la pénalité, la fin à 100 points ; les variantes que le maître de jeu peut régler ; une courte FAQ (« Peut-on annoncer Tamalou au premier tour ? », « Que se passe-t-il en cas d'égalité ? »). Les règles décrites sont celles du preset Classique, lues dans les valeurs par défaut du `RuleSet`.
- **La forme** : écrite au build comme l'accueil (ADR-0017). Chaque carte est une case nommée en mots dans le HTML, que le script dessine avec le thème de cartes. Les textes forment un quatrième catalogue de `/translate` (`src/rulebook/text/`, une langue par fichier, typée contre le français), relu par rétro-traduction comme les autres. La page a ses neuf `hreflang` et sa place dans le sitemap et `llms.txt`. Elle est liée depuis le pied de chaque page et depuis l'accueil. Un lien depuis l'écran des règles du jeu viendra plus tard, puisqu'il ajoute un texte au jeu.
- **Hors du français** : le titre et la description disent ce qu'est le jeu (« un jeu de cartes français de mémoire et de bluff »), parce que le nom seul n'est pas cherché.
- **La mesure** : dans Search Console, les requêtes « règles », « comment jouer », « tamalou » sur cette page ; dans Umami, ses vues et `play-opened` avec `from: rules`.

**A3. Titres, descriptions, données structurées.**
- Titres écrits pour la recherche : « Règles du Tamalou : le jeu de cartes expliqué, avec une partie à jouer », et pour l'accueil, le mot « en ligne ». On les réécrit après quatre semaines de requêtes réelles dans Search Console, pas avant.
- **JSON-LD** : un graphe `WebSite` + `VideoGame` (gratuit : `isAccessibleForFree`, `offers` à 0 €, `gamePlatform: Web browser`, `inLanguage`, auteur, `sameAs` vers le dépôt), et sur la page des règles un `WebPage` dont le sujet (`about`) est ce jeu, avec un `BreadcrumbList`. **Jamais** d'`aggregateRating` sans vrais avis. Honnêtement : Google ne montre plus d'extraits enrichis pour les FAQ et les « HowTo » hors sites officiels. Le balisage sert à rendre l'entité claire pour les moteurs et les IA, pas à décrocher une étoile.

**A4. Une page de règles par langue** : faite avec A2 le 2026-11-30, les neuf langues étant prêtes. La synchronisation stricte de l'ADR-0028 s'applique : une page de règles changée en français l'est dans toutes les langues, dans la même pull request.

**A5. Des liens entrants honnêtes.** Écrire aux sites qui publient déjà les règles du Tamalou pour leur proposer un lien « y jouer en ligne, gratuitement », et à pagat.com, la référence des règles de jeux de cartes, qui recense des variantes et des liens pour y jouer. L'agent rédige un e-mail court par site, et le propriétaire l'envoie de sa boîte. Rien d'automatique, pas d'échange de liens, pas de commentaire posé sur un forum pour un lien. Ajouter soi-même son site à Wikipédia est un conflit d'intérêts : non.

**Moteurs de réponse par IA.** `llms.txt` existe déjà. La page des règles, avec ses phrases courtes et sa FAQ, est le contenu qu'un moteur cite. Une fois par mois, l'agent peut demander « règles du Tamalou » et « jouer au Tamalou en ligne » à quelques moteurs de réponse, et noter si le site est cité. Ce suivi est indicatif.

### 4.2 Le partage dans le produit

**B1. La carte d'aperçu des liens vers le jeu.** Aujourd'hui, le jeu (`play/`) n'a pas de carte. Un lien de salle ou de défi d'un ami (`#defi=`) collé dans WhatsApp ne montre donc rien, alors que ce sont les invitations les plus fréquentes. Le code est dans le fragment, que les robots des messageries ne lisent pas : la carte est la même pour tous les liens, « On t'attend à la table. Tamalou, sans compte, dans ton navigateur. » Le jeu reste en `noindex`. Il n'y a qu'une page de jeu pour toutes les langues : la carte doit parler sans mots, ou porter le français et l'anglais. L'agent fait tout. Mesure : les entrées en salle par lien (`via: link`) et les parties lancées par un ami dans `/admin/`.

**B2. La Partie du jour et « Défier un ami »** : livrés le 2026-11-29 (ADR-0031). C'est le meilleur moteur de partage : un résultat court envoyé chaque jour, et une donne à rejouer entre amis. Il leur manque seulement un aperçu soigné (B1). C'est aussi l'accroche du premier post Reddit (§ 6, semaine 3).

**B3. « Fais découvrir Tamalou »** en fin de partie solo et de manche guidée : le partage natif du téléphone (Web Share), avec un texte et le lien de l'accueil. Discret, jamais en fenêtre surgissante. L'agent fait tout. Mesure : un événement `shared` (annoncé dans la mention légale).

### 4.3 Les portails de jeux web

Les conditions lues le 2026-11-29 sur la documentation officielle de chaque portail. Elles changent : on les relit avant de soumettre.

| | itch.io | CrazyGames | Poki |
|---|---|---|---|
| SDK | aucun | facultatif au « lancement de base », obligatoire au « lancement complet » | obligatoire pour toute sortie |
| Publicités | aucune imposée (dons possibles) | coupées au lancement de base ; au lancement complet, seulement celles du SDK, qui en règle la fréquence | seulement celles du SDK, aucune autre régie |
| Exclusivité | non | non, si l'on a les droits de diffusion | exclusivité web préférée, 5 ans par défaut, sinon une licence payée une fois |
| Hébergement | archive zip, servie par itch dans une iframe | fichiers envoyés et servis par CrazyGames (une iframe de notre adresse est possible, déconseillée) | fichiers envoyés |
| Autres règles | HTTPS pour tout domaine extérieur | pas de marque d'un autre portail, pas de connexion externe, mentions de confidentialité si l'on recueille des données | liens sortants par le SDK, requêtes externes bloquées par défaut, outils de mesure à faire approuver, pas de chat, serveurs multijoueurs à faire approuver |
| Revenus | dons | partage des revenus publicitaires (taux non publié) | 50/50 sur les joueurs venus de Poki, 100 % sur ceux qu'on amène |

**Recommandation, retenue par le propriétaire (§ 7)** : **itch.io d'abord** (pas de SDK, pas de pub, une communauté qui commente, un journal de développement). **CrazyGames ensuite, au lancement de base** (pas de SDK, pas de pub, leur équipe teste, et l'on voit s'il y a un public). **Poki non** : son SDK et ses publicités sont obligatoires, et l'exclusivité web contredit notre propre site.

**Ce que ça change dans le code** (une « version portail », `VITE_PORTAL`, préparée par l'agent) :
- **Le jeu seul**, sans l'accueil ni les mentions : pas de service worker ni d'installation (on est dans l'iframe d'un autre site), pas de lien sortant (source, mentions), un lien discret vers le site seulement si le portail l'accepte.
- **Le mode en ligne** : les fichiers servis par le portail appellent l'API sur une autre origine. Il faudrait une adresse d'API absolue, du CORS sur `/api/rooms` et l'origine du portail acceptée par le WebSocket. **Au départ, la version portail propose le solo et le jeu à plusieurs sur un appareil**, et le mode en ligne vient ensuite si le portail l'accepte.
- **La mesure** : Umami ne compte que les hôtes de `data-domains`. Sur itch.io, on peut ajouter son hôte. Sur CrazyGames, ce sont les statistiques du portail. Les rapports d'usage (`/api/usage`) suivent la même règle que l'API.
- **La mention légale** : un paragraphe par copie hébergée ailleurs. L'hébergeur est le portail, ses propres cookies et sa publicité éventuelle relèvent de sa politique, et la copie ne garde sur l'appareil que ce que le jeu garde déjà.
- **La politique de sécurité** (`build/security.ts`) : pour une archive servie par le portail, nos en-têtes ne s'appliquent pas, ce sont ceux du portail. Pour une iframe de notre adresse, `frame-ancestors 'none'` et `X-Frame-Options: DENY` la bloquent : il faudrait une adresse à part dont la politique nomme le portail. On l'évite en envoyant des fichiers.

### 4.4 Les vidéos courtes (TikTok, Reels, Shorts)

**Ce qui coûte peu** : l'agent peut **filmer le jeu tout seul**. Une partie se rejoue depuis sa seed et ses actions, et Chromium enregistre l'écran à la taille d'un téléphone. On choisit une donne où le coup arrive, on la rejoue, on enregistre. Le montage (texte à l'écran, recadrage 9:16, sous-titres) se fait par script. Le propriétaire n'a plus qu'à regarder, valider et publier depuis son compte, avec un son de la bibliothèque de l'application. Il ne filme rien (§ 7).

**Quelques concepts** (15–30 s, l'accroche dans la première seconde) :
1. **« Le coup de Tamalou »** : il annonce avec un Roi rouge et un As, tout le monde retourne, 1 point contre 23. Accroche : « Il a dit Tamalou avec 1 point. »
2. **« Tu sais compter ? »** : une main à l'écran, trois totaux, la réponse à la fin. C'est le quiz de l'accueil. Les commentaires répondent, ce qui fait tourner la vidéo.
3. **« La défausse rapide »** : un 8 tombe, trois joueurs se jettent dessus, un seul passe, un autre prend une pénalité. Au ralenti.
4. **« Les règles en 30 secondes »** : la page des règles, carte par carte, puis « Joue ta première manche, lien en bio ».
5. **« Un seul téléphone au repas de famille »** (pour les fêtes) : l'écran de couverture entre deux joueurs, « Passe le téléphone à Mamie », puis la table. Filmé à l'écran comme les autres (§ 7).

6. **« La Partie du jour »** : la même donne pour tout le monde, le score de l'agent, et « Fais mieux ». Une vidéo par jour serait trop pour 30 minutes par semaine : une par semaine, le lundi.
7. **« Une médaille rare »** : un des treize succès, obtenu en direct (une défausse rapide sur la carte d'un adversaire, par exemple).

**Neuf langues sans effort de tournage** : le jeu est traduit, donc la même partie rejouée peut être filmée dans chaque langue, avec le texte à l'écran traduit par `/translate`. Pour 30 minutes par semaine, on reste à une vidéo par semaine. On publie d'abord en français et en anglais, et une autre langue seulement si le bilan montre un public.

**La mesure** : le référent (`tiktok.com`, `instagram.com`, `youtube.com`) ou le `?via=` du lien en bio (§ 3), puis les parties des jours qui suivent. Une vidéo se juge sur les visites qu'elle amène, pas sur ses vues.

### 4.5 Les lancements ponctuels et une communauté

Un lancement, c'est un post, un jour choisi, et **le propriétaire qui répond aux commentaires** depuis son propre compte. C'est là son vrai coût : avec 30 minutes par semaine, on se limite à deux posts Reddit en douze semaines. L'agent prépare le texte, les captures et les réponses aux questions probables. On relit les règles de chaque communauté au moment de poster.

- **r/WebGames** : accepte les jeux jouables dans le navigateur, sans inscription. C'est le meilleur endroit pour une première sortie. L'accroche : la Partie du jour, en neuf langues, sans compte.
- **r/cardgames** : un post « j'ai fait une version web du Tamalou, un jeu de cartes français ». La règle du jeu intéresse autant que le site.
- **r/boardgames** : l'autopromotion y est très encadrée, à ne tenter que dans le cadre prévu par le sous-forum.
- **Communautés francophones de jeux de société** (forums et sous-forums, à repérer au moment de poster) : c'est le public qui connaît déjà le jeu.
- **Show HN** (Hacker News) : l'angle technique (un moteur pur rejoué depuis une seed, une salle par Durable Object, du code libre) convient mieux que Product Hunt.
- **Product Hunt** : un jeu de cartes y a peu de prise. La sortie marquante est arrivée (0.17.0, neuf langues), mais le lancement coûte une demi-journée : il reste hors du calendrier, sauf si le propriétaire veut y consacrer un samedi.
- **Communautés dans les autres langues** : à repérer langue par langue au moment de poster, et seulement après le bilan de la semaine 6. Un post dans une langue que le propriétaire ne lit pas l'oblige à répondre par traduction : l'agent prépare les réponses, mais le coût est réel.
- **Discord** : pas tout de suite. Un serveur vide fait plus de mal que pas de serveur, et la modération prend du temps chaque semaine. On l'ouvre le jour où `/admin/` montre des appareils qui reviennent chaque semaine. D'ici là, les retours passent par l'e-mail de contact et les tickets GitHub.

**Le moment de l'année** : les fêtes. Un jeu de cartes sur un seul téléphone, pour la table de Noël et du Nouvel An, c'est le message du concept vidéo n° 5 et d'un post dans les communautés francophones mi-décembre.

---

## 5. Ce que les autres pistes ont livré (2026-11-30)

| piste | livré | ce que le marketing en fait |
|---|---|---|
| 8 — langues (L0–L3) | les neuf langues, leurs accueils, leurs mentions et leurs cartes d'aperçu | les règles dans les neuf langues (A2) ; des vidéos par langue (§ 4.4) ; des communautés par langue, plus tard |
| 1 — Partie du jour, Défier un ami | ADR-0031 | l'accroche du premier post Reddit ; le concept vidéo 6 ; l'aperçu des liens (B1) |
| 2 — Parcours, succès | ADR-0032, treize médailles | une raison de revenir ; le concept vidéo 7 ; ce qu'un portail aime voir |
| 3 — leçons | ADR-0030, huit leçons | un joueur venu d'un portail apprend seul ; l'accueil les montre |
| 4–5 — identité, Classé | ADR-0029, contre les bots d'abord | à montrer quand `/admin/` montre des joueurs classés réguliers, pas avant |
| écran de lancement en onglets | ADR-0033 | les captures des portails et des posts sont à refaire avec lui |

---

## 6. Le calendrier (12 semaines, du 30 novembre 2026 au 21 février 2027)

Il tient dans **30 minutes par semaine** pour le propriétaire (sa réponse, § 7). L'agent prépare tout. Le propriétaire relit, publie depuis ses comptes TikTok, YouTube et Reddit, et répond aux commentaires du jour. Revu le 2026-11-30 : ce qui attendait les autres pistes avance, puisqu'elles sont livrées.

| semaine | dates | propriétaire (≈ 30 min) | agent | dépend de |
|---|---|---|---|---|
| S1 | 30 nov – 6 déc | Search Console, Bing, Umami, `/admin/` (§ 1) ; relire la page des règles en français | page des règles dans les neuf langues, `play-opened`, `llms.txt` ; CSP appliquée si la console est propre | — |
| S2 | 7 – 13 déc | relire la carte des liens vers le jeu | carte d'aperçu des liens de salle et de défi (B1), `?via=` (§ 3), « Fais découvrir Tamalou » (B3), JSON-LD (A3) ; vidéos 1, 5 et 6 tournées et montées | — |
| S3 | 14 – 20 déc | post r/WebGames (la Partie du jour, neuf langues), répondre le jour même | texte du post, captures avec l'écran en onglets, réponses probables | Search Console branché (S1) |
| S4 | 21 – 27 déc | publier la vidéo « un seul téléphone au repas de famille » (TikTok + Shorts) | vidéo 2 | — |
| S5 | 28 déc – 3 janv | publier « Tu sais compter ? » | premier bilan : requêtes Search Console, référents, parties par semaine, pages de règles par langue | quatre semaines de mesure |
| S6 | 4 – 10 janv | publier « Le coup de Tamalou » | version portail (solo et un appareil) | — |
| S7 | 11 – 17 janv | créer la page itch.io et y déposer l'archive | archive, visuels, texte et journal de développement itch.io | version portail |
| S8 | 18 – 24 janv | envoyer deux e-mails aux sites de règles (A5) | e-mails rédigés ; titres réécrits d'après les requêtes réelles ; vidéo 7 | — |
| S9 | 25 – 31 janv | soumettre à CrazyGames, lancement de base | dossier CrazyGames (textes dans les langues qu'il accepte, images, vidéo) | — |
| S10 | 1 – 7 févr | post r/cardgames | vidéo 3 ; la même partie filmée en anglais pour les Shorts | — |
| S11 | 8 – 14 févr | publier une vidéo « Partie du jour » | une autre langue de vidéo si le bilan de S5 montre un public | bilan S5 |
| S12 | 15 – 21 févr | lire le bilan, décider la suite | bilan par canal et par langue : visites, parties, appareils qui reviennent, joueurs classés ; propositions pour le trimestre suivant | — |

Ce qui ne rentre pas dans 30 minutes reste hors du calendrier : Show HN et Product Hunt (une demi-journée de réponses le jour J), Discord (de la modération chaque semaine), les communautés dans les autres langues, les e-mails au-delà de deux. Le bilan de la semaine 12 dit s'il faut en reprendre un.

---

## 7. Les réponses du propriétaire (2026-11-29)

1. **Temps** : 30 minutes par semaine. L'agent prépare tout, le propriétaire relit et publie (§ 6).
2. **Réseaux** : TikTok, YouTube et Reddit. Les vidéos sortent sur TikTok et en Shorts (le même fichier en 9:16). Pas d'Instagram ni de Facebook pour l'instant. Reddit se fait depuis son compte, qui n'est pas neuf.
3. **Publicités** : jamais. On fait itch.io et CrazyGames au lancement de base, sans SDK ni publicité. Le lancement complet de CrazyGames (qui impose le SDK et sa publicité) et Poki sont exclus.
4. **Apparaître** : non, l'écran seulement. Toutes les vidéos sont des parties rejouées et filmées par l'agent. Le concept « repas de famille » montre l'écran de couverture entre deux joueurs, sans mains ni visage, et du texte à l'écran remplace la voix.
5. **Budget** : rien. Aucune action payante, aucun outil payant. On en reparle au bilan de la semaine 12.
