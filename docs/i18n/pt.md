# Style guide — Português do Brasil (`pt`)

Read with `docs/i18n/glossary.md` before translating into Portuguese (the `/translate` skill does). **Brazilian** Portuguese (ADR-0028), `lang="pt-BR"`. Settled at step L2 (2026-11-29); no native speaker has reviewed it yet (ADR-0028): the list at the bottom says what one should look at first.

## Register and variety

- **«você»**, never «tu» nor «o senhor»: a game between friends, as French says «tu». Imperatives as Brazil speaks them, in the «você» form (`Compre`, `Toque`, `Escolha`, `Descarte-a`). Object pronouns follow the written standard (`Descarte-a`, `Memorize-as`, `olhá-la`) but the tone stays light; «te» is not mixed with «você» («ajuda você», «dá uma carta para você», never «te dá»).
- **Brazil's words, never Portugal's**: «tela» (not «ecrã»), «celular» (not «telemóvel»), «aparelho» for a device, «usuário», «arquivo» (not «ficheiro»), «baixar» (download), «salvar», «excluir», «compartilhar», «mouse», «aba», «app». «On-line» / «off-line» with the hyphen (the VOLP spelling).
- Gender: French's generic masculine stays masculine («eliminado», «Sozinho na mesa», «Pronto»). The home screen's «Bienvenue» (`helloNobody`, a title the name replaces) is «Olá», like «Olá, {name}».
- «Sem conta» for «sans compte» in the game, «sem cadastro» on the home page and its card, where it is what Brazilians search and read on app pages.

## Punctuation and typography

- Quotes **“ ”**, no inner spaces (buttons named in a sentence: `toque em “{ready}”`).
- **No space before `:` `;` `!` `?`**; the French no-break spaces (` `, `&#160;`) are dropped. No opening marks.
- Ordinals `1º`, `2º` (every `ordinal_*` is `{n}º`: a rank, a place, «1º eliminado»); `nº` for «numéro».
- Numbers: `30 s`, `+10`, `100 pontos`; no thousands separator in the game.
- Capitals only at the start of a sentence, for card names used as names («o Rei vermelho», «a Dama», as French writes «la Dame»), preset names («Clássico») and the screen «Ranqueada».

## Cards and words of the game

- Ranks: **Ás, 2–10, Valete, Dama, Rei, Coringa**; corner letters **J Q K** (the deck sold in Brazil). Suits: **espadas, copas, ouros, paus**, plural after «de» («Dama de copas», «7 de espadas»). The avatar icons are the suits' names too («Espadas», «Copas»…).
- Brazilian players **«compram»** a card from **«o monte»** and **«descartam»** on **«o descarte»**; «pegar o descarte» takes its top card. «Baralho» is the 52-card pack (rules: «Número de baralhos»), «monte» the draw pile: the two never collide.
- **«pedir Tamalou»**, as one «pede truco»; the splash keeps «anuncia o fim da rodada». A made / failed Tamalou is «certo» / «errado» as labels, «acertou» / «errou o Tamalou» in sentences.
- **Rounds and laps**: «rodada» is the round (manche), **«a última volta»** the last lap after a call (dernier tour), «a vez» or «o turno» one player's turn («Sua vez», «Vez de {name}», «Turnos antes de pedir»). The glossary's first proposal had «a última rodada» for the last lap, which collided with «rodada»: changed (see `glossary.md`).
- **«Histórico»** is the journal (what Brazilian apps call a log); «a história do descarte» is the discard laid out. «Anfitrião» the game master, «predefinição» a preset, «Ranqueada» the ranked mode («partida ranqueada», «perfil ranqueado»), «o ranking» its leaderboard.

## Traps

- **Articles and contractions with a placeholder**: «do {name}», «da {name}» would need the player's gender: write «de {name}» («a carta {n} de {name}», «Vez de {name}»); «dele/dela» after a name is avoided too («para a própria mão», «olha uma das próprias cartas»).
- **A card's name in a sentence** (`{card}` = «Dama de copas» or «7 de espadas») takes no article and no agreeing pronoun: the journal and the lessons use a colon («pega do descarte: {card}», «Carta comprada: {card}», «{malo} tem esta: {card}»), and where French says «ton {card}», Portuguese says **«sua carta {card}»** (the possessive agrees with «carta», always feminine; «seu/sua {card}» alone would need the card's gender). The pronoun after it is «a» (for «carta»): «Descarte-a».
- `{ranks}` (one or more rank names joined by «ou») follows «Poder de»: «Poder de {ranks}: …», never «um/uma {ranks}».
- The home page's guided round names its cards with their article built in (`cardAce` «um ás», `cardNumber` «um {n}», `cardJack` «um Valete», `cardQueen` «uma Dama», `cardKing` «um Rei {color}» with «vermelho» / «preto»): numbers are masculine in Portuguese («um 7»), so every sentence there reads right.
- Malo is a «he» («dar a ele», «as cartas dele»): the name is fixed, so that agreement is safe.

## Length

Portuguese runs about 10–20 % longer than French. The action bar's captions (`bar*`) are **one short word** (`Rápido`, `Pular`, `Manter`, `Seguir`, `Devolver`); a button keeps to its French length («Memorizei», «Anotado», «Não trocar»). «Configurações» (Réglages) is long but the word every Brazilian phone uses. Check `pnpm i18n:shots pt`.

## Names

- Bots (`botNames`): nine old-fashioned, faintly comic Brazilian first names, A to I, alternating men and women: Agenor, Benedita, Clodoaldo, Dulcineia, Epaminondas, Florisbela, Godofredo, Hermelinda, Isaltino.
- Ranked names (`packages/ranking` `NAME_WORDS.pt`): «{card} {adj} {num}», the adjective agreeing with the card («Dama Esperta 057», «Rei Brincalhão 003»; only Dama is feminine).

## The legal notice

Translated in full; it opens with «a versão em francês é a que prevalece». The French law's names stay French and are explained once («Loi pour la confiance dans l’économie numérique, a lei francesa sobre a economia digital», «o RGPD, o regulamento europeu de proteção de dados» — Brazil knows the LGPD, not the RGPD; «a CNIL, a autoridade francesa de proteção de dados»).

## For a native reviewer, first

- `pedir Tamalou`, `comprar`, `o monte`, `a última volta`, `Histórico`, `Ranqueada`, `predefinição`: the glossary's choices.
- `Vermelhão` (vermilion, avatar and card back): a real colour name, but it may read as "big red"; «Carmim» or «Escarlate» are the fallbacks.
- `Furta-cor` (the «Irisé» effect), `Testezinho` (the home page's quiz kicker), `cara de pau` in the tagline: the tone.
- The bots' names and the ranked adjectives: funny, or merely odd?
- Reviewed by a native: nothing yet.
