import type { LandingText } from './fr.ts';

/** The home page in Brazilian Portuguese (fr.ts is the source; docs/i18n/pt.md). */
const pt: LandingText = {
  title: 'Tamalou — o jogo de cartas de memória e blefe para jogar on-line',
  description:
    'Jogue sua primeira rodada de Tamalou em um minuto, aqui mesmo: quatro cartas viradas para baixo, memória e blefe, e ganha o menor total. Sozinho contra bots, em grupo num só aparelho, no Wi-Fi ou on-line. Grátis, sem cadastro.',
  navAria: 'Seções',
  navRound: 'A rodada',
  navValues: 'Os valores',
  navLessons: 'As lições',
  navModes: 'Modos',
  navPlay: 'Jogar',
  navRules: 'Regras',
  langMenu: 'Idioma: {lang}',

  eyebrow: 'Aprenda jogando · um minuto',
  heroTitle: 'Sua primeira rodada de Tamalou, <em>aqui mesmo.</em>',
  heroLead:
    'Nada de regras para ler: Malo, um bot não muito esperto, está esperando você. Siga o guia e peça “Tamalou!” quando achar que tem o menor total.',

  roundAria: 'Uma rodada de teste contra um bot',
  bot: 'Malo',
  you: 'Você',
  piles: ['Monte', 'Descarte'],
  splash: 'Tamalou!',
  where: ['da ponta esquerda', 'do meio, à esquerda', 'do meio, à direita', 'da ponta direita'],
  yourSlot: 'Sua carta {where}',
  botSlot: 'A carta de Malo {where}',
  points: '{who}: {n}',

  tagTurn: 'Sua vez · {n}',
  tagBot: 'Vez de Malo',
  tagLast: 'Última volta',
  tagEnd: 'Fim da rodada',
  peekTitle: 'Memorize suas duas cartas da direita',
  peekText: 'Toque nelas para olhar. Elas vão virar: a memória é o jogo todo.',
  waitTitle: 'Memorize bem…',
  waitText: 'O que você está vendo não vai ficar à mostra por muito tempo.',
  calledTitle: 'Tamalou!',
  calledText: 'Malo joga uma última volta, e depois todas as cartas são reveladas.',
  turnTitle: 'Sua vez de jogar',
  turnFirst: 'Compre uma carta desconhecida do monte ou pegue a carta visível do descarte: {card}, que vale {value}.',
  turnNext: 'Compre, pegue o descarte ({card}) ou peça “Tamalou!” se achar que tem o menor total.',
  lowTitle: 'O monte está quase vazio',
  lowText: 'Nesta rodada de teste, chegou a hora: peça “Tamalou!”.',
  takeTitle: 'Você pega {card}',
  takeText: 'Uma carta pega do descarte tem que ficar com você: toque na carta que ela substitui.',
  drawTitle: 'Você compra {card}',
  drawPeekOwn:
    'Descarte-a agora mesmo: o poder dela deixa você olhar uma das suas cartas. Ou fique com ela tocando numa carta.',
  drawPeekOther: 'Descarte-a para olhar uma carta de Malo, ou fique com ela tocando numa das suas cartas.',
  drawLow: 'É uma carta baixa: fique com ela. Toque numa das suas cartas da esquerda, as que você não conhece.',
  drawOther: 'Fique com ela tocando na carta que ela substitui, ou descarte-a.',
  powerOwnTitle: 'Poder: olhe uma das suas cartas',
  powerOwnText: 'Toque na que você ainda não conhece.',
  powerOtherTitle: 'Poder: olhe uma carta de Malo',
  powerOtherText: 'Toque numa das cartas dele. Saber o que ele esconde ajuda a escolher a hora de pedir Tamalou.',
  quickTitle: 'Descarte rápido!',
  quickText: 'Malo acabou de descartar {card}. Você tem uma igual, de outro naipe, e sabe onde: toque nela, rápido.',
  botTitle: 'Malo joga…',
  botText: 'Ele compra e depois fica com a carta ou joga fora.',
  winTitle: 'Você ganhou, {me} contra {bot}!',
  winText: 'Você tem o menor total: a rodada é sua. Uma partida de verdade emenda rodadas até os 100 pontos.',
  loseTitle: 'Errou: {me} contra {bot}',
  loseText: 'Pedir Tamalou sem ter o menor total custa +10. Revanche?',
  winLine: 'Pronto para uma mesa de verdade?',
  loseLine: 'A revanche está esperando você.',

  noteSwapOut: 'Sua carta vai para o descarte: era {card}.',
  noteQuickHit: 'Uma carta a menos! E Malo nem viu o que aconteceu.',
  noteQuickMiss: 'Não era a certa. Numa partida de verdade, seria uma carta de penalidade; desta vez, passa.',
  noteBotSwap: 'Malo troca uma carta e descarta {card}.',
  noteBotDiscard: 'Malo descarta {card}.',

  actDraw: 'Comprar',
  actTake: 'Pegar o descarte',
  actCall: 'Tamalou!',
  actDiscard: 'Descartar',
  actPass: 'Deixar passar',
  actReplay: 'Jogar esta rodada de novo',
  play: 'Jogar uma partida de verdade',
  roundLessons: 'Aprender os poderes',

  movesTitle: 'Os gestos do Tamalou:',
  moves: ['Olhar', 'Comprar', 'Trocar', 'Descartar', 'Um poder', 'Descarte rápido', 'Tamalou!'],

  // How a card is named in a sentence.
  cardAce: 'um ás',
  cardNumber: 'um {n}',
  cardJack: 'um Valete',
  cardQueen: 'uma Dama',
  cardKing: 'um Rei {color}',
  red: 'vermelho',
  black: 'preto',

  quizKicker: 'Testezinho',
  quizTitle: 'Quanto vale esta mão?',
  quizSub:
    'As figuras valem 10, o ás 1, e as outras o próprio valor. E o Rei vermelho? Zero. O menor total ganha a rodada.',
  quizAria: 'Sua resposta',
  quizAsk: 'Faça a conta e escolha.',
  quizRightKing: 'Isso! E você não esqueceu que o Rei vermelho vale zero.',
  quizRight: 'Isso! Você está pronto para a mesa.',
  quizWrongKing: 'Errou: {n}. O Rei vermelho vale zero, não 10.',
  quizWrong: 'Errou: {n}. As figuras valem 10, o ás vale 1.',
  quizNext: 'Próxima mão',
  quizScore: '{good} de {tries}',

  // The way into the game's lessons (ADR-0030): their titles and lines are the game's own words.
  lessonsKicker: 'E os poderes?',
  lessonsTitle: 'Oito lições curtas, na mesa de verdade',
  lessonsSub:
    'Olhar uma carta, trocar às cegas, o descarte rápido, a hora certa de pedir: cada lição mostra um gesto, contra Malo. Um erro é perdoado.',
  lessonsGo: 'Começar a primeira lição',

  // The day's challenge (ADR-0031): the band leads to the game's tile (`#jour`).
  dailyKicker: 'O desafio do dia',
  dailyTitle: 'Uma distribuição, a mesma para todo mundo',
  dailyText:
    'Todo dia à meia-noite, uma rodada contra três bots, a mesma para todos. Compartilhe sua pontuação e suas jogadas, nunca suas cartas, desafie um amigo na mesma distribuição e mantenha sua sequência.',
  dailyPlay: 'Aceitar o desafio',

  modesTitle: 'Depois, jogue para valer',
  modesSub: 'Rodadas em sequência até os 100 pontos, contra bots ou pessoas, ou os dois na mesma mesa.',
  modes: [
    {
      icon: 'bot',
      t: 'Sozinho contra bots',
      p: 'Três níveis, do bot que esquece tudo ao que conta as cartas.',
    },
    {
      icon: 'phone',
      t: 'Num só aparelho',
      p: 'O aparelho passa de mão em mão. Uma tela esconde seu jogo entre um jogador e outro.',
    },
    {
      icon: 'home',
      t: 'Na rede de casa',
      p: 'Cada um no seu aparelho, sem internet: um pequeno servidor e um QR code.',
    },
    { icon: 'globe', t: 'On-line', p: 'Uma sala temporária, um código ou um link para compartilhar. Sem cadastro.' },
  ],

  bandTitle: 'Suas regras, sua mesa',
  bandText:
    'Na sua casa o Valete faz outra coisa? Cada regra se ajusta antes da partida e se compartilha por um link. Grátis, sem cadastro, funciona off-line.',
  bandPlay: 'Jogar agora',

  footBy: 'Tamalou, um jogo de <a href="{url}">{name}</a>',
  footAria: 'Rodapé',
  footSource: 'Código-fonte',
  footLegal: 'Aviso legal',
  footRules: 'Regras do Tamalou',
  rulesLine: 'Prefere ler as regras mesmo assim? <a href="{rules}">As regras do Tamalou</a>, explicadas e ilustradas.',

  notFoundTitle: 'Página não encontrada — Tamalou',
  notFoundEyebrow: 'Erro 404',
  notFoundHeading: 'Esta carta não está no baralho.',
  notFoundText:
    'Este endereço não leva a nenhuma página do Tamalou: talvez tenha mudado, ou uma letra escapou no meio.',
  notFoundPlay: 'Jogar',
  notFoundHome: 'Início',
};

export default pt;
