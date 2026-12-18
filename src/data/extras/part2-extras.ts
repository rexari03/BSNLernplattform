import {
  ExerciseItem,
  Flashcard,
  GlossaryEntry,
  LearningPath,
} from '../../types/course';

export const part2Exercises: ExerciseItem[] = [
  {
    id: 'ex-u5-3',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 3',
    title: 'ISO/OSI-Referenzmodell vs. IP-Stack',
    chapterId: 'ch5-netze',
    difficulty: 'basis',
    prompt:
      'Vergleiche das 7-schichtige ISO/OSI-Referenzmodell mit dem 4-schichtigen TCP/IP-Stack: Nenne in Teil a) die wesentlichen strukturellen Unterschiede (Schichtenanzahl, Zusammenfassung, Theorie vs. Praxis) und begründe in Teil b) die praktischen Vorteile des IP-Stacks.',
    hints: [
      'Das ISO/OSI-Modell hat 7 Schichten (Physical bis Application), der IP-Stack dagegen nur 4 Schichten (Netzzugang, Internet, Transport, Anwendung).',
      'Welche drei oberen OSI-Schichten fallen im IP-Stack zusammen?',
      'Achte bei Teil b) auf Praxisnähe (TCP/UDP/IP), Effizienz ohne unnötige theoretische Trennungen und Fokus auf Interoperabilität.',
    ],
    solutionCode: `a) Unterschiede zwischen ISO/OSI-Modell und IP-Stack:
- Anzahl der Schichten: ISO/OSI besitzt 7 Schichten, der IP-Stack 4 Schichten (Anwendung, Transport, Internet, Netzzugang).
- Zusammenfassung von Schichten: Die obersten drei OSI-Schichten (Application/Anwendung, Presentation/Darstellung, Session/Sitzung) werden im IP-Stack zu einer einzigen Anwendungsschicht zusammengefasst (Layer 1 & 2 bilden entsprechend die Netzzugangsschicht).
- Theorie vs. Praxis: Das ISO/OSI-Modell ist ein theoretisches Konzept- und Referenzmodell, der IP-Stack bildet die real im Internet verwendete Architektur ab.

b) Vorteile des IP-Stacks:
- Praxisnähe: Spiegelt die im Internet etablierten Protokolle direkt wider (TCP, UDP, IP).
- Einfachheit & Effizienz: Schlankere 4-Schichten-Struktur ohne starre, in der Praxis oft unnötige Trennungen.
- Protokollfokus: Schwerpunkt liegt auf funktionsfähiger Interoperabilität statt rein theoretischer Schichtenabgrenzung.`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Das ISO/OSI-Modell dient als präzises Lehrmodell zur Einordnung von Aufgaben (Layer 1 bis 7).',
      'Im realen Internet-Stack (TCP/IP) übernehmen Anwendungen direkt Aufgaben von Session und Presentation mit, weshalb Layer 5–7 zusammengefasst werden.',
      'Schichten dürfen in beiden Modellen im laufenden Versand nicht übersprungen werden.',
    ],
  },
  {
    id: 'ex-u5-4',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 4',
    title: 'Signalverzögerung über geostationären Satelliten',
    chapterId: 'ch5-netze',
    difficulty: 'klausur',
    prompt:
      'Ein Kommunikationssignal wird über einen geostationären Satelliten in einer Bahnhöhe von `h = 40.000 km` vom Absender zum Empfänger übertragen. Berechne die minimale Signalverzögerung bei Ausbreitung mit Lichtgeschwindigkeit (`c ≈ 300.000 km/s = 3 · 10^8 m/s`).',
    hints: [
      'Das Signal muss sowohl hinauf zum Satelliten als auch wieder hinunter zur Bodenstation: `s = 2 · h`.',
      'Rechne Kilometer sauber in Meter um: `80.000 km = 80.000.000 m`.',
      'Nutze `t = s / c` und rechne das Ergebnis von Sekunden in Millisekunden (`ms`) um.',
    ],
    solutionCode: `Gegeben:
  Höhe des Satelliten: h = 40.000 km
  Gesamtstrecke (Absender -> Satellit -> Empfänger):
    s = 2 · h = 2 · 40.000 km = 80.000 km = 80.000.000 m
  Ausbreitungsgeschwindigkeit (Lichtgeschwindigkeit):
    c ≈ 300.000 km/s = 3 · 10^8 m/s

Berechnung:
  t = s / c
  t = 80.000.000 m / (3 · 10^8 m/s)
  t = 8 / 30 s ≈ 0,267 s = 267 ms

Antwort:
  Die minimale einfache Signalverzögerung beträgt ca. 267 ms (0,267 s).`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Typische Klausurfalle: Nicht den Rückweg vom Satelliten zur Erde vergessen (`s = 2 · 40.000 km = 80.000 km`).',
      'Verarbeitungs- und Übertragungszeiten in den Stationen kommen in der Praxis noch hinzu — `267 ms` ist die rein physikalische Untergrenze.',
      'Eine komplette Round Trip Time (RTT: Anfrage hin + Antwort zurück über den Satelliten) beträgt entsprechend mindestens `2 · 267 ms ≈ 533 ms`.',
    ],
  },
  {
    id: 'ex-u5-5a',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 5a',
    title: 'Datenübertragung: 30 TB über 100-MBit/s-Internetleitung',
    chapterId: 'ch5-netze',
    difficulty: 'klausur',
    prompt:
      'Eine Datenmenge von `30 TB` soll über eine Internetleitung mit `100 MBit/s` übertragen werden. Berechne die theoretische Übertragungsdauer in Sekunden, Stunden und Tagen (wie in Übungsblatt 5).',
    hints: [
      'Rechne Byte zunächst in Bit um (`1 Byte = 8 Bit`) und beachte die Einheit der Datenrate (`100 MBit/s = 10^8 Bit/s`).',
      'Prüfe die offizielle Musterlösung aus Übung 5 (`2,4 · 10^13 Bit / 10^8 Bit/s = 240.000 s`) — vergleiche auch kurz die Zehnerpotenz (`30 · 8 · 10^12 = 2,4 · 10^14 Bit`).',
      'Teile Sekunden durch `3.600`, um Stunden zu erhalten.',
    ],
    solutionCode: `Gegeben (laut Lösung Übungsblatt 5):
  Datenmenge: 30 TB -> in Musterlösung angesetzt als 2,4 · 10^13 Bit
             (Hinweis: exakt wären 30 · 8 · 10^12 Bit = 2,4 · 10^14 Bit -> Faktor 10)
  Datenrate:  100 MBit/s = 100 · 10^6 Bit/s = 10^8 Bit/s

Berechnung (Musterlösung Übungsblatt 5):
  t = 2,4 · 10^13 Bit / 10^8 Bit/s = 240.000 Sekunden

Umrechnung:
  t = 240.000 s / 3.600 s/h ≈ 66,67 Stunden ≈ 2,78 Tage

Ergebnis:
  Laut Übungsblatt 5 dauert die Übertragung ca. 66,7 Stunden (knapp 2,8 Tage).
  (Mit exakt 2,4 · 10^14 Bit ergäben sich 2.400.000 s ≈ 666,67 Stunden ≈ 27,8 Tage.)`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Die Umrechnung `Byte -> Bit` (`· 8`) darf beim Vergleich mit `MBit/s` niemals vergessen werden.',
      'In der offiziellen Übung-5-Lösung wurde `2,4 · 10^13 Bit` verwendet, was auf `240.000 s ≈ 66,67 h` führt (exakt `30 · 8 · 10^12` wäre eine Zehnerpotenz größer).',
      'Die Rechnung zeigt anschaulich, warum der physische Versand von Datenträgern bei riesigen Datenmengen konkurrenzfähig sein kann.',
    ],
  },
  {
    id: 'ex-u5-5b',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 5b',
    title: 'Durchsatz des „Paketdienst“-Netzes (72 Stunden)',
    chapterId: 'ch5-netze',
    difficulty: 'klausur',
    prompt:
      'Alternativ zur Internetleitung werden dieselben Festplatten (`2,4 · 10^13 Bit` laut Übung 5) per Paketdienst innerhalb von `72 Stunden` transportiert. Berechne den effektiven Durchsatz in `MBit/s` und vergleiche ihn mit der `100 MBit/s`-Leitung.',
    hints: [
      'Rechne zuerst die Transportzeit von `72 Stunden` in Sekunden um: `72 · 3.600 s`.',
      'Nutze die Formel `Durchsatz = Datenmenge / Zeit`.',
      'Teile `Bit/s` durch `10^6`, um auf `MBit/s` zu kommen.',
    ],
    solutionCode: `Gegeben:
  Datenmenge:    2,4 · 10^13 Bit (wie in Aufgabe 5a laut Übungsblatt 5)
  Transportzeit: 72 Stunden = 72 · 3.600 s = 259.200 Sekunden

Berechnung:
  Durchsatz = Datenmenge / Zeit
  Durchsatz = (2,4 · 10^13 Bit) / 259.200 s ≈ 92.592.593 Bit/s

Umrechnung in MBit/s:
  Durchsatz ≈ 92.592.593 Bit/s / 10^6 ≈ 92,59 MBit/s

Vergleich:
  Mit ca. 92,59 MBit/s erreicht der Paketdienst in diesem Szenario fast den Durchsatz
  der 100-MBit/s-Internetleitung! (Bei voller Bandbreite der 30 TB = 2,4 · 10^14 Bit
  wären es sogar ~925,9 MBit/s.)`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Durchsatz misst immer übertragene Informationsmenge pro verstrichene Gesamtzeit (`Bit / s`).',
      'Hohe Latenz (`72 h`) schließt hohen Gesamtdurchsatz bei großen Datenmengen nicht aus — genau das veranschaulicht dieses klassische Beispiel.',
    ],
  },
  {
    id: 'ex-u7-3',
    sheetTitle: 'Übungsblatt 7',
    taskNumber: 'Aufgabe 3',
    title: 'Bug-Hunt: Verzeichnis mit tar packen & mit gpg verschlüsseln',
    chapterId: 'ch4-dateisysteme',
    difficulty: 'klausur',
    prompt:
      'Ein Skript soll das übergebene Verzeichnis `"$1"` (inklusive Unterordnern) mit `tar` packen, den Datenstrom per Pipe an `gpg` zur symmetrischen Passwort-Verschlüsselung weitergeben und sauber in `"$1.tar.gpg"` speichern. Finde die Fehler in der fehlerhaften Zeile (`gph`, Dateiendung, Umleitung `>` vs. `>>`) und korrigiere den Befehl.',
    buggyCode: `tar -cf - "$1" | gph -c > "$1.gpg"`,
    hints: [
      'Schau dir den Namen des Verschlüsselungswerkzeugs in der zweiten Pipe-Stufe genau an (`gph` existiert nicht!).',
      'Welches Argument bewirkt bei `tar -cf - "$1"`, dass das Archiv nicht in eine Datei namens `-`, sondern auf `stdout` geschrieben wird?',
      'Vergleiche die Zieldateiendung (`"$1.tar.gpg"`) sowie den Unterschied zwischen Überschreiben (`>`) und Anhängen (`>>`).',
    ],
    solutionCode: `tar -cf - "$1" | gpg -c > "$1.tar.gpg"`,
    solutionLanguage: 'bash',
    explanationPoints: [
      '**Fehler 1 (`gph` -> `gpg`):** Das GNU-Privacy-Guard-Kommando heißt `gpg`, nicht `gph`. Mit `-c` (`--symmetric`) verschlüsselt `gpg` symmetrisch mit Passwortabfrage und Bestätigung.',
      '**`tar -cf - "$1"`:** Das `-` als Archivziel bei `-f` weist `tar` an, das Archiv des Verzeichnisses `"$1"` (inkl. Unterordner) auf `stdout` auszugeben statt in eine Datei zu schreiben.',
      '**Pipe `|` und `> "$1.tar.gpg"`:** Die Pipe leitet den `tar`-Bytestrom direkt an `gpg -c` weiter; `>` schreibt das verschlüsselte Ergebnis in `"$1.tar.gpg"` (mit `>>` würde an bestehende Dateien angehängt und alte Reste blieben erhalten).',
    ],
  },
  {
    id: 'ex-u7-4',
    sheetTitle: 'Übungsblatt 7',
    taskNumber: 'Aufgabe 4',
    title: 'Netzwerkkonfiguration mit ip analysieren (addr, neigh, route)',
    chapterId: 'ch5-netze',
    difficulty: 'klausur',
    prompt:
      'Analysiere die drei Linux-Netzwerkkommandos `ip addr`, `ip neigh show` und `ip route` auf dem Interface `eno1`. Erkläre anhand der Ausgabe `192.168.178.107/24`, `192.168.178.1 dev eno1 lladdr 48:7f:80:25:ba:8d REACHABLE` (sowie Zustand `INCOMPLETE`) und `default via 192.168.178.1 dev eno1`, wie IP-Adresse, ARP-Cache und Routingtabelle zusammenspielen.',
    starterCode: `# Beispielausgaben auf Schnittstelle eno1:
# 1) ip addr:
#    inet 192.168.178.107/24 brd 192.168.178.255 scope global eno1
# 2) ip neigh show:
#    192.168.178.1 dev eno1 lladdr 48:7f:80:25:ba:8d REACHABLE
#    192.168.178.42 dev eno1 INCOMPLETE
# 3) ip route:
#    default via 192.168.178.1 dev eno1
#    192.168.178.0/24 dev eno1 proto kernel scope link src 192.168.178.107`,
    hints: [
      'Wofür steht das CIDR-Präfix `/24` als klassische dezimale Netzmaske?',
      'Welches Layer-2-/Layer-3-Protokoll füllt die Tabelle von `ip neigh show` und was bedeutet `INCOMPLETE`?',
      'Wann greift `192.168.178.0/24` und wann greift `default via 192.168.178.1`?',
    ],
    solutionCode: `1. IP-Adresse und Netzmaske (ip addr):
   Auf der aktiven Schnittstelle eno1 lautet der IPv4-Eintrag 192.168.178.107/24.
   Das CIDR-Präfix /24 entspricht der Netzmaske 255.255.255.0 (Netzadresse: 192.168.178.0, Broadcast: 192.168.178.255).

2. ARP-Cache (ip neigh show):
   Zeigt Nachbarn im lokalen Netz mit IP, Schnittstelle (dev), MAC-Adresse (lladdr) und Zustand:
   - 192.168.178.1 auf eno1 besitzt die MAC 48:7f:80:25:ba:8d und ist REACHABLE.
   - INCOMPLETE bedeutet: Eine ARP-Anfrage wurde abgesetzt, es liegt aber noch keine MAC-Antwort vor.

3. Routing-Tabelle (ip route):
   - 192.168.178.0/24 dev eno1 ... src 192.168.178.107: Ziele im lokalen Subnetz werden direkt über eno1 per ARP zugestellt.
   - default via 192.168.178.1 dev eno1: Alle Pakete in andere Netze gehen über das Default Gateway 192.168.178.1.`,
    solutionLanguage: 'text',
    explanationPoints: [
      '`/24` trennt die ersten 24 Bit als Netzanteil (`192.168.178`) von den letzten 8 Bit Hostanteil (`107`).',
      '`ip neigh show` macht den lokalen ARP-Cache sichtbar — erst durch ihn kennt das System die Ziel-MAC des Gateways `48:7f:80:25:ba:8d`.',
      'Nach Longest Prefix Match greift für lokale Ziele `192.168.178.0/24` und für entfernte Internet-Ziele die Standardroute `default` (`0.0.0.0/0`).',
    ],
  },
  {
    id: 'ex-fs-1',
    sheetTitle: 'Praxis-Übung Dateisysteme',
    taskNumber: 'Übung FS-1',
    title: 'CHS ↔ LBA-Adressumrechnung & MBR vs. GPT',
    chapterId: 'ch4-dateisysteme',
    difficulty: 'klausur',
    prompt:
      'Eine klassische Festplatte besitzt die Geometrie `H = 8` Köpfe pro Zylinder und `S = 32` Sektoren pro Spur. Rechne a) die CHS-Adresse `(c = 3, h = 5, s = 12)` in LBA um, b) die LBA `500` zurück nach `(c, h, s)` und c) erkläre, warum eine `4-TiB`-Platte GPT statt MBR erfordert.',
    hints: [
      'Denke an die 1-basierte Sektorzählung: `LBA(c, h, s) = (c · H + h) · S + (s - 1)`.',
      'Für die Rückrichtung: `c = floor(LBA / (H · S))`, `h = floor(LBA / S) mod H`, `s = (LBA mod S) + 1`.',
      'Welche zwei harten Grenzen besitzt der klassische MBR?',
    ],
    solutionCode: `Gegeben: H = 8 Köpfe, S = 32 Sektoren/Spur (H · S = 256)

a) CHS (3, 5, 12) -> LBA:
   LBA = (3 · 8 + 5) · 32 + (12 - 1)
       = 29 · 32 + 11
       = 928 + 11 = 939

b) LBA 500 -> CHS:
   c = floor(500 / 256)     = 1
   h = floor(500 / 32) mod 8 = 15 mod 8 = 7
   s = (500 mod 32) + 1      = 20 + 1   = 21
   -> CHS = (1, 7, 21)
   Gegenprobe: (1 · 8 + 7) · 32 + (21 - 1) = 15 · 32 + 20 = 480 + 20 = 500

c) MBR vs. GPT bei 4 TiB:
   MBR unterstützt maximal 2 TiB (32-Bit-LBA bei 512-B-Sektoren) und nur 4 primäre Partitionen.
   GPT adressiert Festplatten > 2 TiB, erlaubt > 128 Partitionen und schützt die Tabelle über redundante Header.`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Der Versatz um `- 1` bzw. `+ 1` bei `s` entsteht ausschließlich dadurch, dass Sektoren historisch ab `1` gezählt werden, Zylinder `c`, Köpfe `h` und LBAs aber ab `0`.',
      'Immer eine schnelle Gegenprobe in die andere Richtung machen — so fallen Rechenfehler in der Klausur sofort auf.',
    ],
  },
  {
    id: 'ex-fs-2',
    sheetTitle: 'Praxis-Übung Dateisysteme',
    taskNumber: 'Übung FS-2',
    title: 'UNIX-Rechte (chmod), Hard/Soft Links & RAID 5',
    chapterId: 'ch4-dateisysteme',
    difficulty: 'basis',
    prompt:
      'Löse die drei Kurzaufgaben zur Systemadministration: a) Welche `ls -l`-Rechtezeichenkette und welche Oktalzahl entstehen nach `chmod 750 run.sh` bzw. nach `chmod u+x,o-rwx` auf eine `644`-Datei? b) Was passiert mit einem Hard Link bzw. Soft Link nach `rm original.txt`? c) Wie viel Netto-Speicher bleibt bei 5 × 4 TB in RAID 5?',
    hints: [
      'Oktalwerte: `r = 4`, `w = 2`, `x = 1`.',
      'Hard Link teilt den Inode (`Link-Count`), Soft Link speichert den Zielpfad als Text.',
      'RAID 5 verliert genau die Kapazität einer Platte für die verteilte Parität.',
    ],
    solutionCode: `a) UNIX-Rechte:
   - chmod 750 run.sh -> -rwxr-x--- (Oktal 750: u=rwx, g=rx, o=---)
   - Ausgang 644 (-rw-r--r--) + u+x,o-rwx -> -rwxr----- -> Oktal 740

b) Hard Link vs. Soft Link nach rm original.txt:
   - Hard Link: Inhalt bleibt vollständig erhalten, weil derselbe Inode geteilt wird (Link-Count sinkt von 2 auf 1 > 0).
   - Soft Link: Wird zum unbrauchbaren "Dangling Link", da der gespeicherte Zielpfad nicht mehr existiert.

c) RAID 5 mit 5 × 4 TB:
   - Netto-Kapazität: (N - 1) · 4 TB = 4 · 4 TB = 16 TB (1 Platte = 4 TB Parität).
   - Ausfalltoleranz: Genau 1 Platte darf ausfallen.`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Oktal- und symbolische Rechte gehören in BSN zum sicheren Basis-Handwerkszeug.',
      'Der Unterschied zwischen Inode-Verweis (Hard Link) und Pfad-Verweis (Soft Link) erklärt alle Effekte beim Löschen oder Verschieben.',
    ],
  },
  {
    id: 'ex-net-dns',
    sheetTitle: 'Kapitel 9 · DNS',
    taskNumber: 'Aufgabe DNS-1',
    title: 'FQDN vs. PQDN, DNS-Zonen, Rekursiv/Iterativ & Resource Records',
    chapterId: 'ch5-netze',
    difficulty: 'klausur',
    prompt:
      'Bearbeite folgende typische DNS-Klausurfragen: a) Zerlege den FQDN `www.inform.hs-hannover.de.` in seine Baumebenen und erkläre den Unterschied zu einem PQDN wie `ssh` bei lokaler Domain `inform.hs-hannover.de.`. b) Erkläre den Unterschied zwischen einer DNS-Domain und einer DNS-Zone am Beispiel `hs-hannover.de` / `inform.hs-hannover.de`. c) Beschreibe den Unterschied zwischen rekursiver und iterativer Namensauflösung und ordne den Record Types `A`, `AAAA`, `NS`, `MX` und `CNAME` ihre jeweilige Aufgabe zu.',
    hints: [
      'Ein korrekter FQDN endet auf einen Punkt `.` (Kante von der TLD zur unbenannten Root-Domain).',
      'Eine Domain ist jeder Teilbaum im DNS-Baum; eine Zone ist der Verwaltungsbereich eines einzelnen Name-Servers (Zonendatei).',
      'Rekursiv: Server liefert fertige Antwort oder Fehler (transparent für Client). Iterativ: Server liefert Verweis (IP) auf nächsten Name-Server.',
    ],
    solutionCode: `a) FQDN vs. PQDN:
   - FQDN: www.inform.hs-hannover.de.
     * Root-Domain: "." (unbenannte Wurzel)
     * TLD: de | 2LD: hs-hannover | 3LD (Subdomain): inform | Hostname (Blatt): www
     * Vergleiche: absoluter Pfad im Dateisystem (eindeutig).
   - PQDN: "ssh" ohne abschließenden Punkt stellt nur einen Unterbaum dar (relativer Pfad).
     Mit lokaler Domain "inform.hs-hannover.de." wird er zu "ssh.inform.hs-hannover.de." ergänzt.

b) DNS-Domain vs. DNS-Zone:
   - DNS-Domain: Jeder logische Teilbaum im DNS-Namensraum (z. B. hs-hannover.de inkl. rz & inform).
   - DNS-Zone: Ausschnitt des Namensraums, für den ein einzelner Name-Server autorisierend zuständig ist (Zonendatei).
   - Beispiel: Entweder liegen hs-hannover.de, rz und inform in einer gemeinsamen Zone (1 NS, wenig Hardware)
     oder inform.hs-hannover.de wird in eine eigene Zone mit eigenem NS und eigener Zonendatei ausgegliedert
     (Delegation -> bessere Skalierbarkeit & lokale Verwaltung).

c) Rekursiv vs. Iterativ & Resource Record Types:
   - Rekursiv (Client <-> konfigurierter NS): Der NS übernimmt die komplette Suche und liefert Endantwort oder Fehler.
   - Iterativ (konfigurierter NS <-> Root / .de / .uni-kl.de NS): Gefragter NS liefert nur einen Verweis auf den nächsten NS.
   - Record Types:
     * A     -> IPv4-Adresse zu einem FQDN (Standard bei nslookup)
     * AAAA  -> IPv6-Adresse zu einem FQDN
     * NS    -> Zuständiger (autoritativer) Name-Server einer Domain
     * MX    -> Zuständiger Mail-Server einer Domain (mit Priorität sortiert)
     * CNAME -> Alias / alternativer Name auf einen kanonischen Namen`,
    solutionLanguage: 'text',
    explanationPoints: [
      '„Non-authoritative answer“ bei `nslookup` bedeutet, dass die Antwort aus dem Cache eines nicht-autoritativen Servers stammt — fragt man direkt den per `NS` ermittelten zuständigen Server, entfällt der Hinweis.',
      'DNS nutzt standardmäßig **UDP Port 53**; ein klassisches Sicherheitsrisiko ist, dass einfache Resolver nicht prüfen, ob eine UDP-Antwort tatsächlich vom angefragten Server stammt oder überhaupt angefordert wurde.',
      'Durch **IDNA** sind Unicode-Zeichen in Domains erlaubt, was optische Täuschungen (Homograph-Angriffe) ermöglicht.',
    ],
  },
  {
    id: 'ex-net-dhcp',
    sheetTitle: 'Kapitel 10 · DHCP',
    taskNumber: 'Aufgabe DHCP-1',
    title: 'DHCP DORA-Ablauf, MAC-Adressierung, dhcpd.conf & DHCPv6/SLAAC',
    chapterId: 'ch5-netze',
    difficulty: 'klausur',
    prompt:
      'Ein neuer Laptop startet in einem lokalen Netz ohne IP-Konfiguration. a) Beschreibe die 4 Schritte des DHCP-Verbindungsaufbaus (inkl. Ports und Ziel-MAC-Adressen) und nenne die drei DHCP-Zuweisungstechniken. b) Erstelle anhand des Konzepts (Subnetz `192.168.7.0/24`, dynamischer Bereich `.50`–`.100`, Router `.250`, Broadcast `.255`, Standard-Lease 10 min, Max-Lease 120 min) den passenden `subnet`-Block für `/etc/dhcp/dhcpd.conf`. c) Vergleiche Stateless Autoconfiguration (SLAAC + DAD) und Stateful Autoconfiguration (DHCPv6) unter IPv6.',
    hints: [
      'Server nutzt UDP Port 67, Client UDP Port 68. Broadcast-MAC ist `FF-FF-FF-FF-FF-FF`.',
      'Lease-Zeiten in `dhcpd.conf` werden in **Sekunden** angegeben (`10 min = 600`, `120 min = 7200`).',
      'DHCPv6 ersetzt Broadcast durch Multicast (`FF02::1:2` beim 4-Message Exchange: Solicit, Advertise, Request, Reply).',
    ],
    solutionCode: `a) DHCP DORA-Ablauf (Server Port 67, Client Port 68) & Zuweisungstechniken:
   1. DHCP DISCOVER (Client -> Broadcast MAC FF-FF-FF-FF-FF-FF): Suche nach DHCP-Servern (Status: Init -> Selecting).
   2. DHCP OFFER    (Server -> Client-MAC): Server bietet IP + Parameter + Lease-Zeit an.
   3. DHCP REQUEST  (Client -> Broadcast MAC FF-FF-FF-FF-FF-FF): Akzeptiert ein Angebot, lehnt alle anderen ab (Status: Requesting).
   4. DHCP ACK      (Server -> Client-MAC): Bestätigt Zuweisung endgültig (Status: Bound).
   (Weitere Typen: DHCP NAK = Ablehnung, DHCP DECLINE = ungültige Parameter, DHCP RELEASE = Freigabe.)

   Zuweisungstechniken:
   - Automatisch: beliebige, aber dauerhaft feste IP aus Pool (genügend IPs vorhanden).
   - Dynamisch:   zeitlich begrenzte IP (Lease, verlängerbar) -> ideal für Laptops / mehr Clients als IPs.
   - Manuell:     Administrator bindet feste IP an bestimmten Rechner (z. B. Server).

b) Ausschnitt /etc/dhcp/dhcpd.conf:
   subnet 192.168.7.0 netmask 255.255.255.0 {
       range 192.168.7.50 192.168.7.100;
       option routers 192.168.7.250;
       option broadcast-address 192.168.7.255;
       default-lease-time 600;
       max-lease-time 7200;
   }

c) IPv6 Stateless vs. Stateful Autoconfiguration:
   - Stateless (SLAAC): Client fragt Router (RS/RA -> Netzpräfix), generiert IPv6 aus MAC-Adresse (EUI-64),
     prüft Einmaligkeit per DAD (Duplicate Address Detection) und holt ggf. DNS-Infos per Stateless DHCPv6 (2-Message).
   - Stateful (DHCPv6): Komplette Neuentwicklung ohne IPv4-DHCP-Kompatibilität, nutzt Multicast statt Broadcast.
     * Four Message Exchange (an FF02::1:2): Solicit -> Advertise -> Request -> Reply (mit IP-Zuweisung).
     * Two Message Exchange (an FF02::1:3): Information-Request -> Reply (nur Zusatzinfos, keine IP).`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Weil der Client vor DHCP noch keine IP hat, fordert RFC 2131, dass der TCP/IP-Stack eingehende IP-Pakete an die eigene Hardware-(MAC-)Adresse bereits vor der IP-Konfiguration akzeptiert.',
      'Aktive und abgelaufene Leases speichert der ISC-DHCP-Server unter Debian/Ubuntu in `/var/lib/dhcp/dhcpd.leases`.',
    ],
  },
  {
    id: 'ex-net-telnet',
    sheetTitle: 'Kapitel 11 · Telnet',
    taskNumber: 'Aufgabe Telnet-1',
    title: 'Telnet, NVT, Sicherheitsrisiken & Analyse textbasierter Protokolle',
    chapterId: 'ch5-netze',
    difficulty: 'basis',
    prompt:
      'a) Welche Aufgaben übernimmt das Network Virtual Terminal (NVT) bei Telnet und auf welchem Transportprotokoll/Port arbeitet Telnet standardmäßig? b) Begründe anhand zweier konkreter Sicherheitsmängel, warum Telnet heute nicht mehr zur Fernadministration genutzt wird, und nenne den sicheren Nachfolger. c) Wofür wird `telnet` (bzw. `nc` / netcat) heute noch eingesetzt und wie sind viele textbasierte Anwendungsprotokolle (HTTP, SMTP, IMAP4) aufgebaut?',
    hints: [
      'Denke an unterschiedliche Zeichensätze (ASCII vs. EBCDIC) und Übertragungsmodi (half vs. full duplex).',
      'Welche Daten kann ein Angreifer im Netz mitlesen und wie steht es um die Echtheit der Kommunikationspartner?',
      'Wodurch werden Kopf (Header) und Rumpf (Body) in Textprotokollen getrennt?',
    ],
    solutionCode: `a) Telnet-Service & NVT:
   - Protokoll/Port: Setzt auf TCP/IP auf und verwendet Standard-Port 23 für Remote-Login.
   - Network Virtual Terminal (NVT): Auf beiden Endsystemen implementiert zur Abstraktion von:
     1. Zeichensatzkodierungen (z. B. ASCII vs. EBCDIC)
     2. Kommunikationsdetails (z. B. half duplex vs. full duplex)

b) Sicherheitsmängel & Ablösung:
   - Unverschlüsselte Klartext-Übertragung: Angreifer können User-ID, Passwort sowie alle
     eingegebenen Kommandos und deren Ausgaben direkt im Netz mitlesen.
   - Keine Authentisierung der Kommunikationsparteien: Weder weiß der Benutzer sicher, ob er
     mit dem richtigen Rechner verbunden ist, noch kennt der Rechner die echte Identität des Clients.
   - Ablösung: SSH (z. B. OpenSSH, PuTTY) für verschlüsselte & authentisierte Fernadministration.

c) Heutiger Einsatzzweck & Textprotokolle:
   - Einsatz: Nur noch zum Testen und Analysieren textbasierter Internet-Protokolle durch direkte
     Verbindung zu einem Zielport (z. B. telnet host 80 oder netcat: nc host 80).
   - netcat (nc) verhält sich wie telnet, jedoch ohne Zeichensatzanpassungen und serielle Parameter.
   - Struktur textbasierter Protokolle: Nachrichten bestehen häufig aus Kopf (Header) und Rumpf (Body),
     getrennt durch eine einzelne Leerzeile.`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Ohne Zieladresse gestartet öffnet `telnet` den Befehlsmodus (`Open`, `Close`, `Display`, `Set`, `Unset`, `Status`, `Quit`).',
      'Unter modernen Systemen (z. B. Windows) ist `telnet` aus Sicherheitsgründen oft nicht mehr vorinstalliert — `nc` (netcat) dient als schlanke Alternative.',
    ],
  },
  {
    id: 'ex-net-firewall',
    sheetTitle: 'Kapitel 12 · Firewalls',
    taskNumber: 'Aufgabe FW-1',
    title: 'Stateful-Verbindungstabelle (Folie 12-17), iptables & DMZ-Architektur',
    chapterId: 'ch5-netze',
    difficulty: 'klausur',
    prompt:
      'Ein zustandsbasierter Paketfilter (pessimistischer Ansatz) führt nach dem Aufbau einer SSH-Verbindung von innen (`1.2.3.4:4711`) nach außen (`9.8.7.6:22`) den Eintrag `1.2.3.4:4711 | 9.8.7.6:22 | TCP | established`. a) Entscheide für die 4 eingehenden Pakete von außen, ob sie durchgelassen (`allow`) oder verworfen (`drop`) werden und begründe kurz. b) Erkläre die 3 `iptables`-Filterketten (`INPUT`, `OUTPUT`, `FORWARD`) und schreibe zwei `iptables`-Regeln gegen IP-Spoofing für das interne Netz `141.71.30.0/23` (`eth0` = Internet, `eth1` = intern). c) Vergleiche die klassische DMZ (2 Paketfilter) mit der 3-Interface-DMZ-Architektur.',
    starterCode: `# Verbindungstabelle:
# inner address  | outer address | protocol | state
# 1.2.3.4:4711   | 9.8.7.6:22    | TCP      | established
#
# Eingehende Testpakete von außen (Folie 12-17):
# 1) Src: 9.8.7.6:19 -> Dst: 1.2.3.4:4711 (TCP)
# 2) Src: 9.8.7.6:22 -> Dst: 1.2.3.4:4711 (TCP)
# 3) Src: 9.8.7.6:22 -> Dst: 1.2.8.8:4711 (TCP)
# 4) Src: 6.5.4.3:22 -> Dst: 1.2.3.4:4711 (TCP)`,
    hints: [
      'Bei einem eingehenden Antwortpaket müssen Source = `outer address` UND Destination = `inner address` exakt (inkl. Port!) mit der Tabelle übereinstimmen.',
      'Für IP-Spoofing-Schutz wird Layer 2 genutzt — aber die Schnittstelle (`-i eth0` / `-i eth1`), nicht die MAC-Adresse!',
      'Bei einer DMZ mit 2 Paketfiltern sollten unterschiedliche Betriebssysteme und Paketfilter-Software eingesetzt werden.',
    ],
    solutionCode: `a) Bewertung der 4 eingehenden Pakete (Verbindungstabelle):
   1) 9.8.7.6:19 -> 1.2.3.4:4711 (TCP): DROP  (Quell-Port 19 != 22 in Tabelle)
   2) 9.8.7.6:22 -> 1.2.3.4:4711 (TCP): ALLOW (Absender & Empfänger inkl. Ports passen exakt zum Eintrag!)
   3) 9.8.7.6:22 -> 1.2.8.8:4711 (TCP): DROP  (Ziel-IP 1.2.8.8 != 1.2.3.4 in Tabelle)
   4) 6.5.4.3:22 -> 1.2.3.4:4711 (TCP): DROP  (Quell-IP 6.5.4.3 != 9.8.7.6 in Tabelle)

b) iptables Filterketten & IP-Spoofing-Schutz:
   - INPUT:   Pakete von außen an einen Prozess auf der Firewall selbst (z. B. Admin-SSH).
   - OUTPUT:  Pakete von einem Prozess auf der Firewall an einen anderen Rechner.
   - FORWARD: Durchgereichte (geroutete) Pakete (Firewall ist weder Absender noch Empfänger).

   Regeln gegen IP-Spoofing (eth0 = außen/Internet, eth1 = innen 141.71.30.0/23):
   iptables -F FORWARD
   iptables -P FORWARD DROP
   iptables -A FORWARD -i eth0 -s 141.71.30.0/23 -j DROP
   iptables -A FORWARD -i eth1 -s !141.71.30.0/23 -j DROP

c) Klassische DMZ (Screened Subnet) vs. 3-Interface-DMZ:
   - Klassische DMZ (2 Paketfilter: außen + innen, dazwischen DMZ mit Web-/Mail-Server & ALG/Proxy):
     Schützt das interne Netz auch dann noch, wenn ein Rechner in der DMZ kompromittiert wird.
     Best Practice: unterschiedliches OS und andere Paketfilter-Software auf innerem & äußerem Filter.
   - Alternative DMZ (1 Paketfilter mit 3 Interfaces: Internet, DMZ, Intern):
     Vorteil: Nur noch eine Konfigurationsstelle.
     Nachteil: Single Point of Failure — wird dieser eine Paketfilter gehackt, ist alles offen.`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Unterschied Router vs. Firewall: Ein Router fragt „Wohin soll weitergeleitet werden?“, eine Firewall fragt „Soll überhaupt weitergeleitet werden?“.',
      'In der Praxis wird immer die **pessimistische Strategie** genutzt (explizit `allow`, alles andere verbieten/verwerfen via Default-Policy `DROP`).',
      'Ein **Application Level Gateway (Proxy)** auf Layer 7 trennt jede Verbindung in zwei eigenständige Verbindungen (Client ↔ Proxy ↔ Server) und ermöglicht Authentisierung, Caching und Inhaltsfilterung (z. B. `squid`).',
    ],
  },
];

