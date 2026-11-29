# Style guide — Italiano (`it`)

Read with `docs/i18n/glossary.md` before translating into Italian (the `/translate` skill does). Settled at step L2 (2026-11-29); no native speaker has reviewed it yet (ADR-0028): the list at the bottom says what one should look at first.

## Register and variety

- **«tu»**, never «Lei»: a game between friends, as French says «tu». Imperatives in «tu» (`Pesca`, `Tocca`, `Scegli`), also on the buttons (`Pesca`, `Scarta`, `Annulla`, `Conferma`), as Italian software writes them; a confirmation question takes the infinitive («Scambiare la tua carta 2…?»).
- Standard Italian, no regionalisms.
- Gender: French masculine for a generic player («éliminé», «Seul à la table») stays masculine («eliminato», «Da solo al tavolo»); where a neutral form reads as well, it wins («Prima volta a Tamalou?» rather than «Nuovo a Tamalou?»).

## Punctuation and typography

- Quotes **«…»**, no inner spaces; no space before `: ; ! ?` (the French no-break spaces are dropped).
- Typographic apostrophe `’` («l’host», «un’altra»), as French writes it.
- Ordinals `1º`, `2º` for every number (`ordinal_*` all `{n}º`; «posto» is masculine); «1º eliminato».
- Accents on capitals written out («È», never «E'»).
- Numbers: `30 s`, `+10`, `100 punti`; the unit is `pt` (Italian has no plural abbreviation).

## Cards and words of the game

- Ranks: **Asso, 2–10, Fante, Regina, Re, Jolly**; corner letters **J Q K** (the French-suited deck sold in Italy). Suits: **picche, cuori, quadri, fiori** («Regina di cuori», «7 di picche»).
- **«la manche»** (invariable: «le manche», «5 manche») for a round, not «la mano»: «mano» is needed for the hand of cards («La tua mano», «Mano vuota», «Disposizione della tua mano»), and «Mano vuota chiude la mano» would say nothing. «manche» is the Italian loanword of game shows and sports («prima manche»). A turn is **«il turno»**, the last lap **«l’ultimo giro»**.
- **«il mazzo»** is the draw pile; the 52-card pack is «un mazzo da 52 carte» in the rules (`sum_deck`, «Numero di mazzi»): the number of cards tells the two apart. **«gli scarti»** is the discard pile (plural: «sugli scarti», «dagli scarti»), **«lo scarto»** its top card («Prendi lo scarto») and the act («lo scarto rapido», «uno scarto rapido»).
- «chiamare Tamalou» for the call, «Tamalou!» with no space; the splash's «annonce la fin de la manche» is «dichiara la fine della manche».
- The game master is **«l’host»** (the word Italian players use for whoever opens a room); a room is «una stanza».
- The ranked mode is **«Classificata»** (its screen), its games «partite classificate», its leaderboard «la classifica», and the player's ranked profile **«il profilo di classifica»** («profilo classificato» would read "classified profile").
- A Tamalou is «riuscito / fallito» as a noun phrase (rules, history); as a verb with a name it is «{name} ha centrato / ha sbagliato il suo Tamalou» (avere: no past participle to agree with the player's gender).

## Traps (met at L2)

- **No article, no elision before a placeholder.** `{card}` is a full card name whose gender varies («il 7 di picche», «la Regina di cuori», «l’Asso di fiori»): write `prende dagli scarti: {card}`, `Carta pescata: {card}`, `È questa: {card}`, `sbaglia ({card})`, or name it as «la tua carta {mine}» (an apposition to «carta», always feminine). Never `il {card}`, `un {card}`, `l’{x}`, and no adjective or pronoun agreeing with it.
- **Names take no article** in Italian, so «di {name}», «a {name}», «con {name}» are right; the euphonic «ad» before a vowel («ad Amilcare») cannot be written for a name we do not know: «a {name}» is kept, acceptable in today's Italian.
- **Verbs with essere agree** with their subject: a `{name}` subject takes a verb with avere or the present («ha messo in pausa», «ha centrato»), never «è riuscito/a». A participle agreeing with «la carta» is fine («l’ha pescata e poi scartata»).
- **Penalty cards are counted** (`{penalty}` = «1 carta di penalità» or «2 carte di penalità»): no «coperta/coperte» after it; «alla cieca» is invariable.
- **Dates**: «dal {date}» is wrong for 8 and 11 («dall’8 novembre»): `historySince` says «Dal giorno {date}».
- Card names in the lessons are never introduced by «un»: French's «Un {card} !» became «Carta pescata: {card}.», «Potere di {ranks}» (no article before a rank list either: «7 o 8», «Regina»).

## Length

Italian runs about 10–20 % longer than French. The action bar's captions (`bar*`) are one short word (`Scarti`, `Rapido`, `Salta`, `Tieni`, `Rimetti`); a button keeps to its French length (`Rimetti giù`, `Tieni tutto`, `Visto`). Check `pnpm i18n:shots it`.

## Names

- Bots (`botNames`): nine old-fashioned, faintly comic Italian first names, alternating men and women: Amilcare, Brunilde, Callisto, Domitilla, Ermenegildo, Fulgenzia, Gervasio, Ildegarda, Lamberto. **A to I with L for H**: Italian has no native first names in H (H, J, K, W, X, Y are foreign letters), so the ninth is an L.
- Ranked names (`packages/ranking` `NAME_WORDS.it`): «{card} {adj} {num}», the adjective agreeing with the card («Regina Astuta 057», «Re Burlone 003»; only Regina is feminine).

## The legal notice

Translated in full; it opens with «fa fede la versione francese». The French law's names stay French and are explained once («Loi pour la confiance dans l’économie numérique», «la CNIL, l’autorità francese per la protezione dei dati»); the RGPD is «il GDPR», the name Italians use.

## For a native reviewer, first

- `la manche` for a round (rather than the glossary's first proposal «la mano»), `gli scarti` / `lo scarto`, `chiamare Tamalou`, `l’host`, `profilo di classifica`: the choices above.
- The bots' names and the ranked adjectives: funny, or merely odd?
- The lessons' sentences built around `{card}` («Carta pescata: Regina di quadri. Potere di Regina: …»), and «la tua carta 5 di fiori»: natural enough?
- The home page's guided round (`src/landing/text/it.ts`): Malo, «un bot non proprio furbo».
- Reviewed by a native: nothing yet.
