import type { LandingText } from './fr.ts';

/** The home page in Spanish (fr.ts is the source; docs/i18n/es.md). */
const es: LandingText = {
  title: 'Tamalou — el juego de cartas de memoria y farol, para jugar en línea',
  description:
    'Juega tu primera ronda de Tamalou en un minuto, aquí mismo: cuatro cartas boca abajo, memoria y farol, gana el total más bajo. Solo contra bots, varios en un solo dispositivo, por wifi o en línea. Gratis, sin cuenta.',
  navAria: 'Secciones',
  navRound: 'La ronda',
  navValues: 'Los valores',
  navModes: 'Modos',
  navPlay: 'Jugar',
  navRules: 'Reglas',
  langMenu: 'Idioma: {lang}',

  eyebrow: 'Aprende jugando · un minuto',
  heroTitle: 'Tu primera ronda de Tamalou, <em>aquí mismo.</em>',
  heroLead:
    'Sin reglas que leer: Malo, un bot no muy listo, te espera. Sigue la guía y canta «¡Tamalou!» cuando creas que tienes el total más bajo.',

  roundAria: 'Una ronda de prueba contra un bot',
  bot: 'Malo',
  you: 'Tú',
  piles: ['Mazo', 'Descarte'],
  splash: '¡Tamalou!',
  where: ['del extremo izquierdo', 'central izquierda', 'central derecha', 'del extremo derecho'],
  yourSlot: 'Tu carta {where}',
  botSlot: 'La carta de Malo {where}',
  points: '{who}: {n}',

  tagTurn: 'Tu turno · {n}',
  tagBot: 'Turno de Malo',
  tagLast: 'Última vuelta',
  tagEnd: 'Fin de la ronda',
  peekTitle: 'Recuerda tus dos cartas de la derecha',
  peekText: 'Tócalas para mirarlas. Se van a dar la vuelta: la memoria lo es todo en este juego.',
  waitTitle: 'Recuérdalas bien…',
  waitText: 'Lo que ves no seguirá a la vista mucho tiempo.',
  calledTitle: '¡Tamalou!',
  calledText: 'Malo juega una última vuelta y luego se destapa todo.',
  turnTitle: 'Te toca jugar',
  turnFirst: 'Roba una carta desconocida del mazo o toma la carta visible del descarte: {card}, que vale {value}.',
  turnNext: 'Roba, toma el descarte ({card}) o canta «¡Tamalou!» si crees que tienes el total más bajo.',
  lowTitle: 'El mazo está casi vacío',
  lowText: 'En esta ronda de prueba, es el momento: canta «¡Tamalou!».',
  takeTitle: 'Tomas {card}',
  takeText: 'Una carta tomada del descarte hay que quedársela: toca la carta a la que sustituye.',
  drawTitle: 'Robas {card}',
  drawPeekOwn: 'Descártala ahora mismo: su poder te deja mirar una de tus cartas. O quédatela tocando una carta.',
  drawPeekOther: 'Descártala para mirar una carta de Malo, o quédatela tocando una de tus cartas.',
  drawLow: 'Es una carta baja: quédatela. Toca una de tus cartas de la izquierda, las que no conoces.',
  drawOther: 'Quédatela tocando la carta a la que sustituye, o descártala.',
  powerOwnTitle: 'Poder: mira una de tus cartas',
  powerOwnText: 'Toca la que todavía no conoces.',
  powerOtherTitle: 'Poder: mira una carta de Malo',
  powerOtherText: 'Toca una de sus cartas. Saber lo que esconde ayuda a elegir el momento de cantar Tamalou.',
  quickTitle: '¡Descarte rápido!',
  quickText: 'Malo acaba de tirar {card}. Tú tienes una igual y sabes dónde: tócala, rápido.',
  botTitle: 'Malo juega…',
  botText: 'Roba y luego se la queda o la tira.',
  winTitle: '¡Ganaste, {me} contra {bot}!',
  winText: 'Tienes el total más bajo: la ronda es tuya. Una partida de verdad encadena rondas hasta los 100 puntos.',
  loseTitle: 'Fallaste: {me} contra {bot}',
  loseText: 'Cantar Tamalou sin tener el total más bajo cuesta +10. ¿La revancha?',
  winLine: '¿Listo para una mesa de verdad?',
  loseLine: 'La revancha te espera.',

  noteSwapOut: 'Tu carta va al descarte: era {card}.',
  noteQuickHit: '¡Una carta menos! Y Malo ni lo ha visto venir.',
  noteQuickMiss:
    'No era la buena. En una partida de verdad, te llevarías una carta de penalización; esta vez te la perdonamos.',
  noteBotSwap: 'Malo cambia una carta y descarta {card}.',
  noteBotDiscard: 'Malo descarta {card}.',

  actDraw: 'Robar',
  actTake: 'Tomar el descarte',
  actCall: '¡Tamalou!',
  actDiscard: 'Descartar',
  actPass: 'Dejar pasar',
  actReplay: 'Repetir esta ronda',
  play: 'Jugar una partida de verdad',

  movesTitle: 'Los gestos del Tamalou:',
  moves: ['Mirar', 'Robar', 'Cambiar', 'Descartar', 'Un poder', 'Descarte rápido', '¡Tamalou!'],

  // How a card is named in a sentence.
  cardAce: 'un as',
  cardNumber: 'un {n}',
  cardJack: 'una Jota',
  cardQueen: 'una Reina',
  cardKing: 'un Rey {color}',
  red: 'rojo',
  black: 'negro',

  quizKicker: 'Pequeña prueba',
  quizTitle: '¿Cuánto vale esta mano?',
  quizSub: 'Las figuras valen 10, el as 1 y el resto su valor. ¿Y el Rey rojo? Cero. El total más bajo gana la ronda.',
  quizAria: 'Tu respuesta',
  quizAsk: 'Haz la cuenta y elige.',
  quizRightKing: '¡Exacto! Y no te has olvidado de que el Rey rojo vale cero.',
  quizRight: '¡Exacto! Ya estás listo para la mesa.',
  quizWrongKing: 'Fallaste: {n}. El Rey rojo vale cero, no 10.',
  quizWrong: 'Fallaste: {n}. Las figuras valen 10 y el as vale 1.',
  quizNext: 'Siguiente mano',
  quizScore: '{good} de {tries}',

  // The day's challenge (ADR-0031): the band leads to the game's tile (`#jour`).
  dailyKicker: 'El reto del día',
  dailyTitle: 'Un reparto, el mismo para todos',
  dailyText:
    'Cada día a medianoche, una ronda contra tres bots, la misma para todos. Comparte tu puntuación y tus jugadas, nunca tus cartas, reta a un amigo con el mismo reparto y mantén tu racha.',
  dailyPlay: 'Aceptar el reto',

  modesTitle: 'Después, juega de verdad',
  modesSub: 'Rondas encadenadas hasta los 100 puntos, contra bots o contra personas, o ambos en la misma mesa.',
  modes: [
    {
      icon: 'bot',
      t: 'Solo contra bots',
      p: 'Tres niveles, del bot que lo olvida todo al que cuenta las cartas.',
    },
    {
      icon: 'phone',
      t: 'En un solo dispositivo',
      p: 'El dispositivo pasa de mano en mano. Una pantalla oculta tu juego entre un jugador y otro.',
    },
    {
      icon: 'home',
      t: 'En la red de casa',
      p: 'Cada uno en su dispositivo, sin internet: un pequeño servidor y un código QR.',
    },
    { icon: 'globe', t: 'En línea', p: 'Una sala efímera, un código o un enlace para compartir. Sin cuenta.' },
  ],

  bandTitle: 'Tus reglas, tu mesa',
  bandText:
    '¿En tu casa la Jota no hace lo mismo? Cada regla se ajusta antes de la partida y se comparte con un enlace. Gratis, sin cuenta, funciona sin conexión.',
  bandPlay: 'Jugar ahora',

  footBy: 'Tamalou, un juego de <a href="{url}">{name}</a>',
  footAria: 'Pie de página',
  footSource: 'Código fuente',
  footLegal: 'Aviso legal',
  footRules: 'Reglas del Tamalou',
  rulesLine: '¿Prefieres leerlas de todos modos? <a href="{rules}">Las reglas del Tamalou</a>, claras e ilustradas.',

  notFoundTitle: 'Página no encontrada — Tamalou',
  notFoundEyebrow: 'Error 404',
  notFoundHeading: 'Esta carta no está en la baraja.',
  notFoundText:
    'Esta dirección no lleva a ninguna página de Tamalou: puede que haya cambiado, o que se haya colado una letra.',
  notFoundPlay: 'Jugar',
  notFoundHome: 'Inicio',
  navLessons: 'Las lecciones',
  roundLessons: 'Aprender los poderes',
  lessonsKicker: '¿Y los poderes?',
  lessonsTitle: 'Ocho lecciones cortas, en la mesa de verdad',
  lessonsSub:
    'Mirar una carta, cambiar a ciegas, el descarte rápido, el momento de cantar: cada lección enseña un gesto, contra Malo. Los errores se perdonan.',
  lessonsGo: 'Empezar la primera lección',
};

export default es;
