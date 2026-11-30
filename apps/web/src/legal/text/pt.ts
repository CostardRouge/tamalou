import type { LegalText } from './fr.ts';

/** The legal notice in Brazilian Portuguese (fr.ts is the source; the French version prevails). */
const pt: LegalText = {
  title: 'Aviso legal e privacidade',
  description:
    'Quem publica o Tamalou, quem o hospeda e o que o jogo sabe sobre você: quase nada. Sem conta, sem cookies, uma medição de audiência anônima.',
  intro:
    'Quem publica o Tamalou, quem o hospeda e o que o jogo sabe sobre você: quase nada. Sem conta, sem cookies, sem publicidade.',
  updated: 'Última atualização: 30 de novembro de 2026.',
  tocAria: 'Nesta página',
  translated: 'Tradução oferecida a título informativo; a versão em francês é a que prevalece.',

  pubTitle: 'Editor',
  pub1: 'O Tamalou é editado por <b>Steeve Pommier</b>, pessoa física, sem fins comerciais: é gratuito, não tem publicidade e não vende nada.',
  pubContact: 'Contato: {email}',
  pub2: 'Como editor não profissional, os dados de identificação exigidos pela lei francesa (Loi pour la confiance dans l’économie numérique, a lei francesa sobre a economia digital, art. 6-III) estão guardados junto ao provedor de hospedagem indicado abaixo.',

  hostTitle: 'Hospedagem',
  host1:
    '<b>tamalou.steevepommier.com</b> roda no Cloudflare Workers, que também roda as salas de jogo on-line: Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, Estados Unidos, <a href="https://www.cloudflare.com">cloudflare.com</a>.',
  host2:
    'Uma cópia sem jogo on-line é servida pelo GitHub Pages no endereço <b>costardrouge.github.io/tamalou</b>: GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, Estados Unidos, <a href="https://github.com">github.com</a>.',
  host3:
    'A versão para a rede local roda no computador da pessoa que a inicia, na casa dela: nada sai dela para o editor. A medição de audiência roda num servidor do editor (ver Privacidade).',

  privTitle: 'Privacidade',
  privShort: 'Resumindo: o Tamalou não sabe quem você é e não tenta saber. Sem conta, sem cookies, sem publicidade.',

  deviceTitle: 'No seu aparelho',
  device1:
    'Uma partida solo ou em grupo num só aparelho é jogada inteiramente no seu navegador: nada é enviado. O jogo guarda no armazenamento local do seu navegador, só neste aparelho, o idioma, os sons e vibrações, a aparência das suas cartas e a sua última configuração (modo, nomes, número e nível dos bots, regras), para sugeri-la da próxima vez, além do seu nome e do seu avatar (uma cor e um ícone), para você não ter que escolhê-los de novo; ao entrar numa sala, seu nome e seu avatar são mostrados aos outros jogadores dessa sala; a lista das suas partidas terminadas neste aparelho (data, modo, nomes dos outros jogadores, sua colocação, seus pontos, seus Tamalous e, para uma partida solo ou um desafio, a distribuição, as suas jogadas em ordem, sem as cartas, e o dia de uma Partida do dia), para “Minhas partidas”, que você pode salvar num arquivo e restaurar; quando você desafia um amigo, o link que você envia leva a distribuição, o seu nome, o seu avatar e a sua pontuação, e não passa por nenhum servidor do Tamalou; as lições de “Aprender” que você concluiu, e se elas já foram sugeridas a você; seu progresso na “Jornada” (as estrelas ganhas em cada etapa, os dias em que você jogou uma etapa, para a sua sequência, os efeitos de cartas que você já usava antes de eles virarem recompensas, e as conquistas obtidas, com a data de cada uma), salvo com “Minhas partidas”, como as lições; se você joga on-line, um token por sala durante um dia, para retomar seu lugar depois de uma queda de conexão; se você cria um perfil ranqueado, o código secreto dele (mais abaixo); e o número sorteado das estatísticas do jogo (mais abaixo), enquanto “Reconhecer este aparelho” estiver ativado nas configurações.',
  device2:
    'Abrir o jogo também guarda os próprios arquivos dele no cache do navegador, para que funcione off-line: arquivos, nunca os seus dados. Para apagar tudo, apague os dados deste site nas configurações do seu navegador.',

  roomsTitle: 'Salas on-line',
  rooms1:
    'Numa sala on-line, o nome que você digita e as suas jogadas passam pelo servidor, que os mostra aos outros jogadores da sala (cada um só vê o que as regras permitem ver). Nada é gravado em disco: a sala vive na memória e desaparece depois de duas horas sem atividade, ou quando uma partida terminada não tem mais ninguém. Qualquer pessoa que tenha o código ou o link de uma sala pode entrar nela ou assistir: não coloque nada pessoal no seu nome.',

  rankedTitle: 'Perfil ranqueado',
  ranked1:
    'O modo ranqueado, só on-line, é o único em que o servidor do Tamalou guarda algo sobre um jogador, e só se você criar um perfil ranqueado. O seu aparelho sorteia então um código secreto de 25 caracteres, que ele guarda no armazenamento local (e no arquivo “Salvar cópia” de Minhas partidas); o servidor guarda só uma impressão digital dele, que não permite recuperá-lo. Ele guarda também um nome sorteado (o único que os jogadores que você não conhece veem, nunca o seu nome), o seu avatar, o seu nível, o número das suas partidas ranqueadas e três datas: a criação do perfil, a sua última visita e a sua última partida ranqueada. De cada partida ranqueada, ele guarda a data, o nível dos bots, a sua colocação e o seu nível antes e depois. No ranking, os outros jogadores ranqueados veem o seu nome sorteado, o seu avatar, a sua colocação e o seu nível, nada mais. Nem e-mail, nem senha, nem endereço IP.',
  ranked2:
    'Esse perfil serve ao ranking que você pede ao criá-lo; ele não está ligado nem às estatísticas do jogo nem à medição de audiência. Ele é apagado 13 meses depois da sua última partida ranqueada (ou depois da criação dele, se você nunca jogou nenhuma), uma partida 13 meses depois de ter sido jogada, ou na hora quando você toca em “Excluir meu perfil” na tela Ranqueada, onde “Meus dados” também baixa tudo o que o servidor guarda sobre você. É o único dado do Tamalou que não queremos perder: o editor baixa toda semana uma cópia de segurança, guardada fora da Cloudflare por no máximo 13 meses. Quem tem o seu código tem o seu perfil: não o passe para ninguém.',

  countTitle: 'Medição de audiência',
  count1:
    'As visitas são contadas com o <a href="https://umami.is">Umami</a>, auto-hospedado num servidor do editor no endereço <code>insight.steevepommier.com</code>: nenhum terceiro recebe os dados, e nada é usado para publicidade.',
  count2:
    '<b>O que é contado:</b> as páginas vistas (a página inicial, as regras, este aviso, a tela inicial do jogo, uma partida, uma lição, uma sala on-line, sem o código dela); o site de onde você vem; alguns eventos anônimos (uma partida iniciada, com o modo, o número e o nível dos bots, a predefinição e se as regras foram alteradas; uma partida terminada e o número de rodadas; uma sala criada; regras compartilhadas e por qual meio; uma instalação; uma lição concluída com sucesso, com o nome dela; a passagem de uma página do site para o jogo, e de qual delas; na página inicial, a rodada de teste terminada, ganha ou não, com o número de gestos tentados, e cada resposta ao teste dos valores, certa ou não); o seu navegador, o seu sistema, o tipo de aparelho, o tamanho da tela, o idioma e o país.',
  count3:
    '<b>O que nunca é contado:</b> os nomes, o código de uma sala, o detalhe das regras, as suas jogadas ou as suas cartas, o seu endereço IP (ele dá o país e depois é esquecido), nem nada que possa seguir você de um site para outro. Nenhum cookie é gravado. A versão para a rede local não conta nada.',
  count5:
    '<b>Estatísticas do jogo.</b> O jogo on-line também envia ao servidor do Tamalou, na Cloudflare, um breve relatório anônimo quando uma partida começa ou termina, quando uma sala é criada ou alguém entra nela, e quando um desafio é compartilhado ou um link de desafio é aberto: o modo, o número de jogadores, de pessoas e de bots, o nível dos bots, a predefinição e se as regras foram alteradas, se é a Partida do dia ou o desafio de um amigo, o que é compartilhado (um resultado, um amigo desafiado, uma pontuação devolvida), se você já tinha jogado a distribuição de um link de desafio, o número de rodadas, a duração em minutos, se você ganhou uma partida solo, a forma de entrar numa sala (QR code, link ou código digitado) e como o seu aparelho está configurado (idioma, tipo de aparelho, orientação, tipo de conexão, jogo instalado ou não, som, vibrações, disposição da mão, exibição da carta comprada, ritmo dos bots, velocidade das cartas). O servidor acrescenta só o dia e a hora, com precisão de minuto. Uma partida leva um número sorteado só para ela, que liga o começo e o fim dela: duas partidas de um mesmo aparelho têm números sem relação entre si. Para saber quantos aparelhos voltam a jogar, um relatório leva também um número que o seu aparelho sorteou e guarda: ele não diz nada sobre você, só serve para essas estatísticas, é substituído por um novo depois de 13 meses, e para e se apaga quando você desliga “Reconhecer este aparelho” nas configurações do jogo. Nem nome, nem código de sala, nem endereço IP. Só o editor as lê, em números gerais, para melhorar o jogo; elas são apagadas depois de 13 meses. A mesma escolha as interrompe: nada é enviado quando o contador está desligado aqui embaixo, ou quando o seu navegador pede para não ser rastreado. Uma partida no GitHub Pages ou na rede local não envia nada.',
  count4:
    'O contador nem chega a ser carregado quando o seu navegador envia <i>Do Not Track</i> ou <i>Global Privacy Control</i>, ou quando você o desliga aqui embaixo; essa escolha fica guardada neste navegador.',
  countOn: 'As suas visitas são contadas, de forma anônima, neste navegador.',
  countOff: 'As suas visitas não são contadas neste navegador.',
  countSignal: 'O seu navegador pede para não ser rastreado: as suas visitas não são contadas.',
  countNone: 'Esta cópia do Tamalou não conta as visitas.',
  countStop: 'Parar de contar minhas visitas',
  countResume: 'Voltar a contar minhas visitas',

  cookiesTitle: 'Cookies',
  cookies1:
    'O Tamalou não grava nenhum cookie nos seus jogadores, então não há aviso de consentimento: não há nada para aceitar. Só a página de administração do editor grava um, para a própria sessão.',

  logsTitle: 'Hospedagem e abusos',
  logs1:
    'Como todo provedor de hospedagem, a Cloudflare (e o GitHub, para a cópia) trata o seu endereço IP para entregar as páginas e proteger o site: veja a <a href="https://www.cloudflare.com/privacypolicy/">política de privacidade da Cloudflare</a>. O Tamalou o usa para limitar o número de salas que um mesmo endereço pode criar e de chamadas que ele pode fazer ao perfil ranqueado por minuto, sem guardá-lo. A Cloudflare mantém por alguns dias registros técnicos das chamadas ao servidor, que o editor consulta para corrigir erros.',

  rightsTitle: 'Os seus direitos',
  rights1:
    'O RGPD, o regulamento europeu de proteção de dados, permite que você peça acesso aos dados que dizem respeito a você ou a exclusão deles. O Tamalou não guarda nenhum que identifique você pelo nome: as suas configurações estão no seu aparelho, uma sala on-line se apaga sozinha, as estatísticas do jogo são anônimas, e o seu perfil ranqueado, se você criar um, não leva nem o seu nome nem o seu e-mail: você mesmo o baixa e o apaga na tela Ranqueada. Para qualquer pergunta ou pedido, escreva para {email}; você também pode apresentar uma reclamação à <a href="https://www.cnil.fr">CNIL</a>, a autoridade francesa de proteção de dados.',

  licenceTitle: 'Licença',
  licence1:
    'O Tamalou é software livre: o <a href="{source}">código-fonte</a> dele é publicado sob a <a href="{license}">licença MIT</a>. O Tamalou é um jogo de cartas tradicional; as regras dele não pertencem a ninguém.',

  liabTitle: 'Responsabilidade',
  liab1:
    'O Tamalou é oferecido como está, de boa-fé, sem garantia de nenhum tipo. Os links para outros sites são dados por conveniência; o conteúdo deles pertence a eles. Algo aqui viola algum direito seu? Escreva para {email}, e será corrigido.',
};

export default pt;