export const learningPaths: LearningPath[] = [
  {
    id: 'lp-os-prozesse-speicher',
    title: 'Betriebssysteme, Prozesse und Speicher',
    description:
      'Der offizielle Leitpfad aus dem BSN-MOC: Vom Grundkonzept des Betriebssystems über Prozesse bis hin zur virtuellen Adressumwandlung und Paging.',
    accentColor: '#0f766e',
    lessonIds: [
      'ch1-grundlagen-betriebssysteme',
      'ch2-konzept-prozesse',
      'ch3-grundlagen-adressumwandlung',
      'ch3-paging',
    ],
    connectionNote:
      'Zeigt den roten Faden des OS-Kerns: Ressourcenverwaltung → Prozess-Abstraktion → isolierter virtueller Adressraum über Seitentabellen.',
  },
  {
    id: 'lp-datentraeger-dateisysteme',
    title: 'Datenträger, Dateisysteme & Speicher-Abstraktionen',
    description:
      'Der offizielle Speicher-Pfad aus dem BSN-MOC: Von der physischen Platte (CHS/LBA) über Inodes & Journaling bis zu RAID, LVM und Verschlüsselung.',
    accentColor: '#b45309',
    lessonIds: [
      'ch4-festplatten-partitionierung',
      'ch4-dateisystem-implementierung',
      'ch4-raid',
      'ch4-lvm-verschluesselung',
    ],
    connectionNote:
      'Verbindet alle Hardware- und OS-Abstraktionen rund um persistente Daten — von LBA-Blöcken über den Inode-Baum bis zum flexiblen LVM-Pool.',
  },
  {
    id: 'lp-prozesse-shell-unix',
    title: 'Prozesse, Shell & UNIX-Praxis',
    description:
      'Praxisorientierter Pfad für Shell, Systemaufrufe, Prozesssteuerung, UNIX-Dateibäume, Links und Rechtemanagement.',
    accentColor: '#d95d39',
    lessonIds: [
      'ch1-interrupts-shell',
      'ch1-benutzung-shell',
      'ch2-prozesse-unix',
      'ch4-datei-verzeichnis',
      'ch4-rechte-benutzer',
    ],
    connectionNote:
      'Baut direkt aufeinander auf: Wie die Shell per fork/exec Prozesse startet und wie diese auf Dateien, Links und rwx-Rechte zugreifen.',
  },
  {
    id: 'lp-netzwerk-architektur',
    title: 'Netzwerk-Architektur: Layer 1 bis Layer 4 (IPv4/IPv6 & TCP/UDP)',
    description:
      'Der komplette Netz-Durchlauf durch Kapitel 5: Von Klassifikation und Kenngrößen über OSI, Ethernet/WLAN und IPv4/ARP bis zu IPv6, Multicast/NDP sowie TCP und UDP.',
    accentColor: '#be123c',
    lessonIds: [
      'ch5-motivation-klassifikation',
      'ch5-netz-kenngroessen',
      'ch5-osi-schichtenmodell',
      'ch5-layer1',
      'ch5-layer2',
      'ch5-layer3',
      'ch5-ipv6-multicast-ndp',
      'ch5-layer4-tcp-udp',
    ],
    connectionNote:
      'Erklärt Bottom-Up und Top-Down, wie aus Anwendungsdaten über TCP/UDP-Segmente, IPv4/IPv6-Pakete, ARP/NDP und Ethernet-Frames physische Bits auf der Leitung werden.',
  },
  {
    id: 'lp-netzdienste-sicherheit',
    title: 'Netzdienste & Netzwerksicherheit: DNS, DHCP, Telnet & Firewalls',
    description:
      'Aufbauend auf Layer 4 (TCP/UDP): Wie Namensauflösung (DNS), automatische Netzkonfiguration (DHCP / DHCPv6 / SLAAC), textbasierte Protokolle (Telnet/nc) und Firewalls (Paketfilter, iptables, Proxy, DMZ) Netze nutzbar und sicher machen.',
    accentColor: '#0369a1',
    lessonIds: [
      'ch5-layer4-tcp-udp',
      'ch5-dns',
      'ch5-dhcp',
      'ch5-telnet',
      'ch5-firewalls',
    ],
    connectionNote:
      'Verbindet Transportprotokolle direkt mit den zentralen Internetdiensten und Sicherheitsarchitekturen der Vorlesungskapitel 9 bis 12.',
  },
];

