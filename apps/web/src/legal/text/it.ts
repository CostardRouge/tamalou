import type { LegalText } from './fr.ts';

/** The legal notice in Italian (fr.ts is the source; the French version prevails). */
const it: LegalText = {
  title: 'Note legali e privacy',
  description:
    'Chi pubblica Tamalou, chi lo ospita, e che cosa sa di te il gioco: quasi niente. Niente account, niente cookie, una misurazione anonima del pubblico.',
  intro:
    'Chi pubblica Tamalou, chi lo ospita, e che cosa sa di te il gioco: quasi niente. Niente account, niente cookie, niente pubblicità.',
  updated: 'Ultimo aggiornamento: 30 novembre 2026.',
  tocAria: 'In questa pagina',
  translated: 'Traduzione fornita a titolo informativo; fa fede la versione francese.',

  pubTitle: 'Editore',
  pub1: 'Tamalou è pubblicato da <b>Steeve Pommier</b>, privato cittadino, senza scopo commerciale: è gratuito, senza pubblicità, e non vende niente.',
  pubContact: 'Contatto: {email}',
  pub2: 'In quanto editore non professionale, i dati identificativi previsti dalla legge francese (Loi pour la confiance dans l’économie numérique, art. 6-III) sono conservati presso il fornitore di hosting indicato qui sotto.',

  hostTitle: 'Hosting',
  host1:
    '<b>tamalou.steevepommier.com</b> funziona su Cloudflare Workers, che fa funzionare anche le stanze di gioco online: Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, Stati Uniti, <a href="https://www.cloudflare.com">cloudflare.com</a>.',
  host2:
    'Una copia senza gioco online è servita da GitHub Pages all’indirizzo <b>costardrouge.github.io/tamalou</b>: GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, Stati Uniti, <a href="https://github.com">github.com</a>.',
  host3:
    'La versione per la rete locale funziona sul computer della persona che la avvia, a casa sua: niente ne esce verso l’editore. La misurazione del pubblico funziona su un server dell’editore (vedi Privacy).',

  privTitle: 'Privacy',
  privShort:
    'In breve: Tamalou non sa chi sei e non cerca di saperlo. Niente account, niente cookie, niente pubblicità.',

  deviceTitle: 'Sul tuo dispositivo',
  device1:
    'Una partita in solitario o con più giocatori su un solo dispositivo si gioca interamente nel tuo browser: non viene inviato niente. Il gioco conserva nella memoria locale del tuo browser, solo su questo dispositivo, la lingua, i suoni e le vibrazioni, l’aspetto delle tue carte, e la tua ultima preparazione (modalità, nomi, numero e livello dei bot, regole), per riproportela la volta successiva, oltre al tuo nome e al tuo avatar (un colore e un’icona), per non doverli scegliere di nuovo; entrando in una stanza, il tuo nome e il tuo avatar vengono mostrati agli altri giocatori di quella stanza; l’elenco delle tue partite finite su questo dispositivo (data, modalità, nomi degli altri giocatori, la tua posizione, i tuoi punti, i tuoi Tamalou, e per una partita in solitario o una sfida la distribuzione, la sequenza delle tue mosse senza le carte e il giorno di una Partita del giorno), per «Le mie partite», che puoi salvare in un file e ripristinare; quando sfidi un amico, il link che invii contiene la distribuzione, il tuo nome, il tuo avatar e il tuo punteggio, e non passa da nessun server di Tamalou; le lezioni di «Impara» che hai superato, e se ti sono già state proposte; i tuoi progressi nel «Percorso» (le stelle vinte a ogni tappa, i giorni in cui hai giocato una tappa, per la tua serie, gli effetti delle carte che usavi già prima che diventassero ricompense e i traguardi raggiunti con la loro data), salvati con «Le mie partite» come le lezioni; se giochi online, un token per stanza per un giorno, per riprendere il tuo posto dopo un’interruzione; se crei un profilo di classifica, il suo codice segreto (più sotto); e il numero estratto a caso delle statistiche di gioco (più sotto), finché «Riconosci questo dispositivo» è attivo nelle impostazioni.',
  device2:
    'Aprire il gioco salva anche i suoi file nella cache del browser, perché funzioni offline: file, mai i tuoi dati. Per cancellare tutto, cancella i dati di questo sito nelle impostazioni del tuo browser.',

  roomsTitle: 'Stanze online',
  rooms1:
    'In una stanza online, il nome che scrivi e le tue mosse passano dal server, che li mostra agli altri giocatori della stanza (ognuno vede solo ciò che le regole gli permettono di vedere). Niente viene scritto su disco: la stanza vive in memoria e scompare dopo due ore senza attività, o quando una partita finita non ha più nessuno. Chiunque abbia il codice o il link di una stanza può entrarci o guardare: non mettere niente di personale nel tuo nome.',

  rankedTitle: 'Profilo di classifica',
  ranked1:
    'La modalità Classificata, solo online, è l’unica in cui il server di Tamalou conserva qualcosa su un giocatore, e solo se crei un profilo di classifica. Il tuo dispositivo estrae allora a caso un codice segreto di 25 caratteri, che conserva nella sua memoria locale (e nel file «Salva copia» di Le mie partite); il server ne conserva solo un’impronta, che non permette di ricostruirlo. Conserva anche un nome estratto a sorte (l’unico che vedono i giocatori che non conosci, mai il tuo nome), il tuo avatar, il tuo livello, il numero delle tue partite classificate e tre date: la creazione del profilo, la tua ultima visita e la tua ultima partita classificata. Per ogni partita classificata, conserva la sua data, il livello dei bot, la tua posizione e il tuo livello prima e dopo. In classifica, gli altri giocatori classificati vedono il tuo nome estratto a sorte, il tuo avatar, la tua posizione e il tuo livello, nient’altro. Né e-mail, né password, né indirizzo IP.',
  ranked2:
    'Questo profilo serve alla classifica che chiedi creandolo; non è collegato né alle statistiche di gioco né alla misurazione del pubblico. Viene cancellato 13 mesi dopo la tua ultima partita classificata (o dopo la sua creazione se non ne hai mai giocata una), una partita 13 mesi dopo essere stata giocata, o subito quando tocchi «Elimina il mio profilo» nella schermata Classificata, dove «I miei dati» scarica anche tutto ciò che il server conserva su di te. È l’unico dato di Tamalou che non vogliamo perdere: l’editore ne scarica ogni settimana una copia di backup, conservata fuori da Cloudflare per 13 mesi al massimo. Chi ha il tuo codice ha il tuo profilo: non darlo a nessuno.',

  countTitle: 'Misurazione del pubblico',
  count1:
    'Le visite sono contate con <a href="https://umami.is">Umami</a>, ospitato in proprio su un server dell’editore all’indirizzo <code>insight.steevepommier.com</code>: nessun terzo riceve i dati, e niente serve alla pubblicità.',
  count2:
    '<b>Che cosa viene contato:</b> le pagine viste (la home, le regole, queste note, la schermata iniziale del gioco, una partita, una lezione, una stanza online, senza il suo codice); il sito da cui arrivi; alcuni eventi anonimi (una partita avviata, con la sua modalità, il numero e il livello dei bot, il preset e se le regole sono state cambiate; una partita finita e il suo numero di manche; una stanza creata; regole condivise e con quale mezzo; un’installazione; una lezione superata, con il suo nome; il passaggio da una pagina del sito al gioco, e da quale; sulla home, la manche di prova finita, vinta o no, con il numero di gesti provati, e ogni risposta al test dei valori, giusta o no); il tuo browser, il tuo sistema, il tipo di dispositivo, le dimensioni dello schermo, la lingua e il paese.',
  count3:
    '<b>Che cosa non lo è mai:</b> i nomi, il codice di una stanza, il dettaglio delle regole, le tue mosse o le tue carte, il tuo indirizzo IP (dà il paese, poi viene dimenticato), né niente che possa seguirti da un sito all’altro. Non viene salvato nessun cookie. La versione per la rete locale non conta niente.',
  count5:
    '<b>Statistiche di gioco.</b> Il gioco online invia anche al server di Tamalou, su Cloudflare, un breve rapporto anonimo quando una partita inizia o finisce, quando una stanza viene creata o qualcuno ci entra, e quando una sfida viene condivisa o viene aperto un link di sfida: la modalità, il numero di giocatori, di persone e di bot, il livello dei bot, il preset e se le regole sono state cambiate, se si tratta della Partita del giorno o della sfida di un amico, che cosa viene condiviso (un risultato, un amico sfidato, un punteggio rimandato), se avevi già giocato la distribuzione di un link di sfida, il numero di manche, la durata in minuti, se hai vinto una partita in solitario, il modo di entrare in una stanza (codice QR, link o codice digitato), e come è impostato il tuo dispositivo (lingua, tipo di dispositivo, orientamento, tipo di connessione, gioco installato o no, suono, vibrazioni, disposizione della mano, visualizzazione della carta pescata, ritmo dei bot, velocità delle carte). Il server ci aggiunge solo il giorno e l’ora, al minuto. Una partita porta un numero estratto a caso tutto suo, che collega il suo inizio e la sua fine: due partite di uno stesso dispositivo hanno numeri senza alcun legame. Per sapere quanti dispositivi tornano a giocare, un rapporto porta anche un numero che il tuo dispositivo ha estratto a caso e conserva: non dice niente di te, serve solo a queste statistiche, viene sostituito da uno nuovo dopo 13 mesi, e si ferma e si cancella quando disattivi «Riconosci questo dispositivo» nelle impostazioni del gioco. Né nome, né codice della stanza, né indirizzo IP. Solo l’editore le legge, in cifre complessive, per migliorare il gioco; vengono cancellate dopo 13 mesi. La stessa scelta le ferma: non viene inviato niente quando il contatore è disattivato qui sotto, o quando il tuo browser chiede di non essere tracciato. Una partita su GitHub Pages o sulla rete locale non invia niente.',
  count4:
    'Il contatore non viene nemmeno caricato quando il tuo browser invia <i>Do Not Track</i> o <i>Global Privacy Control</i>, o quando lo disattivi qui sotto; questa scelta viene conservata in questo browser.',
  countOn: 'Le tue visite vengono contate, in modo anonimo, in questo browser.',
  countOff: 'Le tue visite non vengono contate in questo browser.',
  countSignal: 'Il tuo browser chiede di non essere tracciato: le tue visite non vengono contate.',
  countNone: 'Questa copia di Tamalou non conta le visite.',
  countStop: 'Non contare più le mie visite',
  countResume: 'Conta di nuovo le mie visite',

  cookiesTitle: 'Cookie',
  cookies1:
    'Tamalou non salva nessun cookie presso i suoi giocatori, quindi niente banner di consenso: non c’è niente da accettare. Solo la pagina di amministrazione dell’editore ne salva uno, per la propria sessione.',

  logsTitle: 'Hosting e abusi',
  logs1:
    'Come ogni fornitore di hosting, Cloudflare (e GitHub per la copia) tratta il tuo indirizzo IP per servire le pagine e proteggere il sito: vedi l’<a href="https://www.cloudflare.com/privacypolicy/">informativa sulla privacy di Cloudflare</a>. Tamalou lo usa per limitare il numero di stanze che uno stesso indirizzo può creare e di chiamate che può fare al profilo di classifica al minuto, senza conservarlo. Cloudflare conserva per qualche giorno dei registri tecnici delle chiamate al server, che l’editore consulta per correggere gli errori.',

  rightsTitle: 'I tuoi diritti',
  rights1:
    'Il GDPR ti permette di chiedere l’accesso ai dati che ti riguardano o la loro cancellazione. Tamalou non ne conserva nessuno che ti nomini: le tue impostazioni sono sul tuo dispositivo, una stanza online si cancella da sola, le statistiche di gioco sono anonime, e il tuo profilo di classifica, se ne crei uno, non porta né il tuo nome né la tua e-mail: lo scarichi e lo cancelli tu stesso dalla schermata Classificata. Per qualsiasi domanda o richiesta, scrivi a {email}; puoi anche presentare un reclamo alla <a href="https://www.cnil.fr">CNIL</a>, l’autorità francese per la protezione dei dati.',

  licenceTitle: 'Licenza',
  licence1:
    'Tamalou è un software libero: il suo <a href="{source}">codice sorgente</a> è pubblicato con <a href="{license}">licenza MIT</a>. Il Tamalou è un gioco di carte tradizionale; le sue regole non appartengono a nessuno.',

  liabTitle: 'Responsabilità',
  liab1:
    'Tamalou è fornito così com’è, in buona fede, senza garanzie di alcun tipo. I link ad altri siti sono dati per comodità; il loro contenuto appartiene a loro. Qualcosa qui lede uno dei tuoi diritti? Scrivi a {email}, e sarà corretto.',
};

export default it;
