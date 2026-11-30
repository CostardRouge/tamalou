# Style guide — Deutsch (`de`)

Read with `docs/i18n/glossary.md` before translating into German (the `/translate` skill does). Settled at step L2 (2026-11-29); no native speaker has reviewed it yet (ADR-0028): the list at the bottom says what one should look at first. German is the **longest** language (about 30 % longer than English): it is the test of the one-line action bar, the buttons and the rules' tiles on a phone.

## Register

- **«du»**, lower case, never «Sie»: a game between friends, as French says «tu» («du ziehst», «deine Karten»). Imperatives in «du», without the final -e where speech drops it: `Zieh`, `Leg`, `Merk dir`, `Tausch`, `Ruf`, `Schieb`; but `Tippe`, `Wähle`, `Behalte` (the short forms read clipped).
- Generic players are masculine, as French writes them («der Rufende», «jeder … seine»; «dernier en lice» is «bis zum Letzten», «bis nur noch ein Spieler übrig ist»). Malo is a he («er», «ihm», «seine Karten»), as French says «il».
- The home screen's «Bienvenue» (`helloNobody`) is «Willkommen», «Bonjour {name}» is «Hallo {name}».

## Punctuation and typography

- Quotes **„…“** (low-high), around button names too: «tippe auf „{end}“», «Ruf „Tamalou!“».
- **No space before `: ; ! ?`**: the French no-break spaces (` `, `&#160;`) are dropped.
- **A full sentence after a colon starts with a capital** («Du bist dran: Zieh eine Karte.», «Fähigkeit: Sieh dir … an»); a fragment does not («raus bei 50», «falsch: Strafe» — a noun keeps its capital anyway).
- Ordinals `{n}.` (all four `ordinal_*`): «1. von 4», «Du bist 3. von 120».
- Units: `30 s`, `Pkt.` (abbreviation with its full stop), `+10`.
- Dashes: `–` (en dash with spaces) in the page titles, where French uses `—`.
- Nouns capitalised, as German writes them; `styles/lang.css` hyphenates German buttons and titles.

## Cards and words of the game

- Ranks: **Ass, 2–10, Bube, Dame, König, Joker**; corner letters **B D K** (the French-suited deck sold in Germany). Suits **Pik, Herz, Karo, Kreuz**.
- A card's name (`cardOf`) is **`{suit}-{rank}`**: «Herz-Dame», «Pik-Ass», «Karo-7», «Kreuz-10», as German card players say «Kreuz-Bube». A Joker is «Joker».
- «Stapel» is the draw pile, «Ablagestapel» the discard (short «Ablage» on buttons and captions: «Ablage nehmen»), «ablegen» to discard, «schnelles Ablegen» the quick discard, «Kartenspiel» the 52-card pack (rules: «Anzahl Kartenspiele»).
- **«ziehen» is «piocher» only.** A drag is «schieben» («Schieb deine Karte auf den Ablagestapel»), never «ziehen», which would read as drawing.
- «Zug» is a player's turn and a move; **«Runde» is a manche only**: the last lap is «der letzte Zug» («Die anderen haben noch einen letzten Zug»), never «die letzte Runde».
- «Fähigkeit» is a power; «Tamalou rufen», «Tamalou geschafft / verpatzt»; «Spielleiter», «Raum», «Vorlage» (preset), «Protokoll» (journal), «Ablageverlauf» (the discard's story).
- Ranked: the mode is **«Gewertet»** (a ranked game «gewertetes Spiel», the profile «Wertungsprofil»), the leaderboard **«Rangliste»**, a level «Stufe» («Stufe Dame»), the bots' easy/medium/hard their «Stärke» (never «Stufe», which is the ranked level).
- The home page's `cardWords` are **nominative with an indefinite article** («ein Ass», «eine 7», «ein Bube», «eine Dame», «ein roter König»): every sentence they go into puts them where the nominative is right — after a colon («Gezogen: eine 7»), after «Es war», in brackets, or alone (the quiz's labels).

## Traps (L2's)

