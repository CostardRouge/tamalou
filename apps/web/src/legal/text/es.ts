import type { LegalText } from './fr.ts';

/** The legal notice in Spanish (fr.ts is the source; the French version prevails). */
const es: LegalText = {
  title: 'Aviso legal y privacidad',
  description:
    'Quién publica Tamalou, quién lo aloja y qué sabe el juego de ti: casi nada. Sin cuenta, sin cookies, una medición de audiencia anónima.',
  intro:
    'Quién publica Tamalou, quién lo aloja y qué sabe el juego de ti: casi nada. Sin cuenta, sin cookies, sin publicidad.',
  updated: 'Última actualización: 30 de noviembre de 2026.',
  tocAria: 'En esta página',
  translated: 'Traducción ofrecida a título informativo; la versión francesa es la que hace fe.',

  pubTitle: 'Editor',
  pub1: 'Tamalou lo edita <b>Steeve Pommier</b>, particular, sin fines comerciales: es gratuito, no tiene publicidad y no vende nada.',
  pubContact: 'Contacto: {email}',
  pub2: 'Como editor no profesional, los datos de identificación que exige la ley francesa (Loi pour la confiance dans l’économie numérique, art. 6-III) están depositados ante el proveedor de alojamiento indicado más abajo.',

  hostTitle: 'Alojamiento',
  host1:
    '<b>tamalou.steevepommier.com</b> funciona en Cloudflare Workers, que también hace funcionar las salas de juego en línea: Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, Estados Unidos, <a href="https://www.cloudflare.com">cloudflare.com</a>.',
  host2:
    'Una copia sin juego en línea la sirve GitHub Pages en la dirección <b>costardrouge.github.io/tamalou</b>: GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, Estados Unidos, <a href="https://github.com">github.com</a>.',
  host3:
    'La versión para la red local funciona en el equipo de la persona que la pone en marcha, en su casa: no sale nada de ella hacia el editor. La medición de audiencia funciona en un servidor del editor (ver Privacidad).',

  privTitle: 'Privacidad',
  privShort: 'En resumen: Tamalou no sabe quién eres ni intenta saberlo. Sin cuenta, sin cookies, sin publicidad.',

  deviceTitle: 'En tu dispositivo',
  device1:
    'Una partida en solitario o con varios en un solo dispositivo se juega por completo en tu navegador: no se envía nada. El juego guarda en el almacenamiento local de tu navegador, solo en este dispositivo, el idioma, los sonidos y vibraciones, el aspecto de tus cartas y tu última configuración (modo, nombres, número y nivel de los bots, reglas), para proponértela la próxima vez, así como tu nombre y tu avatar (un color y un icono), para que no tengas que elegirlos de nuevo; al unirte a una sala, tu nombre y tu avatar se muestran a los demás jugadores de esa sala; la lista de tus partidas terminadas en este dispositivo (fecha, modo, nombres de los demás jugadores, tu puesto, tus puntos, tus Tamalous y, para una partida en solitario o un reto, el reparto, la secuencia de tus jugadas sin las cartas y el día de una Partida del día), para «Mis partidas», que puedes guardar en un archivo y restaurar; cuando retas a un amigo, el enlace que envías lleva el reparto, tu nombre, tu avatar y tu puntuación, y no pasa por ningún servidor de Tamalou; las lecciones de «Aprender» que has superado, y si ya se te han propuesto; tu progreso en el «Recorrido» (las estrellas ganadas en cada etapa, los días en que has jugado una etapa, para tu racha, los efectos de cartas que ya usabas antes de que se convirtieran en recompensas y los logros conseguidos con su fecha), guardado con «Mis partidas» como las lecciones; si juegas en línea, un token por sala durante un día, para recuperar tu lugar tras un corte; si creas un perfil de clasificatoria, su código secreto (más abajo); y el número al azar de las estadísticas del juego (más abajo), mientras «Reconocer este dispositivo» esté activado en los ajustes.',
  device2:
    'Al abrir el juego también se guardan sus propios archivos en la caché del navegador, para que funcione sin conexión: archivos, nunca tus datos. Para borrarlo todo, borra los datos de este sitio en los ajustes de tu navegador.',

  roomsTitle: 'Salas en línea',
  rooms1:
    'En una sala en línea, el nombre que escribes y tus jugadas pasan por el servidor, que los muestra a los demás jugadores de la sala (cada uno solo ve lo que las reglas le permiten ver). No se escribe nada en disco: la sala vive en memoria y desaparece tras dos horas sin actividad, o cuando ya no queda nadie en una partida terminada. Cualquiera que tenga el código o el enlace de una sala puede unirse a ella o mirar: no pongas nada personal en tu nombre.',

  rankedTitle: 'Perfil de clasificatoria',
  ranked1:
    'El modo clasificatoria, solo en línea, es el único en el que el servidor de Tamalou guarda algo sobre un jugador, y solo si creas un perfil de clasificatoria. Tu dispositivo genera entonces al azar un código secreto de 25 caracteres, que guarda en su almacenamiento local (y en el archivo «Guardar copia» de Mis partidas); el servidor solo guarda una huella, que no permite recuperarlo. También guarda un nombre sorteado (el único que ven los jugadores que no conoces, nunca tu nombre), tu avatar, tu nivel, el número de tus partidas clasificatorias y tres fechas: la creación del perfil, tu última visita y tu última partida clasificatoria. De cada partida clasificatoria guarda su fecha, el nivel de los bots, tu puesto y tu nivel antes y después. En la clasificación, los demás jugadores clasificados ven tu nombre sorteado, tu avatar, tu puesto y tu nivel, nada más. Ni correo, ni contraseña, ni dirección IP.',
  ranked2:
    'Este perfil sirve para la clasificación que pides al crearlo; no está vinculado ni a las estadísticas del juego ni a la medición de audiencia. Se borra 13 meses después de tu última partida clasificatoria (o de su creación si nunca has jugado ninguna), una partida 13 meses después de jugarse, o de inmediato cuando tocas «Borrar mi perfil» en la pantalla Clasificatoria, donde «Mis datos» también descarga todo lo que el servidor guarda sobre ti. Es el único dato de Tamalou que no queremos perder: el editor descarga cada semana una copia de seguridad, que guarda fuera de Cloudflare 13 meses como máximo. Quien tiene tu código tiene tu perfil: no se lo des a nadie.',

  countTitle: 'Medición de audiencia',
  count1:
    'Las visitas se cuentan con <a href="https://umami.is">Umami</a>, autoalojado en un servidor del editor en la dirección <code>insight.steevepommier.com</code>: ningún tercero recibe los datos, y nada se usa para publicidad.',
  count2:
    '<b>Lo que se cuenta:</b> las páginas vistas (la página de inicio, las reglas, este aviso, la pantalla de inicio del juego, una partida, una lección, una sala en línea, sin su código); el sitio del que vienes; algunos eventos anónimos (una partida empezada, con su modo, el número y el nivel de los bots, el preajuste y si se han cambiado reglas; una partida terminada y su número de rondas; una sala creada; reglas compartidas y por qué medio; una instalación; una lección superada, con su nombre; el paso de una página del sitio al juego, y desde cuál; en la página de inicio, la ronda de prueba terminada, ganada o no, con el número de gestos probados, y cada respuesta a la prueba de valores, acertada o no); tu navegador, tu sistema, el tipo de dispositivo, el tamaño de pantalla, el idioma y el país.',
  count3:
    '<b>Lo que nunca se cuenta:</b> los nombres, el código de una sala, el detalle de las reglas, tus jugadas o tus cartas, tu dirección IP (da el país y luego se olvida), ni nada que pueda seguirte de un sitio a otro. No se instala ninguna cookie. La versión para la red local no cuenta nada.',
  count5:
    '<b>Estadísticas del juego.</b> El juego en línea también envía al servidor de Tamalou, en Cloudflare, un breve informe anónimo cuando una partida empieza o termina, cuando se crea una sala o alguien se une a ella, y cuando se comparte un reto o se abre un enlace de reto: el modo, el número de jugadores, de personas y de bots, el nivel de los bots, el preajuste y si se han cambiado reglas, si se trata de la Partida del día o del reto de un amigo, lo que se comparte (un resultado, un amigo retado, una puntuación devuelta), si ya habías jugado el reparto de un enlace de reto, el número de rondas, la duración en minutos, si has ganado una partida en solitario, la forma de entrar en una sala (código QR, enlace o código escrito) y cómo está configurado tu dispositivo (idioma, tipo de dispositivo, orientación, tipo de conexión, juego instalado o no, sonido, vibraciones, disposición de la mano, presentación de la carta robada, ritmo de los bots, velocidad de las cartas). El servidor solo añade el día y la hora, al minuto. Una partida lleva un número al azar solo para ella, que une su inicio y su final: dos partidas de un mismo dispositivo tienen números sin relación. Para saber cuántos dispositivos vuelven a jugar, un informe lleva también un número que tu dispositivo ha sorteado y guarda: no dice nada de ti, solo sirve para estas estadísticas, se sustituye por uno nuevo al cabo de 13 meses, y se detiene y se borra cuando desactivas «Reconocer este dispositivo» en los ajustes del juego. Ni nombre, ni código de sala, ni dirección IP. Solo el editor las lee, en cifras globales, para mejorar el juego; se borran al cabo de 13 meses. La misma elección las detiene: no se envía nada cuando el contador está desactivado más abajo, o cuando tu navegador pide no ser rastreado. Una partida en GitHub Pages o en la red local no envía nada.',
  count4:
    'El contador ni siquiera se carga cuando tu navegador envía <i>Do Not Track</i> o <i>Global Privacy Control</i>, o cuando lo desactivas más abajo; esta elección se guarda en este navegador.',
  countOn: 'Tus visitas se cuentan, de forma anónima, en este navegador.',
  countOff: 'Tus visitas no se cuentan en este navegador.',
  countSignal: 'Tu navegador pide no ser rastreado: tus visitas no se cuentan.',
  countNone: 'Esta copia de Tamalou no cuenta las visitas.',
  countStop: 'Dejar de contar mis visitas',
  countResume: 'Volver a contar mis visitas',

  cookiesTitle: 'Cookies',
  cookies1:
    'Tamalou no instala ninguna cookie a sus jugadores, así que no hay aviso de consentimiento: no hay nada que aceptar. Solo la página de administración del editor instala una, para su propia sesión.',

  logsTitle: 'Alojamiento y abusos',
  logs1:
    'Como todo proveedor de alojamiento, Cloudflare (y GitHub para la copia) trata tu dirección IP para servir las páginas y proteger el sitio: consulta la <a href="https://www.cloudflare.com/privacypolicy/">política de privacidad de Cloudflare</a>. Tamalou la usa para limitar el número de salas que una misma dirección puede crear y de llamadas que puede hacer al perfil de clasificatoria por minuto, sin guardarla. Cloudflare conserva durante unos días registros técnicos de las llamadas al servidor, que el editor consulta para corregir errores.',

  rightsTitle: 'Tus derechos',
  rights1:
    'El RGPD te permite solicitar el acceso a los datos que te conciernen o su supresión. Tamalou no guarda ninguno que te identifique por tu nombre: tus ajustes están en tu dispositivo, una sala en línea se borra sola, las estadísticas del juego son anónimas, y tu perfil de clasificatoria, si creas uno, no lleva ni tu nombre ni tu correo: lo descargas y lo borras tú mismo desde la pantalla Clasificatoria. Para cualquier pregunta o solicitud, escribe a {email}; también puedes presentar una reclamación ante la <a href="https://www.cnil.fr">CNIL</a>, la autoridad francesa de protección de datos.',

  licenceTitle: 'Licencia',
  licence1:
    'Tamalou es software libre: su <a href="{source}">código fuente</a> se publica bajo <a href="{license}">licencia MIT</a>. El Tamalou es un juego de cartas tradicional; sus reglas no pertenecen a nadie.',

  liabTitle: 'Responsabilidad',
  liab1:
    'Tamalou se ofrece tal cual, de buena fe, sin garantía de ningún tipo. Los enlaces a otros sitios se dan por comodidad; su contenido les pertenece. ¿Algo de aquí vulnera alguno de tus derechos? Escribe a {email} y se corregirá.',
};

export default es;