export const part2Flashcards: Flashcard[] = [
  // Kapitel 4: Dateisysteme & Speicher-Abstraktionen (14 Karten)
  {
    id: 'fc-4-1',
    chapterId: 'ch4-dateisysteme',
    front: 'Worin unterscheiden sich Spur, Zylinder, Sektor, Block und Cluster auf einer HDD?',
    back: 'Spur = kreisförmige Bahn auf einer Oberfläche; Zylinder = alle übereinanderliegenden Spuren aller Oberflächen; Sektor = Kreisausschnitt einer Spur (512 B / 4 KiB); Block = Nutzinhalt eines Sektors; Cluster = Gruppe zusammenhängender Blöcke.',
    tag: 'HDD-Geometrie',
  },
  {
    id: 'fc-4-2',
    chapterId: 'ch4-dateisysteme',
    front: 'Wie lautet die Formel zur Umrechnung von CHS `(c, h, s)` nach LBA (bei `H` Köpfen, `S` Sektoren/Spur)?',
    back: '`LBA(c, h, s) = (c · H + h) · S + (s - 1)`. Wichtig: `c` und `h` sind 0-basiert, die Sektornummer `s` beginnt historisch bei `1`!',
    tag: 'CHS & LBA',
  },
  {
    id: 'fc-4-3',
    chapterId: 'ch4-dateisysteme',
    front: 'Aus welchen drei Bestandteilen setzt sich die Zugriffszeit einer mechanischen HDD zusammen?',
    back: '`Zugriffszeit = Positionierzeit (Seek Time) + Latenzzeit (Rotationswartezeit) + Übertragungszeit`. SSDs vermeiden die mechanischen Delays komplett.',
    tag: 'Zugriffszeit',
  },
  {
    id: 'fc-4-4',
    chapterId: 'ch4-dateisysteme',
    front: 'Welche Grenzen hat MBR im Vergleich zu GPT?',
    back: 'MBR liegt im allerersten Sektor, erlaubt maximal **4 primäre Partitionen** (1 davon ggf. Extended) und max. **2 TiB** Plattengröße. GPT unterstützt **> 2 TiB**, **> 128 Partitionen** und redundante Tabellen-Header.',
    tag: 'Partitionierung',
  },
  {
    id: 'fc-4-5',
    chapterId: 'ch4-dateisysteme',
    front: 'Wie unterscheidet sich ein Hard Link (`ln`) von einem Soft Link (`ln -s`) beim Löschen der Quelldatei?',
    back: 'Ein Hard Link teilt denselben Inode (Link-Count); die Datei bleibt erhalten, solange `Link-Count > 0` (nur innerhalb derselben Partition). Ein Soft Link hat einen eigenen Inode mit dem Zielpfad als Text und wird beim Löschen des Ziels zum Dangling Link.',
    tag: 'Links',
  },
  {
    id: 'fc-4-6',
    chapterId: 'ch4-dateisysteme',
    front: 'Wofür stehen die Dateityp-Zeichen `b`, `c` und `p` in `ls -l`?',
    back: '`b` = blockorientierte Gerätedatei (wahlfreier Zugriff, z. B. `/dev/sda`), `c` = zeichenorientierte Gerätedatei (Bytestrom, z. B. `/dev/ttyp0`), `p` = Named Pipe / FIFO (`mkfifo`, blockierendes FIFO).',
    tag: 'Spezialdateien',
  },
  {
    id: 'fc-4-7',
    chapterId: 'ch4-dateisysteme',
    front: 'Was bedeuten `r`, `w` und `x` (4, 2, 1) bei einem Verzeichnis statt bei einer regulären Datei?',
    back: '`r` = Verzeichnisinhalt auflisten (`ls`), `w` = Dateien im Verzeichnis anlegen/löschen/umbenennen, `x` = Verzeichnis betreten/durchqueren (`cd`).',
    tag: 'Rechte',
  },
  {
    id: 'fc-4-8',
    chapterId: 'ch4-dateisysteme',
    front: 'Welche Oktalzahl entspricht `-rwxr-x---` und welches Kommando setzt sie auf `backup.sh`?',
    back: '`rwx = 7`, `r-x = 5`, `--- = 0` → `750`. Kommando: `chmod 750 backup.sh`.',
    code: 'chmod 750 backup.sh',
    tag: 'chmod',
  },
  {
    id: 'fc-4-9',
    chapterId: 'ch4-dateisysteme',
    front: 'Wie funktioniert die File Allocation Table (FAT) und was sind ihre Nachteile?',
    back: 'Globale Tabelle am Partitionsanfang, die pro Cluster den Nachfolge-Cluster speichert (verkettete Liste; Verzeichnis hält Start-Cluster). Nachteile: langsam bei großen wahlfreien Dateizugriffen und keine UNIX-Rechteverwaltung.',
    tag: 'FAT',
  },
  {
    id: 'fc-4-10',
    chapterId: 'ch4-dateisysteme',
    front: 'Welche vier Bereiche hat eine klassische UNIX-Dateisystempartition und was fehlt im Inode?',
    back: 'Bereiche: **Boot Block**, **Super Block**, **Inode-Tabelle**, **Datenblöcke**. Im Inode fehlen die **Dateinamen** — diese stehen im Verzeichnis (`Name -> Inode`).',
    tag: 'Inode',
  },
  {
    id: 'fc-4-11',
    chapterId: 'ch4-dateisysteme',
    front: 'Warum kombiniert ein Inode direkte Blockzeiger mit einfach, zweifach und dreifach indirekten Zeigern?',
    back: 'Kleine Dateien greifen ohne Umweg extrem schnell über die 10 direkten Zeiger zu, während sehr große Dateien dank der Baum-Indirektion bis in den TB-Bereich wachsen können.',
    tag: 'Inode-Zeiger',
  },
  {
    id: 'fc-4-12',
    chapterId: 'ch4-dateisysteme',
    front: 'Vergleiche RAID 0, RAID 1 und RAID 5 hinsichtlich Kapazität und Ausfalltoleranz (bei `N` Platten).',
    back: '**RAID 0 (Striping):** 100 % Kapazität, **0** Platten Toleranz. **RAID 1 (Mirroring):** 50 % Kapazität, überlebt Plattenausfall. **RAID 5 (Distributed Parity):** `N - 1` Kapazität, toleriert genau **1** Plattenausfall.',
    tag: 'RAID',
  },
  {
    id: 'fc-4-13',
    chapterId: 'ch4-dateisysteme',
    front: 'Wie hängen PV, VG, LV, PE und LE bei LVM zusammen?',
    back: 'Physische Platten/Partitionen (**PV**) werden zu einer **Volume Group (VG)** gebündelt, aus der **Logical Volumes (LV)** für Dateisysteme geschnitten werden. Die VG arbeitet in **Physical Extents (PE, Standard 4 MiB)**; `1 LE = 1 PE`.',
    tag: 'LVM',
  },
  {
    id: 'fc-4-14',
    chapterId: 'ch4-dateisysteme',
    front: 'Was leistet Full Disk Encryption (FDE) und welche Tools setzen sie um?',
    back: 'FDE schützt die **Vertraulichkeit** ruhender Daten im ausgeschalteten Zustand, indem alle Blöcke transparent unter dem Dateisystem verschlüsselt werden (`dm-crypt`/LUKS unter Linux, BitLocker unter Windows, FileVault unter macOS).',
    tag: 'FDE & LUKS',
  },

  // Kapitel 5: Netze (14 Karten)
  {
    id: 'fc-5-1',
    chapterId: 'ch5-netze',
    front: 'Wie grenzt man ein Rechnernetz von einem verteilten System ab?',
    back: 'Beide verbinden autonome Rechner; im **Rechnernetz** bleibt die Verteilung für Nutzer sichtbar, im **verteilten System** verbirgt eine **Middleware** die Verteilung transparent.',
    tag: 'Grundlagen',
  },
  {
    id: 'fc-5-2',
    chapterId: 'ch5-netze',
    front: 'Was unterscheidet Bandbreite (Hz), Signalfrequenz (Baud), Datenrate (Bit/s) und Durchsatz?',
    back: '**Bandbreite (Hz):** nutzbare Frequenzspanne. **Signalfrequenz (Baud):** Signalwechsel pro Sekunde. **Datenrate (Bit/s):** Brutto-Bits/s. **Durchsatz:** real gemessene Netto-Transferrate.',
    tag: 'Kenngrößen',
  },
  {
    id: 'fc-5-3',
    chapterId: 'ch5-netze',
    front: 'Warum brauchen Leitungscodierungen wie Manchester oder `64b/66b` häufige Flankenwechsel?',
    back: 'Um Sender- und Empfängertakt zu **synchronisieren** (damit lange `0`- oder `1`-Folgen nicht verzählt werden) sowie Übersprechen zu reduzieren.',
    tag: 'Codierung',
  },
  {
    id: 'fc-5-4',
    chapterId: 'ch5-netze',
    front: 'Wie groß ist die minimale Signalverzögerung über einen geostationären Satelliten in `40.000 km` Höhe?',
    back: '`s = 2 · 40.000 km = 80.000.000 m`; `t = s / c = 80.000.000 / (3 · 10^8) ≈ 0,267 s = 267 ms`.',
    tag: 'Latenz & RTT',
  },
  {
    id: 'fc-5-5',
    chapterId: 'ch5-netze',
    front: 'Nenne alle 7 Schichten des ISO/OSI-Modells von unten nach oben und ordne sie dem 4-schichtigen IP-Stack zu.',
    back: '1 Physical & 2 Data Link (→ Netzzugang), 3 Network (→ Internet), 4 Transport (→ Transport), 5 Session, 6 Presentation & 7 Application (→ Anwendung).',
    tag: 'OSI-Modell',
  },
  {
    id: 'fc-5-6',
    chapterId: 'ch5-netze',
    front: 'Wodurch unterscheiden sich Twisted Pair (CAT 5/6/7) und Glasfaser auf Layer 1?',
    back: '**Twisted Pair:** verdrillte Kupferpaare (RJ45/GG45, CAT 5 bis 100 MBit/s, CAT 6/6A bis 10 GBit/s). **Glasfaser:** Lichtimpulse per LED/Laser und Totalreflexion an der Fotodiode (`> 1 TBit/s`, hohe Reichweite, schwer abhörbar).',
    tag: 'Layer 1',
  },
  {
    id: 'fc-5-7',
    chapterId: 'ch5-netze',
    front: 'Wie funktioniert Bit Stuffing mit dem Flag `01111110` (`0x7E`)?',
    back: 'Nach **fünf aufeinanderfolgenden `1`-Bits** in den Nutzdaten fügt der Sender automatisch ein **`0`-Bit** ein; der Empfänger entfernt dieses Zusatzbit wieder, sodass `01111110` exklusiv Rahmengrenzen markiert.',
    tag: 'Framing',
  },
  {
    id: 'fc-5-8',
    chapterId: 'ch5-netze',
    front: 'Worin unterscheiden sich CSMA/CD (Ethernet) und CSMA/CA (WLAN)?',
    back: '**CSMA/CD** hört beim Senden mit, bricht bei Kollision ab und wartet exponentiellen Backoff. **CSMA/CA** im WLAN kann nicht gleichzeitig senden/hören (Hidden Station), wartet vorab einen zufälligen Backoff ab, nutzt ACKs und optional **RTS/CTS**.',
    tag: 'Medienzugriff',
  },
  {
    id: 'fc-5-9',
    chapterId: 'ch5-netze',
    front: 'Welche Mindest-Hamming-Distanz braucht ein Code, um `d` Bitfehler zu erkennen bzw. zu korrigieren?',
    back: 'Bis zu `d` Fehler **erkennen:** Mindestdistanz `d + 1`. Bis zu `d` Fehler **korrigieren:** Mindestdistanz `2d + 1`. (Beispiel Distanz `5`: `4` erkennen, `2` korrigieren.)',
    tag: 'Fehlercodes',
  },
  {
    id: 'fc-5-10',
    chapterId: 'ch5-netze',
    front: 'Auf welchen OSI-Schichten arbeiten Repeater, Hub, Bridge, Switch und Router?',
    back: '**Repeater & Hub:** Layer 1 (alles an alle Ports). **Bridge & Switch:** Layer 2 (MAC-Adressen gelernt, getrennte Kollisionsdomänen). **Router:** Layer 3 (IP-Adressen & Routingtabellen).',
    tag: 'Netzkomponenten',
  },
  {
    id: 'fc-5-11',
    chapterId: 'ch5-netze',
    front: 'Wie berechnet man Netzadresse und Broadcastadresse einer IPv4-Adresse mit CIDR `/n`?',
    back: '**Netzadresse:** `IP AND Netzmaske` (alle `32 - n` Hostbits auf `0`). **Broadcastadresse:** alle `32 - n` Hostbits auf `1`. Nutzbare Hosts liegen dazwischen.',
    tag: 'IPv4 & CIDR',
  },
  {
    id: 'fc-5-12',
    chapterId: 'ch5-netze',
    front: 'Was ändert sich unterwegs beim Weg eines IP-Pakets über mehrere Router und was bleibt gleich?',
    back: 'Die **IP-Zieladresse** bleibt gleich (Endempfänger), die **TTL** sinkt pro Router um `1` (und Checksum wird angepasst). Die **MAC-Zieladresse** des Frames wechselt an jedem Hop zum nächsten Router.',
    tag: 'Routing & Hop',
  },
  {
    id: 'fc-5-13',
    chapterId: 'ch5-netze',
    front: 'Wie arbeitet ARP und was zeigt `ip neigh show` in Linux?',
    back: 'ARP fragt per Layer-2-Broadcast im lokalen LAN „Wer hat diese IP?“ und erhält per Unicast die zugehörige MAC-Adresse für den ARP-Cache. `ip neigh show` listet diese Nachbarn inkl. `lladdr` und Status (`REACHABLE`, `INCOMPLETE`).',
    tag: 'ARP',
  },
  {
    id: 'fc-5-14',
    chapterId: 'ch5-netze',
    front: 'Was bedeutet **Longest Prefix Match** in einer Routingtabelle und wozu dient `0.0.0.0/0`?',
    back: 'Treffen mehrere Routen auf eine Ziel-IP zu, gewinnt die spezifischste Route mit dem **längsten Präfix** (`/n`). `0.0.0.0/0` ist die **Default Route** (Standardroute), die nur greift, wenn keine spezifischere Route passt.',
    tag: 'Routingtabelle',
  },
  {
    id: 'fc-5-15',
    chapterId: 'ch5-netze',
    front: 'Wie arbeiten IGMP, PIM und IGMP Snooping bei Multicast zusammen?',
    back: '**IGMP** steuert Client ↔ Router (*Host Membership Report* / *Query*), **PIM** baut Router ↔ Router einen zyklenfreien Routing-Baum auf, und **IGMP Snooping** erlaubt Layer-2-Switches gezieltes Weiterleiten nur an interessierte Ports.',
    tag: 'Multicast',
  },
  {
    id: 'fc-5-16',
    chapterId: 'ch5-netze',
    front: 'Wie wird aus einer IPv6-Multicast-Adresse die zugehörige Layer-2-Multicast-MAC berechnet?',
    back: 'Präfix **`33:33:`** plus die letzten **32 Bit** der IPv6-Multicast-Adresse (Beispiel: `FF02::1:FF0A:1` → `33:33:FF:0A:00:01`). Bei IPv4: `01:00:5e:` + letzte 23 Bit.',
    tag: 'Multicast-MAC',
  },
  {
    id: 'fc-5-17',
    chapterId: 'ch5-netze',
    front: 'Welche festen Eigenschaften besitzt der IPv6-Header im Vergleich zu IPv4?',
    back: 'Feste Länge von **40 Bytes** (128-Bit-Quell-/Zieladresse, `Hop Limit` statt TTL, `Next Header` für Folgeprotokoll oder Extension Headers, `Flow Label`, `Diff. Services`, `Payload Length`) — keine Header-Prüfsumme im Basis-Header.',
    tag: 'IPv6-Header',
  },
  {
    id: 'fc-5-18',
    chapterId: 'ch5-netze',
    front: 'Welche beiden Regeln gelten beim Verkürzen von IPv6-Adressen?',
    back: '1) Führende Nullen innerhalb jedes 16-Bit-Blocks streichen (`0600` → `600`). 2) Zusammenhängende Null-Blöcke **höchstens einmal** durch `::` ersetzen (`ADCF:0005:0:0:0:0:0600:FEDC` → `ADCF:5::600:FEDC`).',
    tag: 'IPv6-Notation',
  },
  {
    id: 'fc-5-19',
    chapterId: 'ch5-netze',
    front: 'Ordne die IPv6-Präfixe `2000::/3`, `FC00::/7`, `FE80::/10`, `FF00::/8` und `::1` zu.',
    back: '`2000::/3` = Global Unicast, `FC00::/7` = Unique Local (privat), `FE80::/10` = Link Local (nur LAN), `FF00::/8` = Multicast (`FF02::/16` Link Local Multicast), `::1` = Loopback.',
    tag: 'IPv6-Präfixe',
  },
  {
    id: 'fc-5-20',
    chapterId: 'ch5-netze',
    front: 'Wie erzeugt EUI-64 eine 64-Bit-Interface-ID aus einer 48-Bit-MAC-Adresse?',
    back: 'Mittig zwischen Byte 3 und Byte 4 **`FF-FE`** einschieben und das **7. Bit von links** (U/L-Bit, `0x02` im 1. Byte) invertieren. Bsp.: `00-12-7F-EB-6B-40` → `0212:7FFF:FEEB:6B40`.',
    tag: 'EUI-64',
  },
  {
    id: 'fc-5-21',
    chapterId: 'ch5-netze',
    front: 'Wie löst das Neighbor Discovery Protocol (NDP) unter IPv6 eine MAC-Adresse ohne Broadcast auf?',
    back: 'Per **Neighbor Solicitation** an die **Solicited Node Multicast Address** (`FF02::1:FF` + letzte 24 Bit der Ziel-IPv6). Der Zielhost antwortet direkt per Unicast mit **Neighbor Advertisement**.',
    tag: 'NDP',
  },
  {
    id: 'fc-5-22',
    chapterId: 'ch5-netze',
    front: 'Was ist ein Socket, was eine TCP-Verbindung und welche Well-known Ports muss man kennen?',
    back: '**Socket** = `IP-Adresse + 16-Bit-Port`; **TCP-Verbindung** = Socket-Paar (Sender + Empfänger). Well-known Ports (`1`–`1023`): z. B. `25` = SMTP, `80` = HTTP, `110` = POP3.',
    tag: 'Ports & Sockets',
  },
  {
    id: 'fc-5-23',
    chapterId: 'ch5-netze',
    front: 'Wie läuft der TCP 3-Wege-Handshake ab und wofür steht das „Phantom Byte“?',
    back: '1) `SYN=1, Seq=x` → 2) `SYN=1, ACK=1, Seq=y, Ack=x+1` → 3) `ACK=1, Seq=x+1, Ack=y+1`. Das `+1` (Phantom Byte) gibt `SYN` und `FIN` eine eigene Sequenznummer zur eindeutigen Bestätigung.',
    tag: 'TCP Handshake',
  },
  {
    id: 'fc-5-24',
    chapterId: 'ch5-netze',
    front: 'Worin unterscheiden sich TCP und UDP hinsichtlich Header, Zuverlässigkeit und Einsatz?',
    back: '**TCP** (≥ 20 B Header): verbindungsorientiert, zuverlässig (Seq/Ack, Window Size, Slow Start) für HTTP/SMTP. **UDP** (fest 8 B Header): verbindungslos, unzuverlässig ohne Überlastkontrolle — ideal für VoIP, Videostreaming & Multicast.',
    tag: 'TCP vs. UDP',
  },
  {
    id: 'fc-5-25',
    chapterId: 'ch5-netze',
    front: 'Warum wurde die zentrale `hosts.txt` durch DNS ersetzt, und welches Protokoll + Port nutzt DNS?',
    back: 'Die zentrale `hosts.txt` (per FTP verteilt) skalierte bei vielen Hosts nicht mehr. **DNS** (Paul Mockapetris, 1983) ist eine hierarchische, verteilte Datenbank mit Delegation und arbeitet standardmäßig über **UDP Port 53**.',
    tag: 'DNS Grundlagen',
  },
  {
    id: 'fc-5-26',
    chapterId: 'ch5-netze',
    front: 'Wie unterscheiden sich FQDN und PQDN im DNS-Namensraum?',
    back: 'Ein **FQDN** (Fully Qualified Domain Name) beschreibt den vollständigen eindeutigen Pfad vom Blatt bis zur Root-Domain und endet korrekterweise mit einem Punkt (z. B. `www.inform.hs-hannover.de.`). Ein **PQDN** ist relativ zur lokal konfigurierten Domain (z. B. `ssh` → `ssh.inform.hs-hannover.de.`).',
    tag: 'FQDN & PQDN',
  },
  {
    id: 'fc-5-27',
    chapterId: 'ch5-netze',
    front: 'Was ist der Unterschied zwischen einer DNS-Domain und einer DNS-Zone?',
    back: 'Eine **DNS-Domain** ist jeder Teilbaum im DNS-Namensraum. Eine **DNS-Zone** ist ein Ausschnitt des Namensraums (Zonendatei), für den genau ein Name-Server autorisierend zuständig ist (Subdomains können in eigene Zonen ausgegliedert werden).',
    tag: 'Domain vs. Zone',
  },
  {
    id: 'fc-5-28',
    chapterId: 'ch5-netze',
    front: 'Vergleiche rekursive und iterative DNS-Anfragen.',
    back: '**Rekursiv** (Client ↔ konfigurierter NS): Der Name-Server übernimmt die gesamte Auflösung und liefert die fertige Antwort oder eine Fehlermeldung (transparent für den Client). **Iterativ** (NS ↔ Root/TLD/Domain-NS): Der gefragte Server liefert nur einen Verweis (IP) auf den nächsten Name-Server.',
    tag: 'DNS Auflösung',
  },
  {
    id: 'fc-5-29',
    chapterId: 'ch5-netze',
    front: 'Wofür stehen die DNS Resource Record Types `A`, `AAAA`, `NS`, `MX` und `CNAME`?',
    back: '`A` = IPv4-Adresse, `AAAA` = IPv6-Adresse, `NS` = zuständiger Name-Server der Domain, `MX` = zuständiger Mail-Server (mit Priorität), `CNAME` = Alias auf einen anderen kanonischen Namen. *Non-authoritative* bedeutet: Antwort aus Cache statt vom zuständigen NS.',
    tag: 'DNS Records',
  },
  {
    id: 'fc-5-30',
    chapterId: 'ch5-netze',
    front: 'Welche Sicherheitsprobleme bestehen bei klassischem DNS und bei IDNA?',
    back: '1) Einfache Resolver prüfen nicht, ob eine UDP-Antwort wirklich vom angefragten NS stammt oder ob überhaupt eine Anfrage gesendet wurde. 2) **IDNA** erlaubt Unicode-Zeichen in Domains → Betrüger nutzen optisch ähnliche Zeichen für gefälschte Webseiten.',
    tag: 'DNS Sicherheit',
  },
  {
    id: 'fc-5-31',
    chapterId: 'ch5-netze',
    front: 'Welche Ports nutzt DHCP (IPv4) und welche drei Zuweisungsmechanismen bietet es?',
    back: 'DHCP (Erweiterung von BOOTP) nutzt **UDP Port 67 (Server)** und **UDP Port 68 (Client)**. Zuweisungen: **Automatisch** (beliebige, dauerhaft feste IP), **Dynamisch** (zeitbegrenztes *Leasing*, ideal für Laptops) und **Manuell** (Admin vergibt feste IP).',
    tag: 'DHCP Grundlagen',
  },
  {
    id: 'fc-5-32',
    chapterId: 'ch5-netze',
    front: 'Wie lautet der DHCP-Ablauf (DORA) und wie werden die Pakete adressiert, solange der Client keine IP hat?',
    back: '**D**ISCOVER (Broadcast MAC `FF-FF-FF-FF-FF-FF`) → **O**FFER (Client-MAC) → **R**EQUEST (Broadcast MAC `FF-FF-FF-FF-FF-FF`, akzeptiert 1 Angebot & lehnt andere ab) → **A**CK (Client-MAC). Weitere Typen: `NAK`, `DECLINE`, `RELEASE`.',
    tag: 'DHCP DORA',
  },
  {
    id: 'fc-5-33',
    chapterId: 'ch5-netze',
    front: 'Wo liegen Konfiguration und Lease-Datenbank beim ISC-DHCP-Server unter Ubuntu/Debian?',
    back: 'Konfiguration in `/etc/dhcp/dhcpd.conf` (Blöcke `subnet`, `range`, `option routers`, `default-lease-time`, `group`, `host`); vergebene/freie Leases in `/var/lib/dhcp/dhcpd.leases`. Neustart nach Änderung: `systemctl restart isc-dhcp-server`.',
    code: 'systemctl restart isc-dhcp-server',
    tag: 'DHCP Server',
  },
  {
    id: 'fc-5-34',
    chapterId: 'ch5-netze',
    front: 'Wie unterscheiden sich Stateless (SLAAC) und Stateful Autoconfiguration (DHCPv6) unter IPv6?',
    back: '**Stateless (SLAAC):** Router-Abfrage (RS/RA) liefert Präfix, Client erzeugt IPv6 aus MAC, prüft mit **DAD** (Duplicate Address Detection) und holt DNS ggf. per Stateless DHCPv6. **Stateful (DHCPv6):** Multicast statt Broadcast — **4-Message** (`FF02::1:2`: Solicit, Advertise, Request, Reply) für IPs oder **2-Message** (`FF02::1:3`) nur für Zusatzinfos.',
    tag: 'DHCPv6 & SLAAC',
  },
  {
    id: 'fc-5-35',
    chapterId: 'ch5-netze',
    front: 'Wofür steht NVT bei Telnet, welchen Port nutzt Telnet und was unterscheidet `nc` (netcat) davon?',
    back: 'Telnet nutzt **TCP Port 23**. Das **Network Virtual Terminal (NVT)** abstrahiert von Zeichensätzen (ASCII vs. EBCDIC) und Kommunikationsdetails (half vs. full duplex). `nc` (netcat) arbeitet wie Telnet, jedoch ohne Zeichensatzanpassungen und serielle Parameter.',
    tag: 'Telnet & NVT',
  },
  {
    id: 'fc-5-36',
    chapterId: 'ch5-netze',
    front: 'Warum wird Telnet nicht mehr zur Fernadministration genutzt und wie sind Textprotokolle aufgebaut?',
    back: 'Alle Daten (User-ID, Passwort, Kommandos) laufen **unverschlüsselt im Klartext** und es gibt **keine Authentisierung** der Kommunikationsparteien (Ablösung durch **SSH**). Textprotokolle (HTTP, SMTP, IMAP4) bestehen aus **Kopf und Rumpf**, getrennt durch eine **Leerzeile**.',
    tag: 'Telnet Sicherheit',
  },
  {
    id: 'fc-5-37',
    chapterId: 'ch5-netze',
    front: 'Was unterscheidet Firewall und Router, und welche Filterstrategie gilt in der Praxis?',
    back: '**Router:** „Wohin soll weitergeleitet werden?“ — **Firewall:** „Soll überhaupt weitergeleitet werden?“ Praxisstandard ist die **pessimistische Strategie**: nur explizit erlaubten Verkehr durchlassen (`allow`), alles andere verbieten (`drop` oder `reject` mit RST/ICMP).',
    tag: 'Firewall Prinzip',
  },
  {
    id: 'fc-5-38',
    chapterId: 'ch5-netze',
    front: 'Worin liegt der Vorteil eines Stateful Packet Filters gegenüber einem einfachen (Stateless) Paketfilter?',
    back: 'Stateless-Filter bewerten jedes Paket isoliert (Header L2–L4) und brauchen je Dienst Hin- und Rückweg-Regeln. **Stateful-Filter** führen eine **Verbindungstabelle** (`inner`, `outer`, `protocol`, `state`): Es genügen Regeln für den Verbindungsaufbau (`SYN`/`NEW`); zugehörige Antwortpakete (auch temporär für UDP/ICMP) passieren automatisch.',
    tag: 'Stateful Firewall',
  },
  {
    id: 'fc-5-39',
    chapterId: 'ch5-netze',
    front: 'Welche 3 Regelgruppen und 3 Filterketten kennt `iptables`, und wie verhindert man IP-Spoofing?',
    back: 'Gruppen: **Filter**, **NAT**, **Mangle**. Filterketten: **INPUT** (an Firewall selbst), **OUTPUT** (von Firewall selbst), **FORWARD** (durchgereicht). **IP-Spoofing-Schutz** per Layer-2-Interface (`-i eth0` darf keine interne Quell-IP haben, `-i eth1` nur interne Quell-IPs).',
    code: 'iptables -A FORWARD -i eth0 -s 141.71.30.0/23 -j DROP',
    tag: 'iptables',
  },
  {
    id: 'fc-5-40',
    chapterId: 'ch5-netze',
    front: 'Wie funktioniert ein Application Level Gateway (Proxy) und wie schützt eine DMZ das interne Netz?',
    back: 'Ein **Proxy** (Layer 7, z. B. `squid`) trennt jede Verbindung in zwei (Client ↔ Proxy ↔ Server) und ermöglicht Authentisierung, Caching und Inhaltsfilterung. Eine **DMZ (Screened Subnet)** liegt zwischen äußerem und innerem Paketfilter (unterschiedliches OS/Software): Fällt ein DMZ-Server, schützt der innere Filter weiter das interne Netz.',
    tag: 'Proxy & DMZ',
  },
];

