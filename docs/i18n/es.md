# Style guide — Español (`es`)

Read with `docs/i18n/glossary.md` before translating into Spanish (the `/translate` skill does). Settled at step L1 (2026-11-29); no native speaker has reviewed it yet (ADR-0028): the list at the bottom says what one should look at first.

## Register and variety

- **«tú»**, never «usted»: a game between friends, as French says «tu». Imperatives in «tú» (`Roba`, `Toca`, `Elige`).
- **Neutral Spanish**: understood from Madrid to Mexico City. No «vosotros» (say «los demás», «cada uno», or a passive with «se»); none of the words one country uses and another finds odd: «ordenador» is avoided where «dispositivo» or «teléfono» does, «coger» never (always «tomar»), «móvil»/«celular» never (say «teléfono»).
- Gender: French masculine for a generic player («éliminé», «Seul à la table») stays masculine («eliminado», «Solo en la mesa»); where French is neutral, Spanish finds a neutral form, never «Bienvenido». The home screen's «Bienvenue» (`helloNobody`, a title the name replaces) is «Hola», like «Hola, {name}»: «Te damos la bienvenida» overflows that title on a phone (L1's shots).

## Punctuation and typography

- **¡…! and ¿…?** always open, also in the middle of a sentence («Descarte rápido: ¿quién lo reclama?») and before a placeholder («¡Gana {name}!»).
- **No space before `:` `;` `!` `?`**, unlike French: the French no-break spaces (` `, `&#160;`) are dropped.
- **Quotes «…»** (the RAE's first choice), no inner spaces; “…” inside them if ever needed.
- Ordinals `1.º`, `2.º` (masculine: «puesto»), `1.er` before a masculine noun («1.er eliminado»). `n.º` for «numéro».
- Numbers: `30 s`, `+10`, `100 puntos`; no thousands separator in the game.
- Capitals only at the start of a sentence and for card names used as names («la Reina», «el Rey rojo», as French writes «la Dame»), the preset names («Clásico») and the screen «Clasificatoria».

## Cards and words of the game

- Ranks: **As, 2–10, Jota, Reina, Rey, Comodín**; corner letters **J Q K** (the poker deck sold in Spain and Latin America). Suits: **picas, corazones, diamantes, tréboles**, plural after «de» («Reina de corazones»).
- «carta», never «naipe»; «baraja» is the 52-card pack, «mazo» the draw pile (see the glossary).
- «cantar Tamalou» for the call; «¡Tamalou!» with both marks.
- A placeholder holding a card's name (`{card}` = «Reina de corazones») takes no article: write `toma del descarte: {card}` rather than `toma la {card}`, whose article would need the card's gender. If a sentence truly needs agreement with a placeholder, add a key variant for every language (`/translate` step 3), never a form that is wrong half the time.

## Neutral words (the L1 review's findings)

- A place is «lugar», never «sitio» (Spain; and «sitio» is also a website). A computer is «equipo», never «ordenador» or «computadora». Write down: «anotar», not «apuntar» (Latin America hears "aim"). A photo is «tomar una foto», not «hacer». «A la cabeza de», not «en cabeza de».
- «por una rival» reads as a woman: say «por una de un rival» (a card of an opponent).
- «acertar» takes a person: «el Tamalou cuenta como acertado», not «el Tamalou se acierta».
- «contar» is both "count" and "tell": before a number it reads "count"; the discard's story is «Historia del descarte».
- «de más» is "too many": additional bots are «Bots adicionales».
- The lessons' review: «quedarse con» (not «quedarse algo»), «no corresponde» (not «no toca»), «justo después de» (not «nada más»); cards turned over «se destapan» (not «se dan la vuelta», as if by themselves); a card name opening an exclamation goes alone («¡{seen}, que vale…!»), never after «Es».

## Length

Spanish runs about 15–25 % longer than French. The action bar's captions (`bar*`) are **one short word** (`Rápido`, `Pasar`, `Devolver`); a button keeps to its French length or the shots show it ellipsed. Check `pnpm i18n:shots es`.

## Names

- Bots (`botNames`): nine old-fashioned, faintly comic Spanish first names, A to I, alternating men and women, as the French list does: Anacleto, Bonifacia, Casimiro, Dorotea, Eustaquio, Filomena, Gumersindo, Hermenegilda, Inocencio.
- Ranked names (`packages/ranking` `NAME_WORDS.es`): «{card} {adj} {num}», the adjective agreeing with the card («Reina Astuta 057», «Rey Juguetón 003»; Jota and Reina are feminine).

## The legal notice

Translated in full; it opens with «la versión francesa es la que hace fe». The French law's names stay French and are explained once («Loi pour la confiance dans l’économie numérique», «la CNIL, la autoridad francesa de protección de datos»).

## For a native reviewer, first

- `cantar Tamalou`, `robar`, `anfitrión`, `preajuste`, `Clasificatoria`: the choices of the glossary's notes.
- The bots' names and the ranked adjectives: funny, or merely odd?
- The home page's guided round (`src/landing/text/es.ts`): the tone of Malo («un bot no muy listo»; «malo» is also "bad" in Spanish, a happy accident).
- Reviewed by a native: nothing yet.
