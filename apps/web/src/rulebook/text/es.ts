import type { RulebookText } from './fr.ts';

/** The rules page in Spanish (fr.ts is the source; docs/i18n/es.md). */
const es: RulebookText = {
  title: 'Reglas del Tamalou: el juego de cartas francés explicado de forma sencilla',
  description:
    'Las reglas del Tamalou, juego de cartas francés, explicadas con claridad: cuatro cartas boca abajo, el mazo y el descarte, los poderes del 7 a la Reina, el descarte rápido y el canto «¡Tamalou!». Luego juega gratis, sin cuenta.',

  eyebrow: 'Reglas del juego',
  h1: 'Las reglas del Tamalou',
  lead: 'El Tamalou es un juego de cartas francés para 2 a 10 jugadores, con una baraja de 52 cartas. Cada uno tiene cuatro cartas boca abajo, mira dos al empezar e intenta terminar la ronda con el total más bajo. Estas son las reglas clásicas, tal como se juega en casa, y después lo que cada mesa puede cambiar.',
  playNow: 'Jugar ahora',
  learn: 'Aprender jugando una ronda',
  playNote: 'Gratis, sin cuenta, en el navegador.',

  tocAria: 'Índice',
  briefTitle: 'En resumen',
  brief: [
    'Cuatro cartas boca abajo, dos de ellas vistas al empezar.',
    'En tu turno, roba una carta y luego quédatela o tírala.',
    'Tiradas enseguida, algunas cartas tienen un poder: mirar, cambiar.',
    'Una carta igual a la del descarte (mismo número o misma figura) se tira en cualquier momento.',
    'Canta «¡Tamalou!» cuando creas que tienes el total más bajo.',
  ],

  goalTitle: 'El objetivo del juego',
  goal: 'Terminar la ronda con el menor número de puntos posible. Casi nunca se ven las propias cartas: hay que recordar las que se han visto, adivinar las demás y elegir el momento justo para cantar «¡Tamalou!».',

  setupTitle: 'La preparación',
  setup1:
    'Cada jugador recibe cuatro cartas boca abajo, colocadas delante de él en un cuadrado de dos por dos, sin mirarlas. El resto de la baraja forma el mazo. Se destapa su primera carta para empezar el descarte.',
  setup2:
    'Al empezar la ronda, cada uno mira una sola vez sus dos cartas de abajo, las más cercanas a él, y las vuelve a dejar boca abajo. Hay que recordarlas: solo se volverán a ver con un poder.',
  setupFig: 'Tu mano al empezar: has visto las dos cartas de abajo, no las de arriba.',
  back: 'Una carta boca abajo',

  valuesTitle: 'Lo que valen las cartas',
  values1:
    'El As vale 1 punto, las cartas del 2 al 10 su número, y la Jota, la Reina y el Rey 10 puntos. El <b>Rey rojo</b>, de corazones o de diamantes, vale <b>0</b>: es la mejor carta del juego.',
  values2: 'Los comodines no están en la baraja. Si una mesa los añade, valen −1 punto.',
  valuesFig: 'Los puntos de algunas cartas.',

  turnTitle: 'Un turno',
  turn1:
    '<b>1. Robar.</b> Toma la carta de arriba del mazo, que solo miras tú, o la de arriba del descarte, que todos ven.',
  turn2:
    '<b>2. Quedarte con ella o tirarla.</b> Quédate con la carta cambiándola por una de las tuyas: la carta reemplazada va boca arriba al descarte. O tira directamente al descarte la carta robada.',
  turn3: 'Una carta tomada del descarte hay que quedársela: no se puede volver a tirar enseguida.',
  turnFig: 'Robas un 2: te lo quedas en lugar de una Reina, que va al descarte.',

  powersTitle: 'Los poderes',
  powers1:
    'Una carta robada del mazo y tirada enseguida al descarte da un poder. Una carta que va al descarte tras un cambio no da ninguno. Siempre se puede renunciar a usarlo.',
  powers: [
    { cards: ['7-H', '8-S'], t: '7 y 8', p: 'Mira una de tus cartas.' },
    { cards: ['9-D', '10-C'], t: '9 y 10', p: 'Mira una carta de un rival.' },
    {
      cards: ['J-S'],
      t: 'Jota',
      p: 'Cambia una de tus cartas por una carta de un rival, sin mirar ninguna de las dos.',
    },
    {
      cards: ['Q-H'],
      t: 'Reina',
      p: 'Mira cualquier carta, tuya o de un rival, y luego decide si la cambias o no.',
    },
    { cards: ['K-S'], t: 'Rey, del As al 6', p: 'Sin poder.' },
  ],

  quickTitle: 'El descarte rápido',
  quick1:
    'En cuanto una carta cae boca arriba en el descarte, cualquier jugador, aunque no sea su turno, puede tirar encima una de sus cartas que sea <b>igual</b>: mismo número o misma figura. Tiene una carta menos, así que menos puntos. Gana el primero que lo hace; los demás se quedan con su carta, sin penalización.',
  quick2:
    'Si la carta tirada no es igual, vuelve a su lugar y el jugador se lleva una carta de penalización, boca abajo, sin mirarla. No puede volver a intentarlo hasta que llegue otra carta al descarte.',
  quick3:
    'También puedes tirar la carta de un rival si sabes que es igual. A cambio, le das una de tus propias cartas, la que elijas.',
  quick4:
    'El descarte rápido sigue abierto hasta que el siguiente jugador robe. No vale sobre la carta que se destapa al empezar la ronda.',
  quickFig: 'Un 8 cae en el descarte: si sabes dónde está tu 8, tíralo enseguida.',

  callTitle: 'Cantar «¡Tamalou!»',
  call1:
    'Al empezar tu turno, en lugar de jugar, puedes cantar «¡Tamalou!» si crees que tienes el total más bajo de la mesa. Los demás juegan entonces una última vuelta.',
  call2:
    'Durante esa última vuelta, tus cartas están protegidas: los poderes de los demás no pueden mirarlas ni cambiarlas. Todavía puedes hacer descartes rápidos.',
  call3:
    'Se puede cantar desde el primer turno. Un jugador que ya no tiene ninguna carta cuenta 0 puntos y canta «¡Tamalou!» automáticamente.',
  callFig: 'Un Rey rojo y un As: 1 punto. Suficiente para cantar «¡Tamalou!».',

  scoreTitle: 'El recuento y el final de la partida',
  score1: 'Tras la última vuelta, se destapan todas las cartas y cada uno suma sus puntos.',
  score2:
    'Si quien cantó tiene el total más bajo, o empata con el más bajo, su Tamalou cuenta como acertado. Si no, se lleva <b>10 puntos de penalización</b> además de sus cartas.',
  score3:
    'Los puntos se acumulan de una ronda a otra. Un jugador que llega a <b>100 puntos</b> queda eliminado, y el último que sigue en juego gana la partida.',
  score4: 'Si el mazo se acaba, se baraja el descarte, salvo su carta de arriba, para formar un nuevo mazo.',

  variantsTitle: 'Las variantes',
  variants1:
    'Cada mesa tiene sus costumbres. En el juego, el anfitrión lo ajusta todo antes de empezar, y cualquiera puede volver a leer las reglas durante la partida:',
  variants: [
    'el valor de cada carta, y los comodines;',
    'el poder de cada carta, y si también funciona desde el descarte;',
    'el número de cartas en la mano, y cuáles se miran al empezar;',
    'el descarte rápido, su penalización, y la carta de un rival;',
    'la penalización de un Tamalou fallido (+10 o puntuación doblada), el empate, una bonificación al ganador;',
    'el final de la partida: un límite de puntos o un número de rondas;',
    'dos barajas con más de cuatro jugadores, un tiempo límite por turno.',
  ],
  variants2:
    'Hay tres preajustes listos: <b>Clásico</b>, las reglas de esta página; <b>Rápido</b>, eliminado a los 50 y la partida termina con el primer eliminado; <b>Principiante</b>, en el que las cartas ya vistas siguen a la vista, para aprender sin forzar la memoria.',

  faqTitle: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cuántos jugadores pueden jugar al Tamalou?',
      a: 'De 2 a 10. Con más de cuatro, se puede jugar con dos barajas.',
    },
    {
      q: '¿Se puede cantar «¡Tamalou!» desde el primer turno?',
      a: 'Sí, en las reglas clásicas. El anfitrión puede exigir unos cuantos turnos antes de que se pueda cantar.',
    },
    {
      q: '¿Qué pasa en caso de empate?',
      a: 'Si quien cantó empata con el total más bajo, su Tamalou cuenta como acertado. Al final de la partida, los jugadores empatados comparten la victoria.',
    },
    {
      q: '¿Cuánto vale el Rey rojo?',
      a: '0 puntos. Los Reyes de corazones y de diamantes son las mejores cartas del juego; los Reyes negros valen 10.',
    },
    {
      q: '¿Y si me equivoco en un descarte rápido?',
      a: 'Tu carta vuelve a su lugar y te llevas una carta de penalización, boca abajo, sin mirarla.',
    },
    {
      q: '¿Se puede jugar solo, o sin internet?',
      a: 'Sí. Se juega solo contra bots o entre varios en un solo teléfono, incluso sin conexión después de abrirlo una primera vez. En línea, se entra en una sala con un código o un enlace, sin cuenta.',
    },
  ],

  bandTitle: '¿Jugamos una partida?',
  bandText:
    'Solo contra bots, entre varios en un solo dispositivo, por wifi o en línea. Las reglas de esta página son las del juego, y cada una se puede ajustar.',
  bandPlay: 'Jugar ahora',
};

export default es;
