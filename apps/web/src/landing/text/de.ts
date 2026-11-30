import type { LandingText } from './fr.ts';

/** The home page in German (fr.ts is the source; docs/i18n/de.md). */
const de: LandingText = {
  title: 'Tamalou – das Kartenspiel mit Gedächtnis und Bluff, online spielen',
  description:
    'Spiel deine erste Runde Tamalou in einer Minute, gleich hier: vier verdeckte Karten, Gedächtnis und Bluff, die niedrigste Summe gewinnt. Allein gegen Bots, zu mehreren an einem Gerät, im WLAN oder online. Kostenlos, ohne Konto.',
  navAria: 'Abschnitte',
  navRound: 'Die Runde',
  navValues: 'Die Werte',
  navLessons: 'Die Lektionen',
  navModes: 'Modi',
  navPlay: 'Spielen',
  navRules: 'Regeln',
  langMenu: 'Sprache: {lang}',

  eyebrow: 'Spielend lernen · eine Minute',
  heroTitle: 'Deine erste Runde Tamalou, <em>gleich hier.</em>',
  heroLead:
    'Keine Regeln zu lesen: Malo, ein nicht besonders schlauer Bot, wartet auf dich. Folge der Anleitung und ruf „Tamalou!“, wenn du glaubst, die niedrigste Summe zu haben.',

  roundAria: 'Eine Proberunde gegen einen Bot',
  bot: 'Malo',
  you: 'Du',
  piles: ['Stapel', 'Ablage'],
  splash: 'Tamalou!',
  where: ['ganz links', 'Mitte links', 'Mitte rechts', 'ganz rechts'],
  yourSlot: 'Deine Karte {where}',
  botSlot: 'Malos Karte {where}',
  points: '{who}: {n}',

  tagTurn: 'Dein Zug · {n}',
  tagBot: 'Malo ist dran',
  tagLast: 'Letzter Zug',
  tagEnd: 'Ende der Runde',
  peekTitle: 'Merk dir deine zwei rechten Karten',
  peekText: 'Tippe sie an, um sie anzusehen. Gleich werden sie umgedreht: Auf das Gedächtnis kommt es an.',
  waitTitle: 'Gut merken…',
  waitText: 'Was du siehst, bleibt nicht lange sichtbar.',
  calledTitle: 'Tamalou!',
  calledText: 'Malo hat noch einen letzten Zug, dann wird alles aufgedeckt.',
  turnTitle: 'Du bist dran',
  turnFirst: 'Zieh eine unbekannte Karte oder nimm die offene Karte vom Ablagestapel: {card}, Wert {value}.',
  turnNext: 'Zieh, nimm vom Ablagestapel ({card}) oder ruf „Tamalou!“, wenn du glaubst, die niedrigste Summe zu haben.',
  lowTitle: 'Der Stapel ist fast leer',
  lowText: 'In dieser Proberunde ist jetzt der Moment: Ruf „Tamalou!“.',
  takeTitle: 'Genommen: {card}',
  takeText: 'Eine Karte vom Ablagestapel musst du behalten: Tippe die Karte an, die sie ersetzt.',
  drawTitle: 'Gezogen: {card}',
  drawPeekOwn:
    'Leg sie sofort ab: Ihre Fähigkeit lässt dich eine deiner Karten ansehen. Oder behalte sie, indem du eine Karte antippst.',
  drawPeekOther:
    'Leg sie ab, um eine Karte von Malo anzusehen, oder behalte sie, indem du eine deiner Karten antippst.',
  drawLow: 'Das ist eine kleine Karte: Behalte sie. Tippe eine deiner linken Karten an, die du nicht kennst.',
  drawOther: 'Behalte sie, indem du die Karte antippst, die sie ersetzt, oder leg sie ab.',
  powerOwnTitle: 'Fähigkeit: Sieh dir eine deiner Karten an',
  powerOwnText: 'Tippe die an, die du noch nicht kennst.',
  powerOtherTitle: 'Fähigkeit: Sieh dir eine Karte von Malo an',
  powerOtherText:
    'Tippe eine seiner Karten an. Zu wissen, was er verbirgt, hilft dir, den Moment für Tamalou zu wählen.',
  quickTitle: 'Schnelles Ablegen!',
  quickText:
    'Malo hat gerade abgelegt: {card}. Du hast eine Karte mit gleichem Rang und weißt, wo: Tippe sie an, schnell.',
  botTitle: 'Malo spielt…',
  botText: 'Er zieht, dann behält er die Karte oder legt sie ab.',
  winTitle: 'Gewonnen, {me} gegen {bot}!',
  winText:
    'Du hast die niedrigste Summe: Die Runde gehört dir. Ein echtes Spiel reiht Runden aneinander, bis 100 Punkte erreicht sind.',
  loseTitle: 'Verpatzt: {me} gegen {bot}',
  loseText: 'Wer ohne die niedrigste Summe Tamalou ruft, bekommt +10. Revanche?',
  winLine: 'Bereit für einen echten Tisch?',
  loseLine: 'Die Revanche wartet.',

  noteSwapOut: 'Deine Karte kommt auf den Ablagestapel: Es war {card}.',
  noteQuickHit: 'Eine Karte weniger! Und Malo hat nichts kommen sehen.',
  noteQuickMiss: 'Das war nicht die richtige. Im echten Spiel gäbe das eine Strafkarte; diesmal sei dir verziehen.',
  noteBotSwap: 'Malo tauscht eine Karte und legt ab: {card}.',
  noteBotDiscard: 'Malo legt ab: {card}.',

  actDraw: 'Ziehen',
  actTake: 'Ablage nehmen',
  actCall: 'Tamalou!',
  actDiscard: 'Ablegen',
  actPass: 'Verzichten',
  actReplay: 'Diese Runde nochmal',
  play: 'Ein echtes Spiel spielen',
  roundLessons: 'Die Fähigkeiten lernen',

  movesTitle: 'Die Gesten von Tamalou:',
  moves: ['Ansehen', 'Ziehen', 'Tauschen', 'Ablegen', 'Eine Fähigkeit', 'Schnelles Ablegen', 'Tamalou!'],

  // How a card is named in a sentence: always in the nominative (after a colon, «Es war …», in brackets).
  cardAce: 'ein Ass',
  cardNumber: 'eine {n}',
  cardJack: 'ein Bube',
  cardQueen: 'eine Dame',
  cardKing: 'ein {color} König',
  red: 'roter',
  black: 'schwarzer',

  quizKicker: 'Kleiner Test',
  quizTitle: 'Wie viel ist diese Hand wert?',
  quizSub:
    'Bildkarten zählen 10, das Ass 1, der Rest seinen Wert. Und der rote König? Null. Die niedrigste Summe gewinnt die Runde.',
  quizAria: 'Deine Antwort',
  quizAsk: 'Rechne nach, dann wähle.',
  quizRightKing: 'Richtig! Und du hast nicht vergessen, dass der rote König null zählt.',
  quizRight: 'Richtig! Du bist bereit für den Tisch.',
  quizWrongKing: 'Leider nein: {n}. Der rote König zählt null, nicht 10.',
  quizWrong: 'Leider nein: {n}. Bildkarten zählen 10, das Ass zählt 1.',
  quizNext: 'Nächste Hand',
  quizScore: '{good} von {tries}',

  // The way into the game's lessons (ADR-0030): their titles and lines are the game's own words.
  lessonsKicker: 'Und die Fähigkeiten?',
  lessonsTitle: 'Acht kurze Lektionen am echten Tisch',
  lessonsSub:
    'Eine Karte ansehen, blind tauschen, schnelles Ablegen, der richtige Moment zum Rufen: Jede Lektion zeigt eine Geste, gegen Malo. Ein Fehler wird verziehen.',
  lessonsGo: 'Mit der ersten Lektion beginnen',

  dailyKicker: 'Herausforderung des Tages',
  dailyTitle: 'Eine Kartenverteilung, für alle dieselbe',
  dailyText:
    'Jeden Tag um Mitternacht eine Runde gegen drei Bots, für alle dieselbe. Teile dein Ergebnis und deine Züge, nie deine Karten, fordere einen Freund mit derselben Kartenverteilung heraus und halte deine Serie.',
  dailyPlay: 'Herausforderung annehmen',

  modesTitle: 'Dann spiel richtig',
  modesSub: 'Runde um Runde bis 100 Punkte, gegen Bots oder Menschen, oder beides am selben Tisch.',
  modes: [
    {
      icon: 'bot',
      t: 'Allein gegen Bots',
      p: 'Drei Stärken, vom Bot, der alles vergisst, bis zu dem, der Karten zählt.',
    },
    {
      icon: 'phone',
      t: 'An einem Gerät',
      p: 'Das Gerät geht reihum. Zwischen zwei Spielern verdeckt ein Bildschirm deine Karten.',
    },
    {
      icon: 'home',
      t: 'Im Heimnetz',
      p: 'Jeder an seinem Gerät, ohne Internet: ein kleiner Server und ein QR-Code.',
    },
    { icon: 'globe', t: 'Online', p: 'Ein Raum auf Zeit, ein Code oder ein Link zum Teilen. Kein Konto.' },
  ],

  bandTitle: 'Deine Regeln, dein Tisch',
  bandText:
    'Bei euch kann der Bube etwas anderes? Jede Regel lässt sich vor dem Spiel einstellen und per Link teilen. Kostenlos, ohne Konto, funktioniert offline.',
  bandPlay: 'Jetzt spielen',

  footBy: 'Tamalou, ein Spiel von <a href="{url}">{name}</a>',
  footAria: 'Fußzeile',
  footSource: 'Quellcode',
  footLegal: 'Impressum',
  footRules: 'Tamalou-Regeln',
  rulesLine: 'Du willst sie doch lesen? <a href="{rules}">Die Tamalou-Regeln</a>, einfach erklärt und bebildert.',

  notFoundTitle: 'Seite nicht gefunden – Tamalou',
  notFoundEyebrow: 'Fehler 404',
  notFoundHeading: 'Diese Karte ist nicht im Spiel.',
  notFoundText:
    'Diese Adresse führt zu keiner Seite von Tamalou: Vielleicht hat sie sich geändert, oder ein Buchstabe hat sich eingeschlichen.',
  notFoundPlay: 'Spielen',
  notFoundHome: 'Startseite',
};

export default de;
