import type { LegalText } from './fr.ts';

/** The legal notice in German (fr.ts is the source; the French version prevails). */
const de: LegalText = {
  title: 'Impressum und Datenschutz',
  description:
    'Wer Tamalou herausgibt, wer es hostet und was das Spiel über dich weiß: fast nichts. Kein Konto, kein Cookie, eine anonyme Reichweitenmessung.',
  intro:
    'Wer Tamalou herausgibt, wer es hostet und was das Spiel über dich weiß: fast nichts. Kein Konto, kein Cookie, keine Werbung.',
  updated: 'Zuletzt aktualisiert am 30. November 2026.',
  tocAria: 'Auf dieser Seite',
  translated: 'Diese Übersetzung dient nur der Information; maßgeblich ist die französische Fassung.',

  pubTitle: 'Herausgeber',
  pub1: 'Tamalou wird von <b>Steeve Pommier</b> als Privatperson und nicht kommerziell herausgegeben: Es ist kostenlos, ohne Werbung und verkauft nichts.',
  pubContact: 'Kontakt: {email}',
  pub2: 'Da der Herausgeber nicht beruflich handelt, sind die vom französischen Gesetz vorgeschriebenen Angaben zu seiner Identität (Loi pour la confiance dans l’économie numérique, Art. 6-III) beim unten genannten Hoster hinterlegt.',

  hostTitle: 'Hosting',
  host1:
    '<b>tamalou.steevepommier.com</b> läuft auf Cloudflare Workers, wo auch die Online-Spielräume laufen: Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, Vereinigte Staaten, <a href="https://www.cloudflare.com">cloudflare.com</a>.',
  host2:
    'Eine Kopie ohne Online-Spiel wird von GitHub Pages unter der Adresse <b>costardrouge.github.io/tamalou</b> ausgeliefert: GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, Vereinigte Staaten, <a href="https://github.com">github.com</a>.',
  host3:
    'Die Version für das lokale Netz läuft auf dem Computer der Person, die sie startet, bei ihr zu Hause: Nichts davon geht an den Herausgeber. Die Reichweitenmessung läuft auf einem Server des Herausgebers (siehe Datenschutz).',

  privTitle: 'Datenschutz',
  privShort:
    'Kurz gesagt: Tamalou weiß nicht, wer du bist, und will es auch nicht wissen. Kein Konto, kein Cookie, keine Werbung.',

  deviceTitle: 'Auf deinem Gerät',
  device1:
    'Ein Spiel allein oder zu mehreren an einem Gerät läuft vollständig in deinem Browser: Nichts wird gesendet. Das Spiel speichert im lokalen Speicher deines Browsers, nur auf diesem Gerät: die Sprache, Töne und Vibration, das Aussehen deiner Karten und deine letzten Spieleinstellungen (Modus, Vornamen, Anzahl und Stärke der Bots, Regeln), um sie beim nächsten Mal vorzuschlagen, sowie deinen Vornamen und deinen Avatar (eine Farbe und ein Symbol), damit du sie nicht neu wählen musst; trittst du einem Raum bei, werden dein Vorname und dein Avatar den anderen Spielern dieses Raums gezeigt; die Liste deiner auf diesem Gerät beendeten Spiele (Datum, Modus, Vornamen der anderen Spieler, dein Platz, deine Punkte, deine Tamalou-Rufe und, bei einem Solospiel oder einer Herausforderung, die Kartenverteilung, die Folge deiner Züge ohne die Karten und der Tag eines Spiels des Tages) für „Meine Spiele“, die du in einer Datei sichern und wiederherstellen kannst; wenn du einen Freund herausforderst, enthält der Link, den du schickst, die Kartenverteilung, deinen Vornamen, deinen Avatar und dein Ergebnis und läuft über keinen Server von Tamalou; die Lektionen von „Lernen“, die du geschafft hast, und ob sie dir schon vorgeschlagen wurden; deinen Fortschritt auf der „Reise“ (die in jeder Etappe gewonnenen Sterne, die Tage, an denen du eine Etappe gespielt hast, für deine Serie, die Karteneffekte, die du schon genutzt hast, bevor sie zu Belohnungen wurden, und die freigeschalteten Erfolge mit ihrem Datum), mit „Meine Spiele“ gesichert wie die Lektionen; wenn du online spielst, ein Token pro Raum für einen Tag, um nach einer Unterbrechung deinen Platz wieder einzunehmen; wenn du ein Wertungsprofil erstellst, dessen geheimen Code (weiter unten); und die zufällig gezogene Nummer der Spielstatistik (weiter unten), solange „Dieses Gerät wiedererkennen“ in den Einstellungen eingeschaltet ist.',
  device2:
    'Beim Öffnen legt das Spiel außerdem seine eigenen Dateien im Cache des Browsers ab, damit es offline funktioniert: Dateien, nie deine Daten. Um alles zu löschen, lösche die Daten dieser Website in den Einstellungen deines Browsers.',

  roomsTitle: 'Online-Räume',
  rooms1:
    'In einem Online-Raum gehen der Vorname, den du eingibst, und deine Züge über den Server, der sie den anderen Spielern des Raums zeigt (jeder sieht nur, was die Regeln ihn sehen lassen). Nichts wird auf eine Festplatte geschrieben: Der Raum lebt im Arbeitsspeicher und verschwindet nach zwei Stunden ohne Aktivität oder wenn bei einem beendeten Spiel niemand mehr da ist. Jeder, der den Code oder den Link eines Raums hat, kann beitreten oder zuschauen: Schreib nichts Persönliches in deinen Vornamen.',

  rankedTitle: 'Wertungsprofil',
  ranked1:
    'Der gewertete Modus, nur online, ist der einzige, in dem der Server von Tamalou etwas über einen Spieler speichert, und nur, wenn du ein Wertungsprofil erstellst. Dein Gerät zieht dann zufällig einen geheimen Code aus 25 Zeichen, den es in seinem lokalen Speicher behält (und in der Datei „Sichern“ von „Meine Spiele“); der Server speichert davon nur einen Fingerabdruck, aus dem sich der Code nicht zurückgewinnen lässt. Er speichert außerdem einen ausgelosten Namen (den einzigen, den Spieler sehen, die du nicht kennst, nie deinen Vornamen), deinen Avatar, deine Stufe, die Anzahl deiner gewerteten Spiele und drei Daten: die Erstellung des Profils, deinen letzten Besuch und dein letztes gewertetes Spiel. Für jedes gewertete Spiel speichert er dessen Datum, die Stärke der Bots, deinen Platz und deine Stufe davor und danach. In der Rangliste sehen die anderen gewerteten Spieler deinen ausgelosten Namen, deinen Avatar, deinen Platz und deine Stufe, sonst nichts. Keine E-Mail, kein Passwort, keine IP-Adresse.',
  ranked2:
    'Dieses Profil dient der Rangliste, um die du mit seiner Erstellung bittest; es ist weder mit der Spielstatistik noch mit der Reichweitenmessung verknüpft. Es wird 13 Monate nach deinem letzten gewerteten Spiel gelöscht (oder nach seiner Erstellung, wenn du nie eines gespielt hast), ein Spiel 13 Monate, nachdem es gespielt wurde, oder sofort, wenn du im Bildschirm „Gewertet“ auf „Mein Profil löschen“ tippst, wo „Meine Daten“ auch alles herunterlädt, was der Server über dich speichert. Es sind die einzigen Daten von Tamalou, die nicht verloren gehen sollen: Der Herausgeber lädt jede Woche eine Sicherungskopie herunter, die höchstens 13 Monate außerhalb von Cloudflare aufbewahrt wird. Wer deinen Code hat, hat dein Profil: Gib ihn niemandem.',

  countTitle: 'Reichweitenmessung',
  count1:
    'Besuche werden mit <a href="https://umami.is">Umami</a> gezählt, selbst gehostet auf einem Server des Herausgebers unter <code>insight.steevepommier.com</code>: Kein Dritter erhält die Daten, und nichts dient der Werbung.',
  count2:
    '<b>Was gezählt wird:</b> die aufgerufenen Seiten (die Startseite, die Regeln, dieses Impressum, der Startbildschirm des Spiels, ein Spiel, eine Lektion, ein Online-Raum, ohne seinen Code); die Website, von der du kommst; einige anonyme Ereignisse (ein gestartetes Spiel, mit seinem Modus, der Anzahl und Stärke der Bots, der Vorlage und ob Regeln geändert wurden; ein beendetes Spiel und seine Anzahl an Runden; ein erstellter Raum; geteilte Regeln und auf welchem Weg; eine Installation; eine geschaffte Lektion, mit ihrem Namen; der Wechsel von einer Seite der Website ins Spiel, und von welcher; auf der Startseite die beendete Proberunde, gewonnen oder nicht, mit der Anzahl der ausprobierten Gesten, und jede Antwort im Wertetest, richtig oder nicht); dein Browser, dein System, die Geräteart, die Bildschirmgröße, die Sprache und das Land.',
  count3:
    '<b>Was nie gezählt wird:</b> die Vornamen, der Code eines Raums, die Einzelheiten der Regeln, deine Züge oder deine Karten, deine IP-Adresse (sie ergibt das Land und wird dann vergessen) oder irgendetwas, das dich von einer Website zur nächsten verfolgen könnte. Es wird kein Cookie gesetzt. Die Version für das lokale Netz zählt nichts.',
  count5:
    '<b>Spielstatistik.</b> Das Online-Spiel sendet außerdem einen kurzen anonymen Bericht an den Server von Tamalou bei Cloudflare, wenn ein Spiel beginnt oder endet, wenn ein Raum erstellt oder betreten wird und wenn eine Herausforderung geteilt oder ein Herausforderungslink geöffnet wird: den Modus, die Anzahl der Spieler, Menschen und Bots, die Stärke der Bots, die Vorlage und ob Regeln geändert wurden, ob es sich um das Spiel des Tages oder die Herausforderung eines Freundes handelt, was geteilt wird (ein Ergebnis, ein herausgeforderter Freund, ein zurückgeschicktes Ergebnis), ob du die Kartenverteilung eines Herausforderungslinks schon gespielt hattest, die Anzahl der Runden, die Dauer in Minuten, ob du ein Spiel allein gewonnen hast, die Art, einen Raum zu betreten (QR-Code, Link oder eingetippter Code), und wie dein Gerät eingestellt ist (Sprache, Geräteart, Ausrichtung, Verbindungsart, Spiel installiert oder nicht, Ton, Vibration, Anordnung der Hand, Anzeige der gezogenen Karte, Tempo der Bots, Kartentempo). Der Server fügt nur Tag und Uhrzeit hinzu, auf die Minute genau. Ein Spiel trägt eine Nummer, die nur für dieses Spiel zufällig gezogen wird und seinen Anfang mit seinem Ende verbindet: Zwei Spiele desselben Geräts haben Nummern ohne Zusammenhang. Um zu wissen, wie viele Geräte wieder spielen, trägt ein Bericht außerdem eine Nummer, die dein Gerät zufällig gezogen hat und behält: Sie sagt nichts über dich, dient nur dieser Statistik, wird nach 13 Monaten durch eine neue ersetzt und wird nicht mehr verwendet und gelöscht, wenn du „Dieses Gerät wiedererkennen“ in den Einstellungen des Spiels ausschaltest. Kein Vorname, kein Raumcode, keine IP-Adresse. Nur der Herausgeber liest diese Berichte, als Gesamtzahlen, um das Spiel zu verbessern; sie werden nach 13 Monaten gelöscht. Dieselbe Wahl stoppt sie: Nichts wird gesendet, wenn der Zähler unten ausgeschaltet ist oder dein Browser darum bittet, nicht verfolgt zu werden. Ein Spiel auf GitHub Pages oder im lokalen Netz sendet nichts.',
  count4:
    'Der Zähler wird gar nicht erst geladen, wenn dein Browser <i>Do Not Track</i> oder <i>Global Privacy Control</i> sendet oder wenn du ihn unten ausschaltest; diese Wahl wird in diesem Browser gespeichert.',
  countOn: 'Deine Besuche werden in diesem Browser anonym gezählt.',
  countOff: 'Deine Besuche werden in diesem Browser nicht gezählt.',
  countSignal: 'Dein Browser bittet darum, nicht verfolgt zu werden: Deine Besuche werden nicht gezählt.',
  countNone: 'Diese Kopie von Tamalou zählt keine Besuche.',
  countStop: 'Meine Besuche nicht mehr zählen',
  countResume: 'Meine Besuche wieder zählen',

  cookiesTitle: 'Cookies',
  cookies1:
    'Tamalou setzt bei seinen Spielern kein Cookie, also gibt es auch kein Einwilligungsbanner: Es gibt nichts zu akzeptieren. Nur die Verwaltungsseite des Herausgebers setzt eines, für ihre eigene Sitzung.',

  logsTitle: 'Hosting und Missbrauch',
  logs1:
    'Wie jeder Hoster verarbeitet Cloudflare (und GitHub für die Kopie) deine IP-Adresse, um die Seiten auszuliefern und die Website zu schützen: siehe die <a href="https://www.cloudflare.com/privacypolicy/">Datenschutzerklärung von Cloudflare</a>. Tamalou nutzt sie, ohne sie zu speichern, um zu begrenzen, wie viele Räume dieselbe Adresse erstellen und wie viele Aufrufe an das Wertungsprofil sie pro Minute machen kann. Cloudflare bewahrt einige Tage lang technische Protokolle der Aufrufe an den Server auf, die der Herausgeber einsieht, um Fehler zu beheben.',

  rightsTitle: 'Deine Rechte',
  rights1:
    'Die DSGVO erlaubt dir, Auskunft über die Daten zu verlangen, die dich betreffen, oder ihre Löschung. Tamalou speichert keine, die dich namentlich nennen: Deine Einstellungen sind auf deinem Gerät, ein Online-Raum löscht sich von selbst, die Spielstatistik ist anonym, und dein Wertungsprofil, falls du eines erstellst, trägt weder deinen Vornamen noch deine E-Mail: Du lädst es selbst im Bildschirm „Gewertet“ herunter und löschst es dort. Für alle Fragen oder Anliegen schreib an {email}; du kannst dich auch mit einer Beschwerde an die <a href="https://www.cnil.fr">CNIL</a> wenden, die französische Datenschutzbehörde.',

  licenceTitle: 'Lizenz',
  licence1:
    'Tamalou ist freie Software: Sein <a href="{source}">Quellcode</a> ist unter der <a href="{license}">MIT-Lizenz</a> veröffentlicht. Tamalou ist ein traditionelles Kartenspiel; seine Regeln gehören niemandem.',

  liabTitle: 'Haftung',
  liab1:
    'Tamalou wird so bereitgestellt, wie es ist, in gutem Glauben und ohne jegliche Gewährleistung. Links zu anderen Websites dienen der Bequemlichkeit; ihr Inhalt gehört ihnen. Verletzt etwas hier eines deiner Rechte? Schreib an {email}, und es wird korrigiert.',
};

export default de;