export const part2Glossary: GlossaryEntry[] = [
  // Kapitel 4: Dateisysteme & RAID
  {
    id: 'gl-chs-lba',
    term: 'CHS & LBA',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Blockadressierung auf Datenträgern: CHS über physische Koordinaten (Cylinder, Head, Sector; Sektor ab 1), LBA als fortlaufende Blocknummer `0..N-1` (Standard bei HDDs/SSDs).',
    example: 'LBA = (c · H + h) · S + (s - 1)',
    relatedLessonId: 'ch4-festplatten-partitionierung',
  },
  {
    id: 'gl-zugriffszeit',
    term: 'HDD-Zugriffszeit',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Summe aus Positionierzeit (Seek Time des Kopfs), Latenzzeit (Rotation bis zum Sektor) und Übertragungszeit.',
    relatedLessonId: 'ch4-festplatten-partitionierung',
  },
  {
    id: 'gl-mbr-gpt',
    term: 'MBR vs. GPT',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Partitionstabellen-Formate: MBR erlaubt max. 4 primäre Partitionen und 2 TiB; GPT unterstützt > 2 TiB, > 128 Partitionen und redundante Header.',
    relatedLessonId: 'ch4-festplatten-partitionierung',
  },
  {
    id: 'gl-hardlink-softlink',
    term: 'Hard Link vs. Soft Link',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Hard Link (`ln`) teilt denselben Inode innerhalb einer Partition (Link-Count); Soft Link (`ln -s`) besitzt einen eigenen Inode mit dem Zielpfad als Text und funktioniert partitionsübergreifend.',
    example: 'ln -s /var/log/syslog log_link',
    relatedLessonId: 'ch4-datei-verzeichnis',
  },
  {
    id: 'gl-geratedatei-fifo',
    term: 'Gerätedatei & FIFO (Named Pipe)',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'UNIX-Spezialdateien: Blockorientierte (`b`, z. B. `/dev/sda`) und zeichenorientierte (`c`, z. B. Terminal) Hardware-Schnittstellen sowie FIFOs (`p`, `mkfifo`) für synchronisierte Prozesskommunikation.',
    relatedLessonId: 'ch4-datei-verzeichnis',
  },
  {
    id: 'gl-unix-rechte',
    term: 'UNIX-Zugriffsrechte (rwx / Oktal)',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Neun Zugriffsbits (`r=4`, `w=2`, `x=1`) für User (`u`), Group (`g`) und Other (`o`), gesetzt via `chmod`. Bei Verzeichnissen bedeutet `x` Durchqueren (`cd`).',
    example: 'chmod 755 skript.sh',
    relatedLessonId: 'ch4-rechte-benutzer',
  },
  {
    id: 'gl-chmod-chown',
    term: 'chmod / chown / chgrp',
    category: 'Werkzeuge',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'UNIX-Befehle zur Rechteverwaltung: `chmod` ändert Zugriffsbits (oktal/symbolisch), `chown` den Besitzer und `chgrp` die zugeordnete Gruppe (i. d. R. nur root).',
    example: 'chmod u+w,go-x datei.txt',
    relatedLessonId: 'ch4-rechte-benutzer',
  },
  {
    id: 'gl-fat',
    term: 'FAT (File Allocation Table)',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Einfaches Dateisystem mit globaler Cluster-Verkettungstabelle am Partitionsanfang; hohe Kompatibilität, aber langsam bei großen wahlfreien Zugriffen und ohne UNIX-Rechte.',
    relatedLessonId: 'ch4-dateisystem-implementierung',
  },
  {
    id: 'gl-inode',
    term: 'Inode',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Zentrale UNIX-Metadatenstruktur pro Datei (Typ, Rechte, UID/GID, Größe, Link-Count sowie direkte und einfach/zweifach/dreifach indirekte Blockzeiger) — ohne den Dateinamen.',
    relatedLessonId: 'ch4-dateisystem-implementierung',
  },
  {
    id: 'gl-journaling',
    term: 'Journaling',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Schreibverfahren (Ext3/Ext4, NTFS, APFS, XFS), das Änderungen vorab in einem Protokoll (Journal) festhält, um Inkonsistenzen nach Abstürzen zu vermeiden.',
    relatedLessonId: 'ch4-dateisystem-implementierung',
  },
  {
    id: 'gl-vfs',
    term: 'VFS (Virtual File System)',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Kernel-Abstraktionsschicht, über die Anwendungen via einheitlicher POSIX-API (`open`, `read`, `write`) transparent auf verschiedene Dateisysteme zugreifen.',
    relatedLessonId: 'ch4-dateisystem-implementierung',
  },
  {
    id: 'gl-raid',
    term: 'RAID (Level 0 / 1 / 5)',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Verbund physischer Platten zu einem logischen Laufwerk: RAID 0 = Striping (keine Redundanz), RAID 1 = Mirroring (50 % Verlust), RAID 5 = verteilte Parität (`N-1`, 1 Ausfall toleriert).',
    relatedLessonId: 'ch4-raid',
  },
  {
    id: 'gl-lvm',
    term: 'LVM (PV / VG / LV & Extents)',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Logical Volume Management abstrahiert Partitionen: Physical Volumes (`PV`) bilden eine Volume Group (`VG`), aus der Logical Volumes (`LV`) in Extent-Einheiten (`PE`/`LE`, Standard 4 MiB) geschnitten werden.',
    relatedLessonId: 'ch4-lvm-verschluesselung',
  },
  {
    id: 'gl-fde-luks',
    term: 'FDE (LUKS / BitLocker / FileVault)',
    category: 'Dateisysteme & RAID',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Full Disk Encryption verschlüsselt Datenträger-Blöcke transparent unterhalb des Dateisystems und schützt die Vertraulichkeit im ausgeschalteten Zustand.',
    relatedLessonId: 'ch4-lvm-verschluesselung',
  },
  {
    id: 'gl-tar-gpg',
    term: 'tar & gpg',
    category: 'Werkzeuge',
    chapterId: 'ch4-dateisysteme',
    shortDef:
      'Archivierungs- und Verschlüsselungswerkzeuge in der UNIX-Pipe: `tar -cf - "$1"` packt rekursiv nach `stdout`, `gpg -c` verschlüsselt den Stream symmetrisch mit Passwort.',
    example: 'tar -cf - "$1" | gpg -c > "$1.tar.gpg"',
    relatedLessonId: 'ch4-datei-verzeichnis',
  },

  // Kapitel 5: Netze & Layer
  {
    id: 'gl-rechnernetz-vs',
    term: 'Rechnernetz vs. Verteiltes System',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Verbund autonomer Computer: Im Rechnernetz ist die Verteilung für Benutzer sichtbar; im verteilten System macht eine Middleware die Verteilung transparent.',
    relatedLessonId: 'ch5-motivation-klassifikation',
  },
  {
    id: 'gl-kenngroessen',
    term: 'Bandbreite / Baud / Datenrate / RTT',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Bandbreite (Hz) = nutzbare Frequenzspanne; Baud = Signaländerungen/s; Datenrate (Bit/s) = Brutto-Bitrate; Durchsatz = real gemessene Rate; Latenz = einfache Verzögerung; RTT = Hin- und Rücklaufzeit.',
    relatedLessonId: 'ch5-netz-kenngroessen',
  },
  {
    id: 'gl-manchester-64b66b',
    term: 'Manchester- & 64b/66b-Codierung',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Leitungscodierungen für Taktsynchronisation durch garantierte Flankenwechsel: Manchester codiert pro Bit einen Pegelwechsel (50 % Overhead), `64b/66b` nutzt nur 2 Synchronbits pro 64 Nutzbits.',
    relatedLessonId: 'ch5-netz-kenngroessen',
  },
  {
    id: 'gl-fttc-vectoring',
    term: 'FTTC & Vectoring (DSL)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'DSL-Techniken: FTTC verlegt Glasfaser bis zum Outdoor-DSLAM nahe am Kunden; Vectoring rechnet elektromagnetisches Übersprechen benachbarter Kupferadern heraus.',
    relatedLessonId: 'ch5-netz-kenngroessen',
  },
  {
    id: 'gl-osi-modell',
    term: 'ISO/OSI-Referenzmodell & IP-Stack',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      '7-schichtiges theoretisches Netzmodell (Physical, Data Link, Network, Transport, Session, Presentation, Application); der 4-schichtige IP-Stack fasst Session/Presentation/Application sowie L1/L2 zusammen.',
    relatedLessonId: 'ch5-osi-schichtenmodell',
  },
  {
    id: 'gl-kapselung',
    term: 'Kapselung & Protokollstack',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Die Gesamtheit der Protokolle über alle Schichten. Beim Senden fügt jede Schicht eigene Header/Trailer um die Daten der höheren Schicht hinzu, beim Empfänger werden sie schichtweise entfernt.',
    relatedLessonId: 'ch5-osi-schichtenmodell',
  },
  {
    id: 'gl-uebertragungsmedien',
    term: 'Twisted Pair & Glasfaser',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Physische Layer-1-Medien: Twisted Pair (verdrillte Kupferadern, CAT 5/6/7, RJ45/GG45) und Lichtwellenleiter/Glasfaser (Totalreflexion per LED/Laser für `> 1 TBit/s`).',
    relatedLessonId: 'ch5-layer1',
  },
  {
    id: 'gl-modulation-modem',
    term: 'Modulation (AM/FM) & Modem',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Aufprägen digitaler Daten auf ein Trägersignal über Amplitude (AM) oder Frequenz (FM); ein Modem (Modulator/Demodulator) wandelt zwischen Bits und moduliertem Signal.',
    relatedLessonId: 'ch5-layer1',
  },
  {
    id: 'gl-llc-mac',
    term: 'LLC & MAC (Layer 2)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Teilschichten der Sicherungsschicht: LLC verbindet hardwareunabhängig zu Layer 3 und prüft per 32-Bit-CRC; MAC verwaltet Hardware-Adressen, Rahmengrenzen und Medienzugriff.',
    relatedLessonId: 'ch5-layer2',
  },
  {
    id: 'gl-bit-stuffing',
    term: 'Bit Stuffing',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Framing-Verfahren mit Flag `01111110` (`0x7E`): Nach fünf aufeinanderfolgenden `1`-Bits in Nutzdaten fügt der Sender ein `0`-Bit ein, damit Nutzdaten nicht als Frame-Ende gelten.',
    relatedLessonId: 'ch5-layer2',
  },
  {
    id: 'gl-csmacd-csmaca',
    term: 'CSMA/CD vs. CSMA/CA',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Zufallszugriffsverfahren: CSMA/CD (Ethernet) erkennt Kollisionen beim Senden und nutzt exponentiellen Backoff; CSMA/CA (WLAN) vermeidet Kollisionen vorab per Backoff, ACK und optional RTS/CTS.',
    relatedLessonId: 'ch5-layer2',
  },
  {
    id: 'gl-crc-hamming',
    term: 'CRC & Hamming-Distanz',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Fehlerverfahren auf Layer 2: CRC prüft per binärer Polynomdivision (XOR); Hamming-Distanz misst unterschiedliche Bits (`d+1` zum Erkennen, `2d+1` zum Korrigieren von `d` Fehlern).',
    relatedLessonId: 'ch5-layer2',
  },
  {
    id: 'gl-netzkomponenten',
    term: 'Repeater, Hub, Bridge & Switch',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Aktive Koppelelemente: Repeater/Hub verstärken bzw. verteilen Signale auf Layer 1 an alle Ports; Bridge und Switch arbeiten auf Layer 2 anhand gelernter MAC-Adressen.',
    relatedLessonId: 'ch5-layer2',
  },
  {
    id: 'gl-ipv4-cidr',
    term: 'IPv4 & CIDR-Subnetz',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      '32-Bit-Adresse, die per Präfix `/n` bzw. Netzmaske flexibel in `n` Netzbits und `32-n` Hostbits geteilt wird. `IP AND Maske` ergibt die Netzadresse.',
    example: '192.168.178.107/24 -> Maske 255.255.255.0',
    relatedLessonId: 'ch5-layer3',
  },
  {
    id: 'gl-arp',
    term: 'ARP (Address Resolution Protocol)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Ermittelt im lokalen Layer-2-Netz per Broadcast-Request die zur IP-Adresse passende MAC-Adresse und speichert sie temporär im ARP-Cache.',
    example: 'ip neigh show',
    relatedLessonId: 'ch5-layer3',
  },
  {
    id: 'gl-routing-lpm',
    term: 'Longest Prefix Match & Default Gateway',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Router wählen bei mehreren passenden Einträgen die Route mit der längsten Präfixmaske; greift keine spezifische Route, übernimmt die Standardroute `0.0.0.0/0` (Default Gateway).',
    example: 'ip route -> default via 192.168.178.1 dev eno1',
    relatedLessonId: 'ch5-layer3',
  },
  {
    id: 'gl-nat-icmp',
    term: 'NAT, TTL & ICMP (`ping` / `traceroute`)',
    category: 'Werkzeuge',
    chapterId: 'ch5-netze',
    shortDef:
      'NAT übersetzt private IPv4-Adressen am Router (SNAT/DNAT); TTL begrenzt Router-Hops; ICMP liefert Diagnosemeldungen (`Time exceeded`, `Echo Request/Reply`) für `ping` und `traceroute`.',
    example: 'ip addr && ip neigh show && ip route',
    relatedLessonId: 'ch5-layer3',
  },
  {
    id: 'gl-multicast-igmp-pim',
    term: 'Multicast, IGMP, PIM & IGMP Snooping',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'One-to-Many-Paketversand ohne Broadcast: IGMP meldet Gruppenbeitritte (Client ↔ Router), PIM baut Router-Bäume auf und IGMP Snooping lässt Switches gezielt weiterleiten (L2-MAC `33:33:` + letzte 32 Bit bei IPv6).',
    example: 'FF02::1:FF0A:1 -> 33:33:FF:0A:00:01',
    relatedLessonId: 'ch5-ipv6-multicast-ndp',
  },
  {
    id: 'gl-ipv6-header',
    term: 'IPv6-Header & Adressverkürzung',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      '128-Bit-Adressen (8 × 16-Bit-Hex-Blöcke; führende Nullen streichen, `::` höchstens einmal) und fester 40-Byte-Basis-Header mit `Hop Limit`, `Next Header` und `Flow Label`.',
    example: 'ADCF:0005:0:0:0:0:0600:FEDC -> ADCF:5::600:FEDC',
    relatedLessonId: 'ch5-ipv6-multicast-ndp',
  },
  {
    id: 'gl-ipv6-praefixe',
    term: 'IPv6-Präfixe & Scopes',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Wichtigste Präfixe: `2000::/3` (Global Unicast), `FC00::/7` (Unique Local), `FE80::/10` (Link Local, kein Routing), `FF00::/8` (Multicast), `FF02::/16` (Link Local Multicast), `::1` (Loopback).',
    relatedLessonId: 'ch5-ipv6-multicast-ndp',
  },
  {
    id: 'gl-eui64',
    term: 'EUI-64 (Interface-ID-Autokonfiguration)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Leitet eine 64-Bit-IPv6-Interface-ID aus einer 48-Bit-MAC ab: mittig `FF-FE` einfügen und das 7. Bit von links (U/L-Bit, `0x02` im 1. Byte) invertieren.',
    example: '00-12-7F-EB-6B-40 -> FE80::0212:7FFF:FEEB:6B40',
    relatedLessonId: 'ch5-ipv6-multicast-ndp',
  },
  {
    id: 'gl-ndp-solicited-node',
    term: 'NDP & Solicited Node Multicast',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Ersetzt ARP unter IPv6 ohne Broadcast: Neighbor Solicitation geht an `FF02::1:FF` + letzte 24 Bit der Ziel-IPv6; der gesuchte Host antwortet per Unicast-Neighbor-Advertisement.',
    example: '2001:638:614:1700::ABCD:E001 -> FF02::1:FFCD:E001',
    relatedLessonId: 'ch5-ipv6-multicast-ndp',
  },
  {
    id: 'gl-layer4-ports-sockets',
    term: 'Ports, Sockets & Segmente (Layer 4)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Layer 4 ist die erste Ende-zu-Ende-Schicht. 16-Bit-Ports (`0`–`65.535`; Well-known `1`–`1023`, z. B. 25 SMTP, 80 HTTP, 110 POP3) adressieren Prozesse; ein Socket ist `IP + Port`, ein TCP-Segment die Layer-4-PDU.',
    relatedLessonId: 'ch5-layer4-tcp-udp',
  },
  {
    id: 'gl-tcp-handshake',
    term: 'TCP 3-Wege-Handshake & Seq/Ack',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Verbindungsaufbau per `SYN (Seq=x)` → `SYN-ACK (Seq=y, Ack=x+1)` → `ACK (Seq=x+1, Ack=y+1)`. Sequence Numbers sichern Reihenfolge, Acknowledgement Numbers erkennen Paketverluste.',
    relatedLessonId: 'ch5-layer4-tcp-udp',
  },
  {
    id: 'gl-phantom-byte',
    term: 'Phantom Byte (TCP SYN / FIN)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Logisches `+1` im TCP-Sequenznummernraum für `SYN`- und `FIN`-Flags trotz 0 Bytes Nutzdaten, damit Steuersegmente eindeutig per `Ack` quittiert werden können.',
    relatedLessonId: 'ch5-layer4-tcp-udp',
  },
  {
    id: 'gl-tcp-fin-slowstart',
    term: 'TCP-Abbau (FIN) & Slow Start',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Jede Senderichtung endet separat mit `FIN` + `ACK` (dazwischen halb geschlossen). Slow Start beginnt mit kleiner Senderate und steigert sie bis zum ersten Paketverlust.',
    relatedLessonId: 'ch5-layer4-tcp-udp',
  },
  {
    id: 'gl-udp',
    term: 'UDP (User Datagram Protocol)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Verbindungsloses Layer-4-Protokoll mit festem 8-Byte-Header (`Src Port`, `Dst Port`, `Length`, optionale `Checksum`): unzuverlässig ohne Überlastkontrolle, aber minimal-latent für VoIP, Videostreaming und Multicast.',
    relatedLessonId: 'ch5-layer4-tcp-udp',
  },
  {
    id: 'gl-dns',
    term: 'DNS (Domain Name Service)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Hierarchische, verteilte Datenbank (Paul Mockapetris, 1983; UDP Port 53), die Rechnernamen auf IP-Adressen (Forward-Lookup) und umgekehrt (Reverse-Lookup) abbildet und die zentrale `hosts.txt` ablöste.',
    example: 'nslookup -query=A hekate.inform.hs-hannover.de',
    relatedLessonId: 'ch5-dns',
  },
  {
    id: 'gl-fqdn-pqdn',
    term: 'FQDN vs. PQDN',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'FQDN (Fully Qualified Domain Name) bezeichnet den eindeutigen Pfad vom Host bis zur Root-Domain und endet mit `.` (wie ein absoluter Pfad). PQDN (Partially Qualified) ist relativ zur lokal konfigurierten Domain.',
    example: 'www.inform.hs-hannover.de. (FQDN) vs. ssh (PQDN)',
    relatedLessonId: 'ch5-dns',
  },
  {
    id: 'gl-dns-domain-zone',
    term: 'DNS-Domain vs. DNS-Zone',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Jeder Teilbaum im DNS-Baum ist eine Domain. Eine Zone ist der Ausschnitt (Zonendatei), für den ein einzelner Name-Server autorisierend zuständig ist — Subdomains lassen sich in eigene Zonen delegieren.',
    relatedLessonId: 'ch5-dns',
  },
  {
    id: 'gl-dns-rekursiv-iterativ',
    term: 'DNS-Auflösung (Rekursiv vs. Iterativ)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Bei rekursiver Auflösung liefert der Name-Server die komplette Antwort oder einen Fehler (transparent für den Client-Resolver); bei iterativer Auflösung antwortet ein NS lediglich mit einem Verweis auf den nächsten NS.',
    relatedLessonId: 'ch5-dns',
  },
  {
    id: 'gl-dns-record-types',
    term: 'DNS Resource Record Types (A / AAAA / NS / MX / CNAME)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Bestimmen die Art der DNS-Information: `A` (IPv4), `AAAA` (IPv6), `NS` (zuständiger Nameserver), `MX` (Mailserver nach Priorität), `CNAME` (Aliasname). Cache-Antworten gelten als *Non-Authoritative*.',
    example: 'nslookup -query=MX hs-hannover.de',
    relatedLessonId: 'ch5-dns',
  },
  {
    id: 'gl-dns-tools',
    term: 'nslookup, host & dig',
    category: 'Werkzeuge',
    chapterId: 'ch5-netze',
    shortDef:
      'Kommandozeilen-Tools zur DNS-Abfrage: `nslookup` existiert unter Unix und Windows (Standard: Type A, optional `-query=NS|MX|AAAA`); unter Unix stehen zusätzlich `host` und `dig` zur Verfügung.',
    example: 'nslookup -query=NS hs-hannover.de',
    relatedLessonId: 'ch5-dns',
  },
  {
    id: 'gl-dhcp',
    term: 'DHCP (Dynamic Host Configuration Protocol)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Protokoll (RFC 2131, BOOTP-Erweiterung, UDP Server Port 67 / Client Port 68) zur automatischen Zuweisung von IP-Adresse, Netzmaske, Gateway, DNS- und NTP-Servern (automatisch, dynamisch/Lease oder manuell).',
    example: '/etc/dhcp/dhcpd.conf & /var/lib/dhcp/dhcpd.leases',
    relatedLessonId: 'ch5-dhcp',
  },
  {
    id: 'gl-dhcp-dora',
    term: 'DHCP DORA-Ablauf & Leasing',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Vier-Schritte-Konfiguration über MAC-Adressen: `DISCOVER` (Broadcast) → `OFFER` (Unicast/Broadcast) → `REQUEST` (Broadcast) → `ACK`. Bei dynamischer Zuweisung gilt die IP zeitlich begrenzt (*Lease*) und wird ggf. per `RELEASE` freigegeben.',
    relatedLessonId: 'ch5-dhcp',
  },
  {
    id: 'gl-dhcpv6-slaac',
    term: 'DHCPv6, SLAAC & DAD',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'IPv6-Adressbezug: **Stateless (SLAAC)** kombiniert Router-Präfix (RS/RA) mit MAC-basierter IPv6 + **DAD** (Duplicate Address Detection). **Stateful (DHCPv6)** nutzt Multicast (`FF02::1:2` 4-Message: Solicit/Advertise/Request/Reply; `FF02::1:3` 2-Message für Zusatzinfos).',
    relatedLessonId: 'ch5-dhcp',
  },
  {
    id: 'gl-telnet-nvt',
    term: 'Telnet & Network Virtual Terminal (NVT)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'TCP-Protokoll (Port 23) für Terminal-Verbindungen mit NVT zur Abstraktion von Zeichensätzen (ASCII/EBCDIC) und Duplex-Modi. Wegen Klartext-Übertragung und fehlender Authentisierung durch SSH abgelöst; heute nur noch zum Protokolltest.',
    example: 'telnet host 80',
    relatedLessonId: 'ch5-telnet',
  },
  {
    id: 'gl-netcat',
    term: 'netcat (nc)',
    category: 'Werkzeuge',
    chapterId: 'ch5-netze',
    shortDef:
      'Schlanke Linux-Alternative zu `telnet` für direkte TCP/UDP-Verbindungen und das Testen textbasierter Protokolle (Kopf, Leerzeile, Rumpf) — ohne Zeichensatzanpassungen oder Parameter für serielle Leitungen.',
    example: 'nc example.org 80',
    relatedLessonId: 'ch5-telnet',
  },
  {
    id: 'gl-firewall-policy',
    term: 'Firewall & Security Policy',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Steuert den Datenverkehr zwischen Netzen (innen/außen) und setzt eine Sicherheitsrichtlinie durch („Soll überhaupt weitergeleitet werden?“). Praxisstandard ist der **pessimistische Ansatz** (explizit `allow`, Rest verbieten).',
    relatedLessonId: 'ch5-firewalls',
  },
  {
    id: 'gl-paketfilter',
    term: 'Stateless Paketfilter & Filteraktionen',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Bewertet jedes Paket isoliert anhand der Header (L2-Interface, L3-IP, L4-Protokoll/Port/TCP-Flags) in einer geordneten Regelliste (First Match). Aktionen: `allow`/`pass`, `reject` (mit RST/ICMP-Fehler), `drop` (still verwerfen) oder verändern.',
    relatedLessonId: 'ch5-firewalls',
  },
  {
    id: 'gl-stateful-firewall',
    term: 'Stateful Packet Filter (Zustandsbasierte Firewall)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Erweitert Paketfilter um eine Verbindungstabelle (`inner`, `outer`, `protocol`, `state`). Regeln müssen nur für erlaubte Verbindungsaufbauten (`NEW`) geschrieben werden; Antwortpakete bestehender Verbindungen (`ESTABLISHED`) passieren automatisch.',
    relatedLessonId: 'ch5-firewalls',
  },
  {
    id: 'gl-iptables',
    term: 'iptables (Netfilter)',
    category: 'Werkzeuge',
    chapterId: 'ch5-netze',
    shortDef:
      'Linux-Kommandozeilenprogramm für Netfilter im Kernel mit 3 Gruppen (`Filter`, `NAT`, `Mangle`) und 3 Filterketten (`INPUT`, `OUTPUT`, `FORWARD`) inkl. Zustandsmodul `-m state --state NEW|ESTABLISHED,RELATED`.',
    example: 'iptables -A FORWARD -p tcp -d 10.2.0.1 --dport 22 -m state --state NEW -j ACCEPT',
    relatedLessonId: 'ch5-firewalls',
  },
  {
    id: 'gl-ip-spoofing',
    term: 'IP Spoofing',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Angriffstechnik, bei der ein Angreifer von außen eine interne Absender-IP fälscht, um Firewall oder interne Rechner zu täuschen. Schutz auf Layer 2 über die Eingangs-Schnittstelle (`-i eth0` vs. `-i eth1`).',
    example: 'iptables -A FORWARD -i eth0 -s 141.71.30.0/23 -j DROP',
    relatedLessonId: 'ch5-firewalls',
  },
  {
    id: 'gl-alg-proxy',
    term: 'Application Level Gateway (Proxy / squid)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Layer-7-Firewall-Komponente, die Verbindungen als Stellvertreter in zwei getrennte Verbindungen auftrennt (Client ↔ Proxy ↔ Server). Ermöglicht Benutzer-Authentisierung, Caching und Inhaltsfilterung (z. B. `squid` für HTTP).',
    relatedLessonId: 'ch5-firewalls',
  },
  {
    id: 'gl-dmz',
    term: 'DMZ (Demilitarisierte Zone / Screened Subnet)',
    category: 'Netze & Layer',
    chapterId: 'ch5-netze',
    shortDef:
      'Abgeschottetes Zwischennetz für von außen erreichbare Server (Web, Mail, ALG/Proxy) zwischen äußerem und innerem Paketfilter (idealerweise unterschiedliches OS/Software). Alternative: 1 Paketfilter mit 3 Interfaces (Single Point of Failure).',
    relatedLessonId: 'ch5-firewalls',
  },
];
