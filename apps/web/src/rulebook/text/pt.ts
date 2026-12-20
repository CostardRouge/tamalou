import type { RulebookText } from './fr.ts';

/** The rules page in Brazilian Portuguese (fr.ts is the source; docs/i18n/pt.md). */
const pt: RulebookText = {
  title: 'Regras do Tamalou: o jogo de cartas francês explicado de forma simples',
  description:
    'Como jogar Tamalou, o jogo de cartas francês: quatro cartas viradas para baixo, o monte e o descarte, os poderes do 7 à Dama, o descarte rápido e o pedido de “Tamalou!”. Depois, jogue grátis, sem cadastro.',

  eyebrow: 'Regras do jogo',
  h1: 'As regras do Tamalou',
  lead: 'O Tamalou se joga de 2 a 10 jogadores com um baralho de 52 cartas. Cada um fica com quatro cartas viradas para baixo, olha duas delas no começo e tenta terminar a rodada com o menor total. Aqui estão as regras clássicas, do jeito que se joga em casa, e depois o que cada mesa pode mudar.',
  playNow: 'Jogar agora',
  learn: 'Aprender jogando uma rodada',
  playNote: 'Grátis, sem cadastro, no navegador.',

  tocAria: 'Sumário',
  briefTitle: 'Em resumo',
  brief: [
    'Quatro cartas viradas para baixo, duas olhadas no começo.',
    'Na sua vez, compre uma carta, depois fique com ela ou descarte-a.',
    'Descartadas na hora, algumas cartas têm um poder: olhar, trocar.',
    'Uma carta do mesmo número ou figura que a do descarte pode ser descartada a qualquer momento.',
    'Peça “Tamalou!” quando achar que tem o menor total.',
  ],

  goalTitle: 'O objetivo do jogo',
  goal: 'Terminar a rodada com o mínimo de pontos possível. Você quase nunca vê as suas próprias cartas: precisa lembrar das que viu, adivinhar as outras e escolher a hora certa de pedir “Tamalou!”.',

  setupTitle: 'A preparação',
  setup1:
    'Cada jogador recebe quatro cartas viradas para baixo, dispostas à sua frente num quadrado de duas por duas, sem olhar para elas. O resto do baralho forma o monte. A primeira carta dele é virada para começar o descarte.',
  setup2:
    'No começo da rodada, cada um olha uma única vez as suas duas cartas de baixo, as mais próximas de si, e depois as coloca de volta viradas para baixo. É preciso memorizá-las: só dá para vê-las de novo com um poder.',
  setupFig: 'Sua mão no começo: você viu as duas cartas de baixo, não as de cima.',
  back: 'Uma carta virada para baixo',

  valuesTitle: 'Quanto valem as cartas',
  values1:
    'O Ás vale 1 ponto, as cartas de 2 a 10 o seu número, o Valete, a Dama e o Rei 10 pontos. O <b>Rei vermelho</b>, de copas ou de ouros, vale <b>0</b>: é a melhor carta do jogo.',
  values2: 'Os coringas não fazem parte do baralho. Uma mesa que os inclui dá a eles −1 ponto.',
  valuesFig: 'Os pontos de algumas cartas.',

  turnTitle: 'Um turno de jogo',
  turn1: '<b>1. Comprar.</b> Pegue a carta de cima do monte, que só você vê, ou a de cima do descarte, que todos veem.',
  turn2:
    '<b>2. Ficar ou descartar.</b> Fique com a carta trocando-a por uma das suas: a que ela substitui vai virada para cima para o descarte. Ou descarte direto a carta que você comprou.',
  turn3: 'Uma carta pega do descarte tem de ficar com você: não dá para descartá-la de novo na hora.',
  turnFig: 'Você compra um 2: fica com ele no lugar de uma Dama, que vai para o descarte.',

  powersTitle: 'Os poderes',
  powers1:
    'Uma carta comprada do monte e descartada na hora dá um poder. Uma carta que vai para o descarte depois de uma troca não dá nenhum. Você sempre pode abrir mão de usá-lo.',
  powers: [
    { cards: ['7-H', '8-S'], t: '7 e 8', p: 'Olhe uma das suas cartas.' },
    { cards: ['9-D', '10-C'], t: '9 e 10', p: 'Olhe uma carta de um adversário.' },
    {
      cards: ['J-S'],
      t: 'Valete',
      p: 'Troque uma das suas cartas por uma carta de um adversário, sem olhar nenhuma das duas.',
    },
    {
      cards: ['Q-H'],
      t: 'Dama',
      p: 'Olhe qualquer carta, sua ou de um adversário, e depois decida se troca ou não.',
    },
    { cards: ['K-S'], t: 'Rei, do Ás ao 6', p: 'Sem poder.' },
  ],

  quickTitle: 'O descarte rápido',
  quick1:
    'Assim que uma carta cai virada para cima no descarte, qualquer jogador, mesmo fora da sua vez, pode descartar ali uma carta sua <b>igual a ela</b>: o mesmo número ou a mesma figura, de qualquer naipe. Fica com uma carta a menos, e portanto com menos pontos. Quem fizer isso primeiro leva; os outros ficam com a carta, sem penalidade.',
  quick2:
    'Se a carta descartada não for igual, ela volta para o lugar e o jogador leva uma carta de penalidade, virada para baixo, sem olhar. Ele não pode tentar de novo até outra carta chegar ao descarte.',
  quick3:
    'Também dá para descartar a carta de um adversário quando você sabe que ela é igual. Aí você dá a ele uma das suas próprias cartas, a que quiser.',
  quick4:
    'O descarte rápido fica aberto até o jogador seguinte comprar. Não vale para a carta virada no começo da rodada.',
  quickFig: 'Cai um 8 no descarte: se você sabe onde está o seu 8, descarte-o na hora.',

  callTitle: 'Pedir “Tamalou!”',
  call1:
    'No começo da sua vez, em vez de jogar, você pode pedir “Tamalou!” se achar que tem o menor total da mesa. Os outros jogam então a última volta, uma vez cada um.',
  call2:
    'Durante essa última volta, suas cartas ficam protegidas: os poderes dos outros não podem olhá-las nem trocá-las. Você ainda pode fazer descartes rápidos.',
  call3:
    'Dá para pedir já no primeiro turno. Um jogador que não tem mais nenhuma carta conta 0 pontos e pede “Tamalou!” automaticamente.',
  callFig: 'Um Rei vermelho e um Ás: 1 ponto. Dá para pedir “Tamalou!”.',

  scoreTitle: 'A contagem e o fim da partida',
  score1: 'Depois da última volta, todas as cartas são viradas e cada um conta os seus pontos.',
  score2:
    'Se quem pediu tiver o menor total, ou empatar com o menor, acertou o Tamalou. Senão, leva <b>10 pontos de penalidade</b> além das suas cartas.',
  score3:
    'Os pontos se somam de uma rodada para a outra. Um jogador que chega a <b>100 pontos</b> é eliminado, e o último que ainda estiver no jogo ganha a partida.',
  score4: 'Se o monte acabar, o descarte é embaralhado, menos a carta de cima, para formar um novo monte.',

  variantsTitle: 'As variantes',
  variants1:
    'Cada mesa tem os seus costumes. No jogo, o anfitrião ajusta tudo antes de começar, e todos podem reler as regras durante a partida:',
  variants: [
    'o valor de cada carta, e os coringas;',
    'o poder de cada carta, e se ele também vale para uma carta pega do descarte;',
    'o número de cartas na mão, e quais delas se olham no começo;',
    'o descarte rápido, a penalidade dele, e a carta de um adversário;',
    'a penalidade de um Tamalou errado (+10 ou pontuação dobrada), o empate, um bônus para o vencedor;',
    'o fim da partida: um limite de pontos ou um número de rodadas;',
    'dois baralhos com mais de quatro jogadores, um tempo limite por turno.',
  ],
  variants2:
    'Três predefinições estão prontas: <b>Clássico</b>, as regras desta página; <b>Rápido</b>, eliminado com 50 e a partida termina no primeiro eliminado; <b>Iniciante</b>, em que as cartas já vistas continuam à mostra, para aprender sem forçar a memória.',

  faqTitle: 'Perguntas frequentes',
  faq: [
    {
      q: 'Quantos jogadores podem jogar Tamalou?',
      a: 'De 2 a 10. Com mais de quatro, dá para jogar com dois baralhos.',
    },
    {
      q: 'Dá para pedir “Tamalou!” já no primeiro turno?',
      a: 'Sim, nas regras clássicas. O anfitrião pode exigir alguns turnos antes do primeiro pedido.',
    },
    {
      q: 'O que acontece em caso de empate?',
      a: 'Se quem pediu empatar com o menor total, acertou o Tamalou. No fim da partida, os jogadores empatados dividem a vitória.',
    },
    {
      q: 'Quanto vale o Rei vermelho?',
      a: '0 pontos. Os Reis de copas e de ouros são as melhores cartas do jogo; os Reis pretos valem 10.',
    },
    {
      q: 'E se eu errar num descarte rápido?',
      a: 'Sua carta volta para o lugar e você leva uma carta de penalidade, virada para baixo, sem olhar.',
    },
    {
      q: 'Dá para jogar sozinho, ou sem internet?',
      a: 'Sim. Dá para jogar sozinho contra bots ou em grupo num só celular, até off-line depois de abrir o jogo uma primeira vez. On-line, você entra numa sala por um código ou um link, sem cadastro.',
    },
  ],

  bandTitle: 'Pronto para uma partida?',
  bandText:
    'Sozinho contra bots, em grupo num só aparelho, no Wi-Fi ou on-line. As regras desta página são as do jogo, e cada uma pode ser ajustada.',
  bandPlay: 'Jogar agora',
};

export default pt;
