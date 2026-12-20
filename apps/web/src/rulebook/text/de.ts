import type { RulebookText } from './fr.ts';

/** The rules page in German (fr.ts is the source; docs/i18n/de.md). */
const de: RulebookText = {
  title: 'Tamalou-Regeln – französisches Kartenspiel einfach erklärt',
  description:
    'Die Regeln von Tamalou, dem französischen Kartenspiel, einfach erklärt: vier verdeckte Karten, Stapel und Ablagestapel, die Fähigkeiten von 7 bis Dame, schnelles Ablegen und „Tamalou!“ rufen. Dann spiel kostenlos, ohne Konto.',

  eyebrow: 'Spielregeln',
  h1: 'Die Regeln von Tamalou',
  lead: 'Tamalou ist ein französisches Kartenspiel für 2 bis 10 Spieler, gespielt mit 52 Karten. Jeder hat vier verdeckte Karten vor sich, sieht sich zu Beginn zwei davon an und versucht, die Runde mit der niedrigsten Summe zu beenden. Hier sind die klassischen Regeln, wie man sie zu Hause spielt, und danach, was jeder Tisch ändern kann.',
  playNow: 'Jetzt spielen',
  learn: 'Mit einer Proberunde lernen',
  playNote: 'Kostenlos, ohne Konto, im Browser.',

  tocAria: 'Inhalt',
  briefTitle: 'Kurz gesagt',
  brief: [
    'Vier verdeckte Karten, zwei davon zu Beginn angesehen.',
    'In deinem Zug: Zieh eine Karte, dann behalte sie oder leg sie ab.',
    'Manche Karten haben eine Fähigkeit, wenn du sie sofort ablegst: ansehen, tauschen.',
    'Eine Karte mit gleichem Rang wie die oberste Karte des Ablagestapels darf jederzeit abgelegt werden.',
    'Ruf „Tamalou!“, wenn du glaubst, die niedrigste Summe zu haben.',
  ],

  goalTitle: 'Das Ziel des Spiels',
  goal: 'Die Runde mit so wenig Punkten wie möglich beenden. Die eigenen Karten sieht man fast nie: Man muss sich die gesehenen merken, die anderen erraten und den richtigen Moment wählen, um „Tamalou!“ zu rufen.',

  setupTitle: 'Die Vorbereitung',
  setup1:
    'Jeder Spieler erhält vier verdeckte Karten und legt sie, ohne sie anzusehen, als Quadrat aus zwei mal zwei Karten vor sich hin. Die übrigen Karten bilden den Stapel. Seine oberste Karte wird aufgedeckt und eröffnet den Ablagestapel.',
  setup2:
    'Zu Beginn der Runde sieht sich jeder ein einziges Mal seine beiden unteren Karten an, die ihm am nächsten liegen, und legt sie dann wieder verdeckt hin. Man muss sie sich merken: Wieder ansehen kann man sie nur mit einer Fähigkeit.',
  setupFig: 'Deine Hand zu Beginn: Du hast die beiden unteren Karten gesehen, nicht die oberen.',
  back: 'Eine verdeckte Karte',

  valuesTitle: 'Was die Karten wert sind',
  values1:
    'Das Ass zählt 1 Punkt, die Karten von 2 bis 10 ihren Wert, Bube, Dame und König 10 Punkte. Der <b>rote König</b>, Herz oder Karo, zählt <b>0</b>: Er ist die beste Karte des Spiels.',
  values2: 'Die Joker gehören nicht zum Kartenspiel. Ein Tisch, der sie hinzunimmt, gibt ihnen −1 Punkt.',
  valuesFig: 'Die Punkte einiger Karten.',

  turnTitle: 'Ein Zug',
  turn1:
    '<b>1. Ziehen.</b> Nimm die oberste Karte vom Stapel, die nur du ansiehst, oder die oberste Karte vom Ablagestapel, die alle sehen.',
  turn2:
    '<b>2. Behalten oder ablegen.</b> Behalte die Karte, indem du sie gegen eine deiner Karten tauschst: Die ersetzte Karte kommt offen auf den Ablagestapel. Oder leg die gezogene Karte direkt auf den Ablagestapel.',
  turn3: 'Eine Karte vom Ablagestapel muss man behalten: Man legt sie nicht sofort wieder ab.',
  turnFig: 'Du ziehst eine 2: Du behältst sie anstelle einer Dame, die auf den Ablagestapel kommt.',

  powersTitle: 'Die Fähigkeiten',
  powers1:
    'Eine Karte, die vom Stapel gezogen und sofort abgelegt wird, gibt eine Fähigkeit. Eine Karte, die nach einem Tausch auf den Ablagestapel kommt, gibt keine. Man darf immer darauf verzichten, sie zu nutzen.',
  powers: [
    { cards: ['7-H', '8-S'], t: '7 und 8', p: 'Sieh dir eine deiner Karten an.' },
    { cards: ['9-D', '10-C'], t: '9 und 10', p: 'Sieh dir eine Karte eines Gegners an.' },
    {
      cards: ['J-S'],
      t: 'Bube',
      p: 'Tausch eine deiner Karten mit einer Karte eines Gegners, ohne eine der beiden anzusehen.',
    },
    {
      cards: ['Q-H'],
      t: 'Dame',
      p: 'Sieh dir eine beliebige Karte an, deine oder die eines Gegners, und entscheide dann, ob du sie tauschst.',
    },
    { cards: ['K-S'], t: 'König, Ass bis 6', p: 'Keine Fähigkeit.' },
  ],

  quickTitle: 'Schnelles Ablegen',
  quick1:
    'Sobald eine Karte offen auf dem Ablagestapel landet, darf jeder Spieler, auch außerhalb seines Zugs, eine seiner Karten mit <b>gleichem Rang</b> darauflegen. Er hat dann eine Karte weniger, also weniger Punkte. Wer zuerst ablegt, gewinnt; die anderen behalten ihre Karte, ohne Strafe.',
  quick2:
    'Hat die abgelegte Karte nicht den gleichen Rang, kommt sie an ihren Platz zurück, und der Spieler bekommt eine Strafkarte, verdeckt, ohne sie anzusehen. Er darf es erst wieder versuchen, wenn eine andere Karte auf dem Ablagestapel landet.',
  quick3:
    'Man darf auch die Karte eines Gegners ablegen, wenn man weiß, dass sie passt. Dafür gibt man ihm eine eigene Karte nach Wahl.',
  quick4:
    'Schnelles Ablegen ist möglich, bis der nächste Spieler zieht. Es gilt nicht für die Karte, die zu Beginn der Runde aufgedeckt wird.',
  quickFig: 'Eine 8 landet auf dem Ablagestapel: Wenn du weißt, wo deine 8 liegt, leg sie sofort ab.',

  callTitle: '„Tamalou!“ rufen',
  call1:
    'Zu Beginn deines Zugs kannst du, statt zu spielen, „Tamalou!“ rufen, wenn du glaubst, die niedrigste Summe am Tisch zu haben. Alle anderen haben dann noch einen letzten Zug.',
  call2:
    'Während dieses letzten Zugs sind deine Karten geschützt: Die Fähigkeiten der anderen können sie weder ansehen noch tauschen. Schnelles Ablegen bleibt dir weiter erlaubt.',
  call3:
    'Rufen darf man schon im ersten Zug. Ein Spieler, der keine Karte mehr hat, zählt 0 Punkte und ruft automatisch „Tamalou!“.',
  callFig: 'Ein roter König und ein Ass: 1 Punkt. Genug, um „Tamalou!“ zu rufen.',

  scoreTitle: 'Die Wertung und das Ende des Spiels',
  score1: 'Nach dem letzten Zug werden alle Karten aufgedeckt, und jeder zählt seine Punkte.',
  score2:
    'Hat der Rufende die niedrigste Summe oder liegt er mit der niedrigsten gleichauf, ist sein Tamalou geschafft. Sonst bekommt er zusätzlich zu seinen Karten <b>10 Strafpunkte</b>.',
  score3:
    'Die Punkte werden von Runde zu Runde addiert. Wer <b>100 Punkte</b> erreicht, scheidet aus, und der Letzte, der noch im Spiel ist, gewinnt das Spiel.',
  score4:
    'Ist der Stapel leer, wird der Ablagestapel außer seiner obersten Karte gemischt und bildet einen neuen Stapel.',

  variantsTitle: 'Die Varianten',
  variants1:
    'Jeder Tisch hat seine Gewohnheiten. Im Spiel stellt der Spielleiter vor dem Start alles ein, und jeder kann die Regeln während des Spiels nachlesen:',
  variants: [
    'den Wert jeder Karte und die Joker;',
    'die Fähigkeit jeder Karte und ob sie auch vom Ablagestapel aus gilt;',
    'die Anzahl der Karten auf der Hand und welche man zu Beginn ansieht;',
    'das schnelle Ablegen, seine Strafe und die Karte eines Gegners;',
    'die Strafe für ein verpatztes Tamalou (+10 oder doppelte Punkte), den Gleichstand, einen Bonus für den Sieger;',
    'das Ende des Spiels: eine Punktegrenze oder eine Anzahl Runden;',
    'zwei Kartenspiele ab fünf Spielern, eine begrenzte Zeit pro Zug.',
  ],
  variants2:
    'Drei Vorlagen sind bereit: <b>Klassisch</b>, die Regeln dieser Seite; <b>Schnell</b>, raus bei 50, und das Spiel endet beim ersten Ausscheiden; <b>Anfänger</b>, bei dem gesehene Karten sichtbar bleiben, um zu lernen, ohne das Gedächtnis anzustrengen.',

  faqTitle: 'Häufige Fragen',
  faq: [
    {
      q: 'Mit wie vielen Spielern spielt man Tamalou?',
      a: 'Mit 2 bis 10. Ab fünf Spielern kann man mit zwei Kartenspielen spielen.',
    },
    {
      q: 'Darf man schon im ersten Zug „Tamalou!“ rufen?',
      a: 'Ja, nach den klassischen Regeln. Der Spielleiter kann einige Züge vor dem ersten Ruf verlangen.',
    },
    {
      q: 'Was passiert bei Gleichstand?',
      a: 'Liegt der Rufende mit der niedrigsten Summe gleichauf, ist sein Tamalou geschafft. Am Ende des Spiels teilen sich die gleichauf liegenden Spieler den Sieg.',
    },
    {
      q: 'Wie viel ist der rote König wert?',
      a: '0 Punkte. Herz-König und Karo-König sind die besten Karten des Spiels; die schwarzen Könige zählen 10.',
    },
    {
      q: 'Und wenn ich mich beim schnellen Ablegen irre?',
      a: 'Deine Karte kommt an ihren Platz zurück, und du bekommst eine Strafkarte, verdeckt, ohne sie anzusehen.',
    },
    {
      q: 'Kann man allein oder ohne Internet spielen?',
      a: 'Ja. Man spielt allein gegen Bots oder zu mehreren an einem einzigen Handy, nach dem ersten Öffnen sogar offline. Online tritt man einem Raum per Code oder Link bei, ohne Konto.',
    },
  ],

  bandTitle: 'Bereit für ein Spiel?',
  bandText:
    'Allein gegen Bots, zu mehreren an einem Gerät, im WLAN oder online. Die Regeln dieser Seite sind die des Spiels, und jede lässt sich einstellen.',
  bandPlay: 'Jetzt spielen',
};

export default de;
