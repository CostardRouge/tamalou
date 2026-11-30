import type { LandingText } from './fr.ts';

/** The home page in Italian (fr.ts is the source; docs/i18n/it.md). */
const it: LandingText = {
  title: 'Tamalou — il gioco di carte di memoria e bluff, da giocare online',
  description:
    'Gioca la tua prima manche di Tamalou in un minuto, proprio qui: quattro carte coperte, memoria e bluff, vince il totale più basso. Da solo contro i bot, in più persone su un solo dispositivo, in Wi-Fi o online. Gratis, senza account.',
  navAria: 'Sezioni',
  navRound: 'La manche',
  navValues: 'I valori',
  navLessons: 'Le lezioni',
  navModes: 'Modalità',
  navPlay: 'Gioca',
  navRules: 'Regole',
  langMenu: 'Lingua: {lang}',

  eyebrow: 'Impara giocando · un minuto',
  heroTitle: 'La tua prima manche di Tamalou, <em>proprio qui.</em>',
  heroLead:
    'Niente regole da leggere: Malo, un bot non proprio furbo, ti aspetta. Segui la guida, e chiama «Tamalou!» quando credi di avere il totale più basso.',

  roundAria: 'Una manche di prova contro un bot',
  bot: 'Malo',
  you: 'Tu',
  piles: ['Mazzo', 'Scarti'],
  splash: 'Tamalou!',
  where: ['più a sinistra', 'al centro a sinistra', 'al centro a destra', 'più a destra'],
  yourSlot: 'La tua carta {where}',
  botSlot: 'La carta di Malo {where}',
  points: '{who}: {n}',

  tagTurn: 'Il tuo turno · {n}',
  tagBot: 'Tocca a Malo',
  tagLast: 'Ultimo giro',
  tagEnd: 'Fine della manche',
  peekTitle: 'Ricorda le tue due carte di destra',
  peekText: 'Toccale per guardarle. Poi verranno coperte: la memoria è tutto, in questo gioco.',
  waitTitle: 'Ricorda bene…',
  waitText: 'Quello che vedi non resterà visibile a lungo.',
  calledTitle: 'Tamalou!',
  calledText: 'Malo gioca un ultimo giro, poi si scopre tutto.',
  turnTitle: 'Tocca a te',
  turnFirst: 'Pesca una carta sconosciuta, o prendi la carta visibile degli scarti: {card}, che vale {value}.',
  turnNext: 'Pesca, prendi lo scarto ({card}), o chiama «Tamalou!» se credi di avere il totale più basso.',
  lowTitle: 'Il mazzo è quasi vuoto',
  lowText: 'In questa manche di prova, è il momento: chiama «Tamalou!».',
  takeTitle: 'Prendi {card}',
  takeText: 'Una carta presa dagli scarti va tenuta: tocca la carta che sostituisce.',
  drawTitle: 'Peschi {card}',
  drawPeekOwn: 'Scartala subito: il suo potere ti fa guardare una delle tue carte. Oppure tienila toccando una carta.',
  drawPeekOther: 'Scartala per guardare una carta di Malo, oppure tienila toccando una delle tue carte.',
  drawLow: 'È una carta bassa: tienila. Tocca una delle tue carte di sinistra, quelle che non conosci.',
  drawOther: 'Tienila toccando la carta che sostituisce, oppure scartala.',
  powerOwnTitle: 'Potere: guarda una delle tue carte',
  powerOwnText: 'Tocca quella che non conosci ancora.',
  powerOtherTitle: 'Potere: guarda una carta di Malo',
  powerOtherText:
    'Tocca una delle sue carte. Sapere che cosa nasconde aiuta a scegliere il momento di chiamare Tamalou.',
  quickTitle: 'Scarto rapido!',
  quickText: 'Malo ha appena scartato {card}. Tu ne hai una uguale, e sai dov’è: toccala, svelto.',
  botTitle: 'Malo gioca…',
  botText: 'Pesca, poi tiene o scarta.',
  winTitle: 'Vinto, {me} contro {bot}!',
  winText: 'Hai il totale più basso: la manche è tua. Una vera partita fa seguire le manche fino a 100 punti.',
  loseTitle: 'Sbagliato: {me} contro {bot}',
  loseText: 'Chiamare Tamalou senza il totale più basso costa +10. La rivincita?',
  winLine: 'Pronto per un vero tavolo?',
  loseLine: 'La rivincita ti aspetta.',

  noteSwapOut: 'La tua carta va negli scarti: era {card}.',
  noteQuickHit: 'Una carta in meno! E Malo non se l’aspettava.',
  noteQuickMiss:
    'Non era quella giusta. In una vera partita, sarebbe una carta di penalità; questa volta te la perdoniamo.',
  noteBotSwap: 'Malo scambia una carta e scarta {card}.',
  noteBotDiscard: 'Malo scarta {card}.',

  actDraw: 'Pesca',
  actTake: 'Prendi lo scarto',
  actCall: 'Tamalou!',
  actDiscard: 'Scarta',
  actPass: 'Lascia correre',
  actReplay: 'Rigioca questa manche',
  play: 'Gioca una vera partita',
  roundLessons: 'Impara i poteri',

  movesTitle: 'I gesti del Tamalou:',
  moves: ['Guardare', 'Pescare', 'Scambiare', 'Scartare', 'Un potere', 'Scarto rapido', 'Tamalou!'],

  // How a card is named in a sentence.
  cardAce: 'un asso',
  cardNumber: 'un {n}',
  cardJack: 'un Fante',
  cardQueen: 'una Regina',
  cardKing: 'un Re {color}',
  red: 'rosso',
  black: 'nero',

  quizKicker: 'Piccolo test',
  quizTitle: 'Quanto vale questa mano?',
  quizSub:
    'Le figure valgono 10, l’asso 1, le altre il loro valore. E il Re rosso? Zero. Il totale più basso vince la manche.',
  quizAria: 'La tua risposta',
  quizAsk: 'Fai il conto, poi scegli.',
  quizRightKing: 'Esatto! E non hai dimenticato che il Re rosso vale zero.',
  quizRight: 'Esatto! Sei pronto per il tavolo.',
  quizWrongKing: 'Sbagliato: {n}. Il Re rosso vale zero, non 10.',
  quizWrong: 'Sbagliato: {n}. Le figure valgono 10, l’asso vale 1.',
  quizNext: 'Mano successiva',
  quizScore: '{good} su {tries}',

  // The way into the game's lessons (ADR-0030): their titles and lines are the game's own words.
  lessonsKicker: 'E i poteri?',
  lessonsTitle: 'Otto brevi lezioni, sul vero tavolo',
  lessonsSub:
    'Guardare una carta, scambiare alla cieca, lo scarto rapido, il momento giusto per chiamare: ogni lezione mostra un gesto, contro Malo. Un errore viene perdonato.',
  lessonsGo: 'Comincia la prima lezione',

  dailyKicker: 'La sfida del giorno',
  dailyTitle: 'Una distribuzione, la stessa per tutti',
  dailyText:
    'Ogni giorno a mezzanotte, una manche contro tre bot, la stessa per tutti. Condividi il tuo punteggio e le tue mosse, mai le tue carte, sfida un amico con la stessa distribuzione e mantieni la tua serie.',
  dailyPlay: 'Accetta la sfida',

  modesTitle: 'Poi, gioca sul serio',
  modesSub: 'Manche una dopo l’altra fino a 100 punti, contro bot o persone, o entrambi allo stesso tavolo.',
  modes: [
    {
      icon: 'bot',
      t: 'Da solo contro i bot',
      p: 'Tre livelli, dal bot che dimentica tutto a quello che conta le carte.',
    },
    {
      icon: 'phone',
      t: 'Su un solo dispositivo',
      p: 'Ci si passa il dispositivo. Uno schermo nasconde le tue carte tra un giocatore e l’altro.',
    },
    {
      icon: 'home',
      t: 'Sulla rete di casa',
      p: 'Ognuno sul suo dispositivo, senza internet: un piccolo server e un codice QR.',
    },
    { icon: 'globe', t: 'Online', p: 'Una stanza temporanea, un codice o un link da condividere. Niente account.' },
  ],

  bandTitle: 'Le tue regole, il tuo tavolo',
  bandText:
    'Da te il Fante non fa la stessa cosa? Ogni regola si imposta prima della partita, e si condivide con un link. Gratis, senza account, funziona offline.',
  bandPlay: 'Gioca ora',

  footBy: 'Tamalou, un gioco di <a href="{url}">{name}</a>',
  footAria: 'Piè di pagina',
  footSource: 'Codice sorgente',
  footLegal: 'Note legali',
  footRules: 'Regole del Tamalou',
  rulesLine: 'Preferisci leggerle comunque? <a href="{rules}">Le regole del Tamalou</a>, chiare e illustrate.',

  notFoundTitle: 'Pagina non trovata — Tamalou',
  notFoundEyebrow: 'Errore 404',
  notFoundHeading: 'Questa carta non è nel mazzo.',
  notFoundText:
    'Questo indirizzo non porta a nessuna pagina di Tamalou: forse è cambiato, o ci si è infilata una lettera di troppo.',
  notFoundPlay: 'Gioca',
  notFoundHome: 'Home',
};

export default it;