- **No ending may depend on `{card}`.** German declines articles, possessives and adjectives by gender (Bube and König masculine, Dame and the numbers feminine, Ass neuter) and case (a weak «den Buben»): «dein {card}», «einen {card}», «{card} ist …» are wrong half the time. Write a colon («nimmt vom Ablagestapel: {card}», «Gezogen: {card}!»), «diese Karte: {card}», a bracket («liegt falsch ({card})»), or the card's name as a label after «auf» («Tippe auf {card}»). The pronoun that follows is «sie», for **die Karte**, never «er»/«es» for the rank. The one apposition left, «deine Karte {mine}» (`lesson_peekSwap_decide`), is for a native to judge.
- **`{ranks}`** (a list, «7 oder 8») takes no article either: «Fähigkeit von {ranks}:», «{ranks} gezogen und gleich abgelegt:».
- **No ending may depend on `{name}`/`{target}`**: no «{name}s Karte», no «seine/ihre» about them; «die Karte von {name}», «Karte {n} von {name}», «{name} gibt {target} eine Karte» (a bare name takes the dative without an article), «hält sie jetzt auf der Hand» instead of «in seiner Hand». Malo is fixed, so «Malos Karte» is fine on the home page.
- A sentence with a placeholder twice in French keeps it twice, and once stays once: the test compares the placeholders as multisets, so a German rewording cannot repeat «{name}» to dodge a pronoun.
- **The challenge (2026-11-29)**: «Son score» is «Das Ergebnis», never «Sein/Ihr Ergebnis» (the rule above: no possessive about a `{name}`); the deal a challenge sends is «die Kartenverteilung» (the cards as dealt; «das Austeilen» is the act); «Jouer le défi» is «Herausforderung annehmen» on the tile, full width, so its length is fine.
- **The card effects' names** (`effectIris` «Schillernd» is an adjective): in a sentence they are quoted and take no article, «Effekt „Schillernd“» (the path's rewards), «„{effect}“ gewinnst du in Etappe {n} der Reise» (`effectLocked`), never a bare «Schillernd» opening a sentence.
- «Tamalou» as a noun is neuter («ein verpatztes Tamalou»); counted calls are «Tamalou-Rufe» (the legal notice's «tes Tamalou»).

## Length

The action bar's captions (`bar*`) are **one short word**: `Ablage`, `Schnell`, `Passen`, `Behalten`, `Weiter`, `Abbruch`, `Zurück` (their full words are in the `aria-label`). Buttons keep to the French length where a German word allows («Gemerkt» for «C’est mémorisé», «Alles klar» for «C’est noté», «Ablage nehmen» for «Prendre la défausse»); long compounds are hyphenated by the stylesheet. Check `pnpm i18n:shots de`.

The launch screen's tab bar (2026-11-30, ADR-0033) has room for one short word per tab: «Spielen», «Challenges», «Fortschritt», «Du». **«Challenges» is a deliberate exception to the glossary's «Herausforderung»** (seventeen letters do not fit a phone's tab, and German apps say «Challenges»); everywhere else, the challenge stays «Herausforderung» / «herausfordern». Do not «fix» it back.

## Names

- Bots (`botNames`): nine old-fashioned, faintly comic German first names, A to I, alternating women and men: Adelheid, Balduin, Clementine, Detlef, Erna, Fridolin, Gertrud, Hubertus, Irmgard.
- Ranked names (`packages/ranking` `NAME_WORDS.de`): «{card} {adj} {num}» with the adjective **after** the card, uninflected, as a nickname («Dame Flink 057», «König Listig 003», «Ass Kühn 412»): a declined adjective before the card would need the Ass's neuter, which the code's `m`/`f` cannot hold.

## The legal notice

Translated in full; it opens with «maßgeblich ist die französische Fassung». «Mentions légales» is **«Impressum»** (the German page of the same purpose), «RGPD» the **DSGVO** (the same EU regulation). The French law's name stays French and is explained once («vom französischen Gesetz … (Loi pour la confiance dans l’économie numérique, Art. 6-III)»), the CNIL as «die französische Datenschutzbehörde».

## For a native reviewer, first

- The action bar and the rules' tiles on a phone; `Tamalou rufen`, `schnelles Ablegen`, `Gewertet`, `Stufe` vs `Stärke`.
- The card names «Herz-Dame», «Karo-7» and the lessons' sentences built around them («Gezogen: {card}!», «deine Karte {mine}»).
- The bots' names and the ranked nicknames («Zwei Listig»?): funny, or merely odd?
- The home page's guided round (`src/landing/text/de.ts`): the tone of Malo («ein nicht besonders schlauer Bot»).
- Reviewed by a native: nothing yet.
