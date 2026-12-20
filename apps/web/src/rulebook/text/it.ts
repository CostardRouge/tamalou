import type { RulebookText } from './fr.ts';

/** The rules page in Italian (fr.ts is the source; docs/i18n/it.md). */
const it: RulebookText = {
  title: 'Regole del Tamalou: il gioco di carte francese spiegato in modo semplice',
  description:
    'Le regole del Tamalou, il gioco di carte francese, spiegate in modo chiaro: quattro carte coperte, il mazzo e gli scarti, i poteri dal 7 alla Regina, lo scarto rapido e la chiamata «Tamalou!». Poi gioca gratis, senza account.',

  eyebrow: 'Regole del gioco',
  h1: 'Le regole del Tamalou',
  lead: 'Il Tamalou è un gioco di carte francese da 2 a 10 giocatori, con un mazzo da 52 carte. Ognuno tiene quattro carte coperte, ne guarda due all’inizio, e cerca di finire la manche con il totale più basso. Ecco le regole classiche, come si giocano a casa, e poi che cosa ogni tavolo può cambiare.',
  playNow: 'Gioca ora',
  learn: 'Impara giocando una manche',
  playNote: 'Gratis, senza account, nel browser.',

  tocAria: 'Indice',
  briefTitle: 'In breve',
  brief: [
    'Quattro carte coperte, due guardate all’inizio.',
    'Al tuo turno, pesca una carta, poi tienila o scartala.',
    'Scartate subito, alcune carte hanno un potere: guardare, scambiare.',
    'Una carta dello stesso rango di quella in cima agli scarti si scarta in qualsiasi momento.',
    'Chiama «Tamalou!» quando credi di avere il totale più basso.',
  ],

  goalTitle: 'Lo scopo del gioco',
  goal: 'Finire la manche con meno punti possibile. Le proprie carte non si vedono quasi mai: bisogna ricordare quelle viste, indovinare le altre, e scegliere il momento giusto per chiamare «Tamalou!».',

  setupTitle: 'La preparazione',
  setup1:
    'Ogni giocatore riceve quattro carte coperte, disposte davanti a sé in un quadrato di due per due, senza guardarle. Le carte rimanenti formano il mazzo. La sua prima carta viene girata scoperta per cominciare gli scarti.',
  setup2:
    'All’inizio della manche, ognuno guarda una sola volta le sue due carte in basso, le più vicine a sé, poi le rimette coperte. Bisogna ricordarsele: si rivedranno solo con un potere.',
  setupFig: 'La tua mano all’inizio: hai visto le due carte in basso, non quelle in alto.',
  back: 'Una carta coperta',

  valuesTitle: 'Quanto valgono le carte',
  values1:
    'L’Asso vale 1 punto, le carte dal 2 al 10 tanti punti quanto il loro numero, il Fante, la Regina e il Re 10 punti. Il <b>Re rosso</b>, di cuori o di quadri, vale <b>0</b>: è la carta migliore del gioco.',
  values2: 'I jolly non fanno parte del mazzo. Un tavolo che li aggiunge dà loro −1 punto.',
  valuesFig: 'I punti di alcune carte.',

  turnTitle: 'Un turno di gioco',
  turn1:
    '<b>1. Pescare.</b> Prendi la carta in cima al mazzo, che guardi solo tu, o quella in cima agli scarti, visibile a tutti.',
  turn2:
    '<b>2. Tenere o scartare.</b> Tieni la carta scambiandola con una delle tue: quella sostituita va scoperta sugli scarti. Oppure scarta direttamente la carta che hai pescato.',
  turn3: 'Una carta presa dagli scarti va tenuta: non la si può riscartare subito.',
  turnFig: 'Peschi un 2: lo tieni al posto di una Regina, che va sugli scarti.',

  powersTitle: 'I poteri',
  powers1:
    'Una carta presa dal mazzo e scartata subito dà un potere. Una carta che finisce sugli scarti dopo uno scambio non ne dà. Si può sempre rinunciare a usarlo.',
  powers: [
    { cards: ['7-H', '8-S'], t: '7 e 8', p: 'Guarda una delle tue carte.' },
    { cards: ['9-D', '10-C'], t: '9 e 10', p: 'Guarda una carta di un avversario.' },
    {
      cards: ['J-S'],
      t: 'Fante',
      p: 'Scambia una delle tue carte con una carta di un avversario, senza guardare né l’una né l’altra.',
    },
    {
      cards: ['Q-H'],
      t: 'Regina',
      p: 'Guarda una carta qualsiasi, tua o di un avversario, poi decidi se scambiarla o no.',
    },
    { cards: ['K-S'], t: 'Re, dall’Asso al 6', p: 'Nessun potere.' },
  ],

  quickTitle: 'Lo scarto rapido',
  quick1:
    'Appena una carta cade scoperta sugli scarti, qualsiasi giocatore, anche fuori dal suo turno, può scartarci sopra una delle sue carte dello <b>stesso rango</b>. Ha una carta in meno, quindi meno punti. Vince il primo che lo fa; gli altri tengono la loro carta, senza penalità.',
  quick2:
    'Se la carta scartata non è dello stesso rango, torna al suo posto e il giocatore prende una carta di penalità, coperta, senza guardarla. Non può riprovare finché un’altra carta non arriva sugli scarti.',
  quick3:
    'Si può anche scartare la carta di un avversario quando si sa che corrisponde. Gli si dà allora una delle proprie carte, a scelta.',
  quick4:
    'Lo scarto rapido resta aperto finché il giocatore successivo non pesca. Non vale sulla carta girata all’inizio della manche.',
  quickFig: 'Un 8 cade sugli scarti: se sai dov’è il tuo 8, scartalo subito.',

  callTitle: 'Chiamare «Tamalou!»',
  call1:
    'All’inizio del tuo turno, invece di giocare, puoi chiamare «Tamalou!» se credi di avere il totale più basso del tavolo. Ognuno degli altri gioca allora un ultimo giro.',
  call2:
    'Durante quest’ultimo giro le tue carte sono protette: i poteri degli altri non possono né guardarle né scambiarle. Puoi ancora fare scarti rapidi.',
  call3:
    'Si può chiamare fin dal primo turno. Un giocatore che non ha più carte conta 0 punti e chiama «Tamalou!» automaticamente.',
  callFig: 'Un Re rosso e un Asso: 1 punto. Abbastanza per chiamare «Tamalou!».',

  scoreTitle: 'Il conteggio e la fine della partita',
  score1: 'Dopo l’ultimo giro, tutte le carte vengono scoperte e ognuno conta i suoi punti.',
  score2:
    'Se chi ha chiamato ha il totale più basso, o è a pari merito con il più basso, il suo Tamalou è riuscito. Altrimenti prende <b>10 punti di penalità</b> oltre alle sue carte.',
  score3:
    'I punti si sommano da una manche all’altra. Un giocatore che arriva a <b>100 punti</b> è eliminato, e l’ultimo ancora in gioco vince la partita.',
  score4: 'Se il mazzo è vuoto, si mescolano gli scarti, tranne la carta in cima, per formare un nuovo mazzo.',

  variantsTitle: 'Le varianti',
  variants1:
    'Ogni tavolo ha le sue abitudini. Nel gioco, l’host imposta tutto prima di cominciare, e ognuno può rileggere le regole durante la partita:',
  variants: [
    'i punti di ogni carta, e i jolly;',
    'il potere di ogni carta, e se funziona anche dagli scarti;',
    'il numero di carte in mano, e quali si guardano all’inizio;',
    'lo scarto rapido, la sua penalità, e la carta di un avversario;',
    'la penalità di un Tamalou fallito (+10 o punteggio raddoppiato), il pari merito, un bonus al vincitore;',
    'la fine della partita: una soglia di punti o un numero di manche;',
    'due mazzi oltre i quattro giocatori, un tempo limite per turno.',
  ],
  variants2:
    'Tre preset sono pronti: <b>Classico</b>, le regole di questa pagina; <b>Rapido</b>, eliminazione a 50 punti e la partita finisce al primo eliminato; <b>Principiante</b>, dove le carte già viste restano visibili, per imparare senza affaticare la memoria.',

  faqTitle: 'Domande frequenti',
  faq: [
    {
      q: 'In quanti si gioca a Tamalou?',
      a: 'Da 2 a 10. Oltre i quattro, si può giocare con due mazzi.',
    },
    {
      q: 'Si può chiamare «Tamalou!» fin dal primo turno?',
      a: 'Sì, con le regole classiche. L’host può richiedere qualche turno prima della prima chiamata.',
    },
    {
      q: 'Che cosa succede in caso di pari merito?',
      a: 'Se chi ha chiamato è a pari merito con il totale più basso, il suo Tamalou è riuscito. A fine partita, i giocatori a pari merito si dividono la vittoria.',
    },
    {
      q: 'Quanto vale il Re rosso?',
      a: '0 punti. I Re di cuori e di quadri sono le carte migliori del gioco; i Re neri valgono 10.',
    },
    {
      q: 'E se sbaglio uno scarto rapido?',
      a: 'La tua carta torna al suo posto e prendi una carta di penalità, coperta, senza guardarla.',
    },
    {
      q: 'Si può giocare da soli, o senza internet?',
      a: 'Sì. Si gioca da soli contro i bot o in più persone su un solo telefono, anche offline, una volta aperto il gioco la prima volta. Online, si entra in una stanza con un codice o un link, senza account.',
    },
  ],

  bandTitle: 'Pronto per una partita?',
  bandText:
    'Da solo contro i bot, in più persone su un solo dispositivo, in Wi-Fi o online. Le regole di questa pagina sono quelle del gioco, e ognuna si può impostare.',
  bandPlay: 'Gioca ora',
};

export default it;
