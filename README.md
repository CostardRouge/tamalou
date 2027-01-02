<div align="center">

<a href="https://tamalou.steevepommier.com/"><img src="apps/web/public/icon.svg" width="88" alt=""></a>

# Tamalou

**Quatre cartes, de la mémoire et du bluff.**<br>
Le jeu de cartes Tamalou, gratuit et sans compte, dans ton navigateur : seul contre des bots ou entre amis.

[**Jouer**](https://tamalou.steevepommier.com/play/) · [**Apprendre en une minute**](https://tamalou.steevepommier.com/) · [**Les règles**](https://tamalou.steevepommier.com/regles/) · [**In English**](https://tamalou.steevepommier.com/en/)

<a href="https://tamalou.steevepommier.com/play/"><img src=".github/readme/demo.webp" width="100%" alt="Une vraie manche contre deux bots : on retient deux cartes, on échange un roi noir contre un 4, un 7 permet de découvrir un roi rouge, puis « Tamalou ! » et la manche est gagnée avec 6 points contre 23 et 25"></a>

</div>

## Comment on joue ?

Tu as quatre cartes face cachée, et tu n'as le droit d'en regarder que deux, une seule fois.
**Le but : finir la manche avec le plus petit total**, sans presque jamais voir ton jeu.

<table>
  <tr>
    <td width="33%"><img src=".github/readme/etape-retenir.webp" alt="Quatre cartes, dont deux retournées : un roi de carreau et un 2 de carreau"></td>
    <td width="33%"><img src=".github/readme/etape-echanger.webp" alt="Un 4 de carreau vient d'être pioché, à côté des quatre cartes cachées"></td>
    <td width="33%"><img src=".github/readme/etape-annoncer.webp" alt="Fin de la manche : 6 points pour toi, 25 pour Ada, 23 pour Basile"></td>
  </tr>
  <tr>
    <td valign="top"><b>1. Retiens.</b> Regarde deux de tes cartes. Elles se retournent, à toi de t'en souvenir.</td>
    <td valign="top"><b>2. Échange.</b> Pioche, garde les petites cartes, débarrasse-toi des grosses.</td>
    <td valign="top"><b>3. Annonce.</b> Dis « Tamalou ! » quand tu crois avoir le plus petit total. Si tu te trompes : 10 points de plus.</td>
  </tr>
</table>

### Certaines cartes ont un pouvoir

Pioche-les et jette-les aussitôt pour t'en servir.

<table>
  <tr>
    <td align="center"><img src=".github/readme/carte-7-8.webp" height="110" alt="7 et 8"></td>
    <td align="center"><img src=".github/readme/carte-9-10.webp" height="110" alt="9 et 10"></td>
    <td align="center"><img src=".github/readme/carte-valet.webp" height="110" alt="Valet"></td>
    <td align="center"><img src=".github/readme/carte-dame.webp" height="110" alt="Dame"></td>
  </tr>
  <tr>
    <td align="center" valign="top">Regarde une de <b>tes</b> cartes</td>
    <td align="center" valign="top">Regarde une carte d'un <b>adversaire</b></td>
    <td align="center" valign="top">Échange une carte avec un adversaire, <b>à l'aveugle</b></td>
    <td align="center" valign="top">Regarde une carte, <b>puis</b> échange si tu veux</td>
  </tr>
</table>

<img src=".github/readme/carte-roi-rouge.webp" height="110" align="left" alt="Roi de cœur">

**Le roi rouge vaut zéro.** C'est la meilleure carte du jeu, alors que le roi noir en vaut 10.

**Et reste attentif, même quand ce n'est pas ton tour** : si la carte du dessus de la défausse a le même rang
qu'une des tiennes, jette-la avant les autres. Une carte de moins, des points en moins.

<br clear="left">

## Avec qui ?

- **Seul**, contre 1 à 9 bots de trois niveaux. Ça marche aussi sans internet.
- **Sur un seul appareil** : on se passe le téléphone, et un écran cache ton jeu entre deux joueurs.
- **En ligne**, chacun sur son appareil : un code, un lien ou un QR code, et la partie commence.
- **Sur le Wi-Fi de la maison** : comme en ligne, mais sans internet, avec [un petit serveur chez toi](#jouer-sans-internet).

On joue jusqu'à dix, et des bots peuvent compléter la table.

## De quoi revenir demain

<table>
  <tr>
    <td width="25%"><img src=".github/readme/ecran-defi.webp" alt="L'écran Défis : la partie du jour et une série de trois jours"></td>
    <td width="25%"><img src=".github/readme/ecran-parcours.webp" alt="La carte du parcours, à l'étape 7 sur 15"></td>
    <td width="25%"><img src=".github/readme/ecran-regles.webp" alt="L'écran des règles : paquet, valeurs, main, pouvoirs, défausse rapide"></td>
    <td width="25%"><img src=".github/readme/ecran-cartes.webp" alt="Le choix des cartes : couleur, motif, lettre et effet"></td>
  </tr>
  <tr>
    <td valign="top"><b>La partie du jour.</b> La même donne pour tout le monde. Compare ton score avec tes amis.</td>
    <td valign="top"><b>Le parcours.</b> Quinze étapes, des étoiles à gagner et des bots de plus en plus forts.</td>
    <td valign="top"><b>Tes règles.</b> Chez toi, le valet fait autre chose ? Tout se change, et se partage d'un lien.</td>
    <td valign="top"><b>Tes cartes.</b> La couleur, le motif, la lettre, et des reflets à débloquer.</td>
  </tr>
</table>

Il y a aussi huit petites leçons pour apprendre les pouvoirs, un classement, et le jeu parle neuf langues.
Depuis ton navigateur, tu peux l'installer comme une application.

## Jouer sans internet

Pour un chalet sans réseau ou une box en panne : une machine fait le serveur, les téléphones la rejoignent en Wi-Fi.
Sur un serveur maison sous Linux, avec [Docker](https://docs.docker.com/engine/install/), à préparer tant que tu as internet :

```bash
git clone https://github.com/CostardRouge/tamalou.git
cd tamalou
docker compose up -d
docker compose logs
```

La dernière commande affiche l'adresse et le QR code à scanner. Sur un Mac ou un PC, sans Docker, ou pour changer les
réglages : [le guide du serveur local](CONTRIBUTING.md#le-serveur-du-réseau-local).

## Pour aller plus loin

- [**Nouveautés**](CHANGELOG.md) : ce qu'apporte chaque version (en anglais)
- [**Contribuer**](CONTRIBUTING.md) : le code, les commandes, les tests
- [**Spécification**](docs/SPEC.md) et [**décisions**](docs/DECISIONS.md) : toutes les règles en détail, et le pourquoi des choix
- [**Une question, un bug, une idée ?**](https://github.com/CostardRouge/tamalou/issues)

## Licence

[MIT](LICENSE) © [Steeve Pommier](https://steevepommier.com)
