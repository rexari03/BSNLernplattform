import { ExerciseItem, Flashcard, GlossaryEntry } from '../../types/course';

export const part1Exercises: ExerciseItem[] = [
  {
    id: 'ex-bsn-u2-3a-sjf',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 3a',
    title: 'Begründung: Warum minimiert Shortest Job First (SJF) die Ø Wartezeit?',
    chapterId: 'ch2-prozesse',
    difficulty: 'klausur',
    prompt:
      'Begründe mathematisch nachvollziehbar, warum der Scheduling-Algorithmus **Shortest Job First (SJF)** bei bekannten Ausführungszeiten die durchschnittliche Wartezeit aller Prozesse minimiert.',
    hints: [
      'Überlege dir, wie oft die Laufzeit `T(1)` des allerersten Prozesses in die Warte- bzw. Endzeiten der übrigen `n` Prozesse eingeht.',
      'Stelle die Gesamtsumme für 5 Prozesse als gewichtete Summe mit den Faktoren `5, 4, 3, 2, 1` auf.',
    ],
    solutionCode: `Beispiel für n = 5 Prozesse in Ausführungsreihenfolge (1) bis (5):
Gesamtsumme der Endzeiten = 5·T(1) + 4·T(2) + 3·T(3) + 2·T(4) + 1·T(5)

Erklärung:
- Prozess (1) geht mit seiner Laufzeit T(1) bei allen 5 Prozessen ein.
- Prozess (2) geht noch bei 4 Prozessen ein usw.
- Um diese gewichtete Summe zu minimieren, müssen die größten Multiplikatoren
  mit den kleinsten Ausführungszeiten T(i) kombiniert werden -> Sortierung aufsteigend nach Laufzeit!`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Der zuerst ausgeführte Prozess verzögert alle `n` Prozesse (Gewicht `n`), der zweite noch `(n - 1)` Prozesse usw.',
      'Eine gewichtete Summe wird genau dann minimal, wenn die größten Gewichte mit den kleinsten Werten (`T(1) <= T(2) <= ... <= T(n)`) multipliziert werden.',
      'Durch Sortieren der Prozesse nach aufsteigender Ausführungszeit wird die durchschnittliche Wartezeit mathematisch minimal.',
    ],
  },
  {
    id: 'ex-bsn-u2-3b-overhead',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 3b',
    title: 'Dispatcher-Overhead bei gegebener Zeitscheibe berechnen',
    chapterId: 'ch2-prozesse',
    difficulty: 'klausur',
    prompt:
      'Berechne den prozentualen Verwaltungsoverhead der CPU, wenn die **Zeitscheibe 40 ms** und die **Umschaltzeit des Dispatchers 10 ms** beträgt.',
    hints: [
      'Ein vollständiger Zyklus eines Prozesses besteht aus der nutzbaren Zeitscheibe PLUS der Umschaltzeit des Dispatchers.',
      'Teile die Umschaltzeit durch diese Gesamtdauer eines Zyklus.',
    ],
    solutionCode: `Gegeben:
  Zeitscheibe (Nutzzeit) = 40 ms
  Dispatcher-Umschaltzeit = 10 ms

Rechnung:
  Gesamtdauer pro Zyklus = 40 ms + 10 ms = 50 ms
  Overhead = 10 ms / 50 ms = 0,20 = 20 %`,
    solutionLanguage: 'text',
    explanationPoints: [
      'Ein vollständiger Ausführungszyklus umfasst `40 ms` Rechenzeit plus `10 ms` Kontextwechsel = `50 ms`.',
      'Der Anteil des Dispatchers beträgt `10 ms / 50 ms = 20 %`.',
      'Ergebnis: **20 % der CPU-Zeit** werden für den reinen Verwaltungsoverhead verbraucht.',
    ],
  },
  {
    id: 'ex-bsn-u2-3c-zeitscheibe',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 3c',
    title: 'Zielkonflikt: Warum die Zeitscheibe nicht stark vergrößern?',
    chapterId: 'ch2-prozesse',
    difficulty: 'basis',
    prompt:
      'Warum ist es trotz des geringeren prozentualen Dispatcher-Overheads nicht sinnvoll, die Zeitscheibe stark zu vergrößern (z. B. auf **500 ms**)?',
    hints: [
      'Denke an interaktive Anwendungen (Maus, Tastatur, GUI) auf einem Arbeitsplatzrechner.',
      'Was passiert, wenn mehrere Prozesse auf die CPU warten, während ein Prozess 500 ms am Stück rechnet?',
    ],
    explanationPoints: [
      'Eine sehr große Zeitscheibe senkt zwar rechnerisch den prozentualen Dispatcher-Overhead.',
      'Gleichzeitig verschlechtert sich jedoch das **Antwortverhalten (Interaktivität / Responsiveness)** des Systems drastisch.',
      'Interaktive Aufgaben und GUI-Prozesse müssen warten, bis der rechnende Prozess seine Zeitscheibe aufgebraucht hat — bei `500 ms` entstehen spürbare Verzögerungen und Ruckler.',
    ],
  },
  {
    id: 'ex-bsn-u2-4-hintergrund',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 4',
    title: 'Hintergrundprozesse (`&`) und Rettung bei vergessenem `&`',
    chapterId: 'ch2-prozesse',
    difficulty: 'basis',
    prompt:
      'Warum ist das **`&`** am Ende eines Shell-Befehls wichtig — und mit welcher Schrittfolge rettest du die Situation, wenn du es beim Start eines lang laufenden Programms vergessen hast?',
    hints: [
      'Überlege, wie sich die Shell standardmäßig verhält, wenn sie ein externes Programm im Vordergrund startet.',
      'Welche Tastenkombination sendet `suspend`, und welcher Shell-Befehl setzt den pausierten Job im Hintergrund fort?',
    ],
    solutionCode: `# Direkt richtig im Hintergrund starten:
langes_programm &

# Falls "&" vergessen wurde (Shell blockiert):
# 1. STRG + Z drücken  -> pausiert (suspend) den Vordergrundprozess
# 2. bg eingeben       -> lässt den pausierten Prozess im Hintergrund weiterlaufen`,
    solutionLanguage: 'bash',
    explanationPoints: [
      'Ein angehängtes **`&`** startet das Programm asynchron als **Hintergrundprozess** — das Terminalfenster bleibt sofort für weitere Eingaben nutzbar.',
      'Wurde `&` vergessen, pausiert **`STRG + Z`** den laufenden Vordergrundprozess und gibt die Shell wieder frei.',
      'Anschließend versetzt **`bg`** den pausierten Prozess in den Hintergrund, sodass er dort weiterläuft.',
    ],
  },
  {
    id: 'ex-bsn-u2-5-wildcards',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 5',
    title: 'Dateien effizient in der Shell sortieren vs. GUI-Dateimanager',
    chapterId: 'ch1-einfuehrung-shell',
    difficulty: 'basis',
    prompt:
      'Erkläre anhand eines konkreten Befehls, wie alle Dateien eines Benutzers (z. B. Präfix `olaf`) in der Shell in ein Verzeichnis `olaf/` verschoben werden und warum dies dem grafischen Dateimanager überlegen ist.',
    hints: [
      'Welches Shell-Metazeichen dient als Platzhalter (Wildcard) für beliebige Zeichenketten?',
      'Vergleiche den manuellen Aufwand bei 10 vs. 10.000 Dateien.',
    ],
    solutionCode: `mv olaf* olaf/`,
    solutionLanguage: 'bash',
    explanationPoints: [
      'Der Stern-Platzhalter `*` (Wildcard) in `mv olaf* olaf/` erfasst alle passenden Dateien in einem einzigen Schritt.',
      'Im grafischen Dateimanager müssen Dateien einzeln oder mühsam per Mausauswahl markiert werden.',
      'In der Shell dauert derselbe Befehl nur Sekunden — unabhängig davon, ob 10 oder 10.000 Dateien vorliegen.',
    ],
  },
  {
    id: 'ex-bsn-u2-6-script-exist',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 6',
    title: 'Shell-Skript: Parameteranzahl & Dateiexistenz prüfen',
    chapterId: 'ch1-einfuehrung-shell',
    difficulty: 'klausur',
    prompt:
      'Schreibe ein ausführbares Bash-Skript, das **genau einen Parameter** erwartet (bei falscher Anzahl Fehlermeldung + `exit 1`) und anschließend prüft, ob die übergebene Datei existiert.',
    starterCode: `#!/bin/bash
# TODO: 1. Prüfen, ob genau 1 Parameter ($#) übergeben wurde
# TODO: 2. Prüfen, ob Datei $1 existiert (-e) und Meldung ausgeben`,
    hints: [
      'Die Anzahl der übergebenen Parameter steht in `$#`; Zahlenvergleich erfolgt mit `-ne`.',
      'Der Test-Operator `-e "$1"` prüft, ob das Verzeichnis oder die Datei existiert.',
      'Denke daran, die Parameter in doppelte Anführungszeichen (`"$1"`) zu setzen, falls Dateinamen Leerzeichen enthalten.',
    ],
    solutionCode: `#!/bin/bash
# 1. Überprüfen, ob genau ein Parameter übergeben wurde
if [ "$#" -ne 1 ]; then
    echo "Fehler: Falsche Parameteranzahl!"
    echo "Nutzung: $0 <dateiname>"
    exit 1
fi

# 2. Prüfen, ob die Datei existiert
if [ -e "$1" ]; then
    echo "$1 existiert!"
else
    echo "$1 existiert nicht!"
fi`,
    solutionLanguage: 'bash',
    explanationPoints: [
      'Der Shebang `#!/bin/bash` legt den Interpreter fest.',
      '`[ "$#" -ne 1 ]` fängt fehlende oder überzählige Argumente ab und liefert mit `exit 1` einen Fehler-Exit-Code zurück.',
      '`[ -e "$1" ]` prüft die Existenz von `$1` (für explizit reguläre Dateien nutzt man `-f`, für Verzeichnisse `-d`).',
    ],
  },
  {
    id: 'ex-bsn-u2-7-bereit-blockiert',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 7',
    title: 'Zustandsautomat: Warum kein Übergang „Bereit -> Blockiert“?',
    chapterId: 'ch2-prozesse',
    difficulty: 'klausur',
    prompt:
      'Begründe präzise, warum es im Prozesszustandsmodell **keinen direkten Übergang** vom Zustand **Bereit** in den Zustand **Blockiert** gibt.',
    hints: [
      'Wodurch wird ein Wechsel in den Zustand „Blockiert“ überhaupt ausgelöst?',
      'Kann ein Prozess in der Bereit-Liste Befehle ausführen?',
    ],
    explanationPoints: [
      'Ein Prozess wechselt in den Zustand **Blockiert**, wenn er auf ein externes Ereignis oder eine E/A-Operation warten muss.',
      'Um ein solches Ereignis anzufordern, muss der Prozess aktiv **Befehle ausführen** (z. B. einen Systemaufruf absetzen).',
      'Befehle ausführen kann ein Prozess jedoch ausschließlich im Zustand **Rechnend** (Laufend). Im Zustand **Bereit** wartet er passiv auf die CPU.',
      'Der einzig erlaubte Pfad lautet daher: **`Bereit -> Rechnend -> Blockiert`**.',
    ],
  },
  {
    id: 'ex-bsn-u2-8-assembler',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 8',
    title: 'Warum sind Teile des Dispatchers in Assembler geschrieben?',
    chapterId: 'ch2-prozesse',
    difficulty: 'klausur',
    prompt:
      'Erkläre, warum moderne Betriebssysteme zwar überwiegend in C geschrieben sind, hardwarenahe Teile des **Dispatchers** jedoch weiterhin in **Assembler** umgesetzt werden.',
    hints: [
      'Was muss der Dispatcher bei einem Kontextwechsel exakt sichern und wiederherstellen?',
      'Welche Kontrolle bieten Hochsprachen wie C, Java oder Python über einzelne CPU-Register?',
    ],
    explanationPoints: [
      '**Direkter Hardware-Zugriff:** Ein Kontextwechsel erfordert das exakte Sichern und Laden einzelner CPU-Register, des Programmzählers (`PC`) und des Stack-Zeigers.',
      '**Fehlende Kontrolle in Hochsprachen:** Höhere Programmiersprachen abstrahieren Register und Stack-Zeiger bewusst — nur **Assembler** garantiert volle Kontrolle und maximale Performance bei diesen Operationen.',
    ],
  },
  {
    id: 'ex-bsn-u2-9-sleep',
    sheetTitle: 'Übungsblatt 2: Prozesse & Shell',
    taskNumber: 'Aufgabe 9a–9c',
    title: 'Synchron vs. Asynchron: `sleep 10`, `sleep 10 &` und Elternprozess',
    chapterId: 'ch2-prozesse',
    difficulty: 'klausur',
    prompt:
      'Ein Shell-Skript führt vor einer abschließenden `echo`-Meldung den Befehl `sleep` aus:\n' +
      '**a)** Wie lange dauert es bei `sleep 10` bis zur Meldung und warum?\n' +
      '**b)** Wie lange dauert es bei `sleep 10 &` bis zur Meldung und warum?\n' +
      '**c)** Welcher Prozess ist der Elternprozess von `sleep` und warum?\n' +
      '(Hinweis: Im ursprünglichen Vorlesungs-Übungsblatt bricht der Notizblock am Ende nach der Überschrift „Aufgabe 10a“ ohne Text ab — alle vorhandenen Teilaufgaben 9a–9c sind hier vollständig aufbereitet.)',
    hints: [
      'Vergleiche synchrone Vordergrund-Ausführung (`sleep 10`) mit asynchroner Hintergrund-Ausführung (`sleep 10 &`).',
      'Wer startet den `sleep`-Prozess per `fork()`?',
    ],
    solutionCode: `#!/bin/bash
# Variante a) synchron:
sleep 10
echo "Meldung erscheint nach genau 10 Sekunden"

# Variante b) asynchron im Hintergrund:
sleep 10 &
echo "Meldung erscheint sofort (0 Sekunden)"`,
    solutionLanguage: 'bash',
    explanationPoints: [
      '**a) `sleep 10`:** Es dauert genau **10 Sekunden**. `sleep` wartet synchron die angegebene Sekundenzahl; das Skript blockiert solange, bevor `echo` folgt.',
      '**b) `sleep 10 &`:** Die Meldung erscheint **sofort**. Durch `&` läuft `sleep 10` asynchron als Hintergrundprozess; das Hauptskript läuft weiter, gibt `echo` aus und beendet sich.',
      '**c) Elternprozess:** Der Elternprozess von `sleep` ist das **ausführende Skript**, da der erzeugende Prozess im UNIX-Prozessbaum automatisch zum Elternprozess des gestarteten Kindprozesses wird.',
    ],
  },
  {
    id: 'ex-bsn-u3-3-shell-tools',
    sheetTitle: 'Übungsblatt 3: Shell & Hauptspeicher (RAM)',
    taskNumber: 'Aufgabe 3a–3d',
    title: 'Dateisuche (`find`), Speicherbelegung (`du`, `sort`, `head`) & `sort -f`',
    chapterId: 'ch1-einfuehrung-shell',
    difficulty: 'basis',
    prompt:
      'Löse folgende Praxisaufgaben in der UNIX-Shell:\n' +
      '**a & b)** Finde im Home-Verzeichnis (`~`) alle Java- (`.java`), Python- (`.py`) und MP3-Dateien (`.mp3`).\n' +
      '**c)** Gib die Gesamtgröße deines Home-Verzeichnisses in MB aus und ermittle anschließend die **10 größten** Dateien/Verzeichnisse darin.\n' +
      '**d)** Sortiere die Datei `schausteller` unabhängig von Groß- und Kleinschreibung.',
    hints: [
      'Nutze `find ~ -name "..."` für die rekursive Suche ab dem Home-Verzeichnis.',
      'Für die Gesamtgröße in MB hilft `du -sm ~`; für die Top 10 kombiniere `du -a ~`, `sort -nr` und `head -n 10` per Pipe.',
      'Welches Flag von `sort` faltet Groß-/Kleinschreibung zusammen (fold case)?',
    ],
    solutionCode: `# a & b) Suche nach Dateiendungen im Home-Verzeichnis
find ~ -name "*.java"
find ~ -name "*.py"
find ~ -name "*.mp3"

# c) Gesamtgröße in MB (-s: summary, -m: Megabyte)
du -sm ~

# c) Die 10 größten Dateien/Verzeichnisse (-a: alle, -nr: numerisch absteigend)
du -a ~ | sort -nr | head -n 10

# d) Sortieren ohne Beachtung von Groß-/Kleinschreibung (-f: fold case)
sort -f schausteller`,
    solutionLanguage: 'bash',
    explanationPoints: [
      '`find ~ -name "*.java"` setzt das Muster in Anführungszeichen, damit die Shell `*` nicht vorab im aktuellen Verzeichnis expandiert.',
      '`du -sm ~` fasst den Platzbedarf zusammen (`-s`) und gibt ihn in Megabyte (`-m`) aus.',
      '`du -a ~ | sort -nr | head -n 10` listet alle Einträge, sortiert numerisch (`-n`) absteigend (`-r`) und schneidet nach 10 Zeilen ab.',
      '`sort -f` ignoriert Groß- und Kleinschreibung („fold case“).',
    ],
  },
  {
    id: 'ex-bsn-u3-4-paging-grundlagen',
    sheetTitle: 'Übungsblatt 3: Shell & Hauptspeicher (RAM)',
    taskNumber: 'Aufgabe 4a–4d',
    title: '32-Bit-Paging-Bitzerlegung, MMU-Ablauf, Zweierpotenzen & Swapping vs. Paging',
    chapterId: 'ch3-hauptspeicher',
    difficulty: 'klausur',
    prompt:
      'Gegeben ist ein **32-Bit-System** mit einer **Seitengröße von 8 KB**.\n' +
      '**a)** Wie viele Bits entfallen auf den Offset und wie viele auf die Seitennummer?\n' +
      '**b)** Beschreibe die 3 Schritte der Adressübersetzung durch die MMU.\n' +
      '**c)** Warum wählt man Seitengrößen immer als Zweierpotenzen?\n' +
      '**d)** Worin unterscheiden sich Swapping und Paging?',
    hints: [
      'Rechne `8 KB` in Bytes und als Zweierpotenz `2^k` um (`1 KB = 1024 Bytes`).',
      'Denke bei der MMU an: Zerlegen -> Nachschlagen -> Zusammensetzen.',
    ],
    solutionCode: `a) Bit-Aufteilung (32-Bit-Adresse, Seitengröße 8 KB):
   8 KB = 8192 Bytes = 2^13 Bytes
   -> Offset (Versatz): 13 Bits
   -> Seitennummer:     32 Bits - 13 Bits = 19 Bits`,
    solutionLanguage: 'text',
    explanationPoints: [
      '**a)** `8 KB = 8192 Bytes = 2^13 Bytes` -> **13 Bits für den Offset**; verbleibende `32 - 13 =` **19 Bits für die Seitennummer**.',
      '**b) MMU-Ablauf:** (1) Zerlegen der 32-Bit-Adresse in 19-Bit-Seitennummer und 13-Bit-Offset; (2) Nachschlagen der physischen Rahmennummer in der Seitentabelle; (3) Zusammensetzen von Rahmennummer + unverändertem Offset.',
      '**c) Zweierpotenzen (`2^k`):** Im Binärsystem bilden die unteren `k` Bits automatisch den Offset und die oberen Bits die Seitennummer — keine teuren Divisionsschaltungen nötig.',
      '**d) Swapping vs. Paging:** Swapping lagert ganze Prozesse vollständig ein/aus; Paging lagert feingranular nur einzelne Seiten fester Größe ein/aus.',
    ],
  },
  {
    id: 'ex-bsn-u3-6-seitentabelle',
    sheetTitle: 'Übungsblatt 3: Shell & Hauptspeicher (RAM)',
    taskNumber: 'Aufgabe 6a–6b',
    title: 'Adressübersetzung mit konkreter Seitentabelle (inkl. Page Fault)',
    chapterId: 'ch3-hauptspeicher',
    difficulty: 'klausur',
    prompt:
      'Ein System verwendet eine Seitengröße von **1024 Bytes**.\n' +
      '**a)** Wie viele Bits werden für die Adresse innerhalb einer Seite (Offset) benötigt?\n' +
      '**b)** Übersetze mithilfe der Seitentabelle (`Seite 011 -> Rahmen 00`, `Seite 100 -> Rahmen 10`, `Seite 101 -> ausgelagert`) die folgenden drei 13-Bit logischen Adressen in physische Adressen:\n' +
      '1) `0110001101001`\n' +
      '2) `1001001111000`\n' +
      '3) `1010111001111`',
    hints: [
      'Schreibe `1024` als Zweierpotenz `2^k` -> `k` ist die Anzahl der hinteren Offset-Bits.',
      'Teile jede 13-Bit-Adresse in `3 Bit Seitennummer | 10 Bit Offset`.',
      'Prüfe bei Seite `101`, ob ein gültiger Rahmen im RAM vorliegt.',
    ],
    solutionCode: `a) Seitengröße = 1024 Byte = 2^10 Byte -> 10 Bits für den Offset.

b) Aufteilung der 13-Bit-Adressen in [3 Bit Seitennummer | 10 Bit Offset]:
1) 011 0001101001 -> Seite 011 -> Rahmen 00 -> Physisch: 000001101001
2) 100 1001111000 -> Seite 100 -> Rahmen 10 -> Physisch: 101001111000
3) 101 0111001111 -> Seite 101 -> ausgelagert! -> Keine physische Adresse (Seitenfehler / Page Fault)`,
    solutionLanguage: 'text',
    explanationPoints: [
      '**a)** `1024 = 2^10` -> genau **10 Bits** adressieren jedes Byte innerhalb einer Seite.',
      '**b.1)** `011 | 0001101001`: Seite `011` liegt in Rahmen `00` -> physische Adresse **`000001101001`**.',
      '**b.2)** `100 | 1001111000`: Seite `100` liegt in Rahmen `10` -> physische Adresse **`101001111000`**.',
      '**b.3)** `101 | 0111001111`: Seite `101` ist laut Seitentabelle **ausgelagert** -> die MMU löst einen **Seitenfehler (Page Fault)** aus, damit das OS die Seite nachlädt.',
    ],
  },
];

export const part1Flashcards: Flashcard[] = [
  {
    id: 'fc-bsn-1-1',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Wie lautet die Kern-Definition eines Betriebssystems?',
    back: 'Software, die die gleichzeitige, komfortable und hardwareunabhängige Nutzung des Rechners ermöglicht — inklusive der Verbindungen zur Außenwelt (Anwendungen und Anwender).',
    tag: 'Grundlagen OS',
  },
  {
    id: 'fc-bsn-1-2',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Welche 3 Schichten liegen im UNIX-Aufbau über der Hardware — und was ist „UNIX im engeren Sinne“?',
    back: '1. Benutzerschnittstelle (GUIs, Shells — für normale Apps nicht Teil des OS)\n2. Bibliotheken (Standard- & Spezialbibliotheken)\n3. Kernel („UNIX im engeren Sinne“ — darf als einziger alles und ist nur über Systemaufrufe nutzbar).',
    tag: 'UNIX-Aufbau',
  },
  {
    id: 'fc-bsn-1-3',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Wie groß ist eine adressierbare Speicherzelle im RAM und der gesamte virtuelle 64-Bit-Adressraum?',
    back: '1 Speicherzelle = 1 Byte. Bei 64-Bit-Adressen umfasst der virtuelle Adressraum 2^64 Bytes (= 16 Exabyte). Die MMU übersetzt ihn in den physischen RAM.',
    tag: 'Adressraum',
  },
  {
    id: 'fc-bsn-1-4',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Polling vs. Interrupts: Worin liegt der Unterschied?',
    back: 'Beim Polling fragen Programme regelmäßig aktiv nach Ereignissen (kostet CPU-Zeit). Bei Interrupts wird die CPU erst unterbrochen, wenn ein Ereignis tatsächlich eintritt, und springt in eine Kernel-Routine.',
    tag: 'Interrupts',
  },
  {
    id: 'fc-bsn-1-5',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Nenne die 6 Schritte eines Interrupt-Ablaufs.',
    back: '1. Rücksprungadresse sichern\n2. Einsprungadresse der Routine in PC kopieren\n3. Wechsel in den System-Mode\n4. Ereignis behandeln\n5. Alten CPU-Zustand wiederherstellen\n6. PC = Rücksprungadresse.',
    tag: 'Interrupts',
  },
  {
    id: 'fc-bsn-1-6',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Wie funktionieren Systemaufrufe technisch, um vom User-Mode in den System-Mode zu wechseln?',
    back: 'Sie prüfen und kopieren die Parameter an definierte Stellen und lösen dann einen Software-Interrupt aus. Dadurch wechselt die CPU kontrolliert in den System-Mode zur Kernel-Routine.',
    tag: 'Systemaufrufe',
  },
  {
    id: 'fc-bsn-1-7',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Wozu dienen `type <cmd>` und `which <cmd>` in der Shell?',
    back: '`type` prüft, ob ein Kommando intern (Built-in) oder extern ist. `which` zeigt den genauen Dateipfad eines externen Programms in `$PATH`.',
    tag: 'Shell',
  },
  {
    id: 'fc-bsn-1-8',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Worin unterscheiden sich `;`, `&&` und `$?` in der Shell?',
    back: '`;` führt Befehle immer sequentiell aus. `&&` startet das zweite Kommando nur bei Erfolg (Exit Code `0`). `$?` enthält den Exit Code des letzten Befehls (`0` = Erfolg, `>= 1` = Fehler).',
    tag: 'Shell',
  },
  {
    id: 'fc-bsn-1-9',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Nenne die 3 Standard-Datenströme (inkl. Nummer) und die Bedeutung von `2>&1`.',
    back: '0 = `stdin` (Tastatur), 1 = `stdout` (Terminal), 2 = `stderr` (Terminal). `> out 2>&1` lenkt `stdout` in `out` und koppelt `stderr` auf dasselbe Ziel wie `stdout`.',
    tag: 'Datenströme',
  },
  {
    id: 'fc-bsn-1-10',
    chapterId: 'ch1-einfuehrung-shell',
    front: 'Unterschied zwischen `\'...\'`, `"..."` und `$(...)` in Bash?',
    code: `echo 'a $x'
echo "a $x"
res=$(ls)`,
    back: '`\'...\'`: komplett wörtlich (keine Ersetzung).\n`"..."`: ein Wort, aber Variablen `$x` werden ersetzt.\n`$(...)`: führt Kommando aus und setzt seine Ausgabe ein.',
    tag: 'Quoting',
  },
  {
    id: 'fc-bsn-2-1',
    chapterId: 'ch2-prozesse',
    front: 'Wie unterscheidet sich Multiprogramming (1960er) von Timesharing (MULTICS, 1963)?',
    back: 'Multiprogramming wechselt die CPU nur, wenn ein Prozess blockiert (Latenz bleibt hoch). Timesharing unterteilt CPU-Zeit in feste Zeitscheiben und erzwingt regelmäßige Wechsel.',
    tag: 'Historie',
  },
  {
    id: 'fc-bsn-2-2',
    chapterId: 'ch2-prozesse',
    front: 'Warum entstanden MINIX und später Linux?',
    back: 'Nach dem Ende von AT&Ts Monopol wurden System V und BSD kostenpflichtig. Andrew Tanenbaum entwickelte mit MINIX ein kostenfreies, POSIX-kompatibles System für Intel 80386.',
    tag: 'Historie',
  },
  {
    id: 'fc-bsn-2-3',
    chapterId: 'ch2-prozesse',
    front: 'Welche Informationen stehen im Prozesskontrollblock (PCB)?',
    back: 'PID, PPID, UID/GID, CPU-Register (inkl. PC), Scheduling-Zustand & Priorität, offene Dateien (inkl. Lese-/Schreibposition), Arbeitsverzeichnis, Ressourcenlimits (Locks) und Terminal.',
    tag: 'PCB',
  },
  {
    id: 'fc-bsn-2-4',
    chapterId: 'ch2-prozesse',
    front: 'Warum gibt es keinen direkten Zustandsübergang „Bereit -> Blockiert“?',
    back: 'Um zu blockieren, muss ein Prozess ein Ereignis / E/A aktiv anfordern und dafür Code ausführen. Code läuft aber nur im Zustand „Rechnend“. Erlaubter Weg: Bereit -> Rechnend -> Blockiert.',
    tag: 'Zustände',
  },
  {
    id: 'fc-bsn-2-5',
    chapterId: 'ch2-prozesse',
    front: 'Wie unterscheiden sich Scheduler und Dispatcher?',
    back: 'Der Scheduler wählt den nächsten Prozess aus der Bereit-Liste (Strategie). Der Dispatcher führt den Kontextwechsel durch: laufenden Prozess anhalten, PCB sichern, nächsten PCB laden & starten (teils in Assembler).',
    tag: 'Scheduling',
  },
  {
    id: 'fc-bsn-2-6',
    chapterId: 'ch2-prozesse',
    front: 'Wie berechnet man den Dispatcher-Overhead?',
    back: 'Overhead = Umschaltzeit / (Zeitscheibe + Umschaltzeit). Beispiel: 10 ms / (40 ms + 10 ms) = 20 %.',
    tag: 'Scheduling',
  },
  {
    id: 'fc-bsn-2-7',
    chapterId: 'ch2-prozesse',
    front: 'Nenne 5 Scheduling-Strategien und ihre Kernaussage.',
    back: 'Round Robin (feste Zeitscheiben, fair), Priority (höchste Prio zuerst, Starvation-Gefahr), Shortest Process/Job First (minimale Ø Wartezeit), Lottery (Zufallslose), Fair Share (Verteilung pro Benutzer).',
    tag: 'Scheduling',
  },
  {
    id: 'fc-bsn-2-8',
    chapterId: 'ch2-prozesse',
    front: 'Was macht `fork()`, und welcher UNIX-Prozess ist die einzige Ausnahme?',
    back: '`fork()` ist in UNIX der einzige Weg, neue Prozesse zu erzeugen und erstellt eine identische Kopie (Kind-Prozess) des Eltern-Prozesses. Einzige Ausnahme: `init`/`systemd` mit PID 1.',
    tag: 'UNIX-Prozesse',
  },
  {
    id: 'fc-bsn-2-9',
    chapterId: 'ch2-prozesse',
    front: 'Welche Wirkung haben STRG + C, STRG + Z, `bg`, `fg`, `killall` und `nice`?',
    back: 'STRG + C (`kill`/Abbruch), STRG + Z (`suspend`/Pause), `bg` (im Hintergrund weiter), `fg` (in Vordergrund), `killall` (beendet nach Name statt PID), `nice` (niedrigere Scheduling-Priorität).',
    tag: 'Signale & Tools',
  },
  {
    id: 'fc-bsn-3-1',
    chapterId: 'ch3-hauptspeicher',
    front: 'Welche beiden Schutzziele setzt die MMU durch?',
    back: '1. Horizontale Trennung (Prozessisolation): Prozess darf nicht auf fremden Prozess-Speicher zugreifen.\n2. Vertikale Hierarchie: Anwendungsprozess darf nicht auf Kernel-Speicher zugreifen.',
    tag: 'MMU',
  },
  {
    id: 'fc-bsn-3-2',
    chapterId: 'ch3-hauptspeicher',
    front: 'Welche Aufgaben haben Compiler, Binder (Linker) und Lader (Loader) bei der Adressumwandlung?',
    back: 'Compiler: Namen -> numerische Programmadressen.\nBinder: verknüpft Objektdateien über relative Adressen & Basisregister.\nLader: passt Basisregister beim Start für reale RAM-Position an.',
    tag: 'Adressumwandlung',
  },
  {
    id: 'fc-bsn-3-3',
    chapterId: 'ch3-hauptspeicher',
    front: 'Welche 6 Bereiche hat der logische Adressraum eines Prozesses?',
    back: 'Statisch (fest): Text (Code), Data (initialisiert), BSS (uninitialisiert, mit 0 belegt).\nDynamisch: Heap (`malloc`/`new`), Stack (lokale Var., `argv[]`, `env[]`).\nGeschützt ganz oben: Kern-Speicher.',
    tag: 'Speicheraufbau',
  },
  {
    id: 'fc-bsn-3-4',
    chapterId: 'ch3-hauptspeicher',
    front: 'Interne vs. externe Fragmentierung & die 3 Fit-Strategien?',
    back: 'Intern = ungenutzter Rest innerhalb fester Partitionen. Extern = kleine Lücken zwischen dynamischen Blöcken (Gegenmittel: Speicherkompaktierung). Fit: First-Fit (erste), Best-Fit (passendste), Next-Fit (ab letzter Zuweisung).',
    tag: 'Partitionierung',
  },
  {
    id: 'fc-bsn-3-5',
    chapterId: 'ch3-hauptspeicher',
    front: 'Wie funktioniert die Adressübersetzung beim Paging (inkl. TLB)?',
    back: 'Seitennummer `p = a div G`, Offset `d = a mod G`. Bei `G = 2^k` bilden die unteren `k` Bits den Offset. Seitentabelle (gecacht im TLB der MMU) liefert Frame `f`; physische Adresse = `f · G + d`.',
    tag: 'Paging',
  },
  {
    id: 'fc-bsn-3-6',
    chapterId: 'ch3-hauptspeicher',
    front: 'Wie übersetzt Intels hybrides Memory Management Adressen?',
    back: 'Zweistufig: Erst **Segmentierung** (logische Adresse -> lineare Adresse per `Basis + Offset`), danach **Paging** über Page Directory & Page Table (lineare Adresse -> physischer RAM).',
    tag: 'Segmentierung',
  },
  {
    id: 'fc-bsn-3-7',
    chapterId: 'ch3-hauptspeicher',
    front: 'Welche 4 Schritte passieren bei einem Seitenfehler (Page Fault)?',
    back: '1. Seitenfehler-Interrupt (`t_1`)\n2. Prozess blockiert, ggf. andere Seite auslagern (`t_AUS`)\n3. Gesuchte Seite von Platte in RAM laden (`t_EIN`)\n4. Seitentabelle aktualisieren, Prozess wieder bereit (`t_AKT`) -> dauert Millisekunden!',
    tag: 'Demand Paging',
  },
  {
    id: 'fc-bsn-3-8',
    chapterId: 'ch3-hauptspeicher',
    front: 'Nenne den Aufbau des 64-Bit-Linux-Adressraums von unten nach oben.',
    back: '4 MB Zero Page -> Code, BSS, DATA -> Heap (wächst hoch) -> Zufallslücken -> Shared Libraries (DSO) -> Stack (ab 128 TB, wächst runter) -> Kernel/VDSO/vsyscall (ab 16 EB - 128 TB).',
    tag: 'Linux RAM',
  },
];

export const part1Glossary: GlossaryEntry[] = [
  {
    id: 'gl-kernel',
    term: 'Kernel',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Kern des Betriebssystems („UNIX im engeren Sinne“), der als einziger im System-Mode direkt auf Hardware zugreifen darf und alle Ressourcen kontrolliert.',
    relatedLessonId: 'ch1-grundlagen-betriebssysteme',
  },
  {
    id: 'gl-adressraum',
    term: 'Virtueller Adressraum',
    category: 'Hauptspeicher',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Jedem Prozess vom Betriebssystem bereitgestellter logischer Speicherbereich (bei 64-Bit-Systemen 2^64 Bytes groß), den die MMU in physischen RAM abbildet.',
    relatedLessonId: 'ch1-adressraum',
  },
  {
    id: 'gl-von-neumann',
    term: 'Von-Neumann-Architektur',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Rechneraufbau, bei dem CPU, Hauptspeicher (RAM) und E/A-Geräte an einem zentralen Transportbus hängen und Befehle samt Daten im RAM liegen.',
    relatedLessonId: 'ch1-interrupts-shell',
  },
  {
    id: 'gl-pc-register',
    term: 'Programmzähler (PC)',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Spezielles CPU-Register, das immer die Speicheradresse des als Nächstes auszuführenden Maschinenbefehls enthält (`PC++` oder Sprungadresse).',
    relatedLessonId: 'ch1-interrupts-shell',
  },
  {
    id: 'gl-interrupt',
    term: 'Interrupt',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Unterbrechung der CPU durch Hardware (E/A, Timer) oder Software (Systemaufruf), bei der Rücksprungadresse gesichert und im System-Mode eine Routine ausgeführt wird.',
    relatedLessonId: 'ch1-interrupts-shell',
  },
  {
    id: 'gl-polling',
    term: 'Polling',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Aktives, regelmäßiges Nachfragen eines Programms, ob ein Ereignis eingetreten ist — verschwendet im Gegensatz zu Interrupts CPU-Zeit.',
    relatedLessonId: 'ch1-interrupts-shell',
  },
  {
    id: 'gl-syscall',
    term: 'Systemaufruf (System Call)',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Kontrollierte Schnittstelle über einen Software-Interrupt, mit der Programme vom User-Mode in den System-Mode wechseln, um Kernel-Dienste (z. B. `fork`) zu nutzen.',
    relatedLessonId: 'ch1-interrupts-shell',
  },
  {
    id: 'gl-shell',
    term: 'Shell',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Kommandozeileninterpreter (CLI, z. B. Bash), der Eingabezeilen zerlegt, Metazeichen ersetzt, interne/externe Befehle ausführt und Datenströme verbindet.',
    relatedLessonId: 'ch1-benutzung-shell',
  },
  {
    id: 'gl-exit-code',
    term: 'Exit Code (`$?`)',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Rückgabestatus eines beendeten Programms (`0` = erfolgreich, `>= 1` = Fehler). Wird von `&&` ausgewertet und über `$?` abgefragt.',
    example: 'make && ./programm; echo $?',
    relatedLessonId: 'ch1-benutzung-shell',
  },
  {
    id: 'gl-datenstroeme',
    term: 'stdin / stdout / stderr',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Die drei Standard-E/A-Kanäle jedes UNIX-Prozesses: Kanal 0 (`stdin`), Kanal 1 (`stdout`) und Kanal 2 (`stderr`), umlenkbar via `<`, `>`, `2>` und `|`.',
    example: 'find / -name xy > out.txt 2>&1',
    relatedLessonId: 'ch1-benutzung-shell',
  },
  {
    id: 'gl-pipe',
    term: 'Pipe (`|`)',
    category: 'Werkzeuge',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Shell-Operator, der die Standardausgabe (`stdout`) des linken Kommandos direkt mit der Standardeingabe (`stdin`) des nächsten Kommandos verbindet.',
    example: 'du -a ~ | sort -nr | head -n 10',
    relatedLessonId: 'ch1-benutzung-shell',
  },
  {
    id: 'gl-shebang',
    term: 'Shebang (`#!/bin/bash`)',
    category: 'OS & Shell',
    chapterId: 'ch1-einfuehrung-shell',
    shortDef: 'Erste Zeile eines Shell-Skripts, die dem Betriebssystem mitteilt, welcher Interpreter die Datei ausführen soll (erfordert `chmod +x`).',
    relatedLessonId: 'ch1-benutzung-shell',
  },
  {
    id: 'gl-multiprogramming',
    term: 'Multiprogramming',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Betriebsart ab den 1960ern mit mehreren Prozessen im RAM, bei der die CPU bei einer Blockierung (E/A) an einen anderen Prozess vergeben wird.',
    relatedLessonId: 'ch2-historische-entwicklung',
  },
  {
    id: 'gl-timesharing',
    term: 'Timesharing',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Verfahren (1963 am MIT, MULTICS), bei dem CPU-Zeit in feste Zeitscheiben unterteilt wird, um interaktive Mehrbenutzer-Rechner zu ermöglichen.',
    relatedLessonId: 'ch2-historische-entwicklung',
  },
  {
    id: 'gl-pcb',
    term: 'Prozesskontrollblock (PCB)',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Zentrale Kernel-Datenstruktur für jeden Prozess mit PID, PPID, UID/GID, CPU-Registern (inkl. PC), Zustand, Priorität, offenen Dateien, Arbeitsverzeichnis und Limits.',
    relatedLessonId: 'ch2-konzept-prozesse',
  },
  {
    id: 'gl-scheduler-dispatcher',
    term: 'Scheduler & Dispatcher',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Der Scheduler wählt den nächsten bereiten Prozess aus der Bereit-Liste aus; der Dispatcher führt den Register-/PCB-Kontextwechsel auf der CPU aus.',
    relatedLessonId: 'ch2-konzept-prozesse',
  },
  {
    id: 'gl-round-robin',
    term: 'Round Robin Scheduling (RRS)',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Faires Zeitscheiben-Scheduling mit FIFO-Warteschlange: Nach Ablauf der Zeitscheibe wird der rechnende Prozess hinten wieder eingereiht.',
    relatedLessonId: 'ch2-konzept-prozesse',
  },
  {
    id: 'gl-starvation',
    term: 'Starvation (Verhungern)',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Zustand beim Priority Scheduling, bei dem niedrig priorisierte Prozesse dauerhaft nicht zum Zug kommen, weil ständig höher priorisierte Prozesse bereit sind.',
    relatedLessonId: 'ch2-konzept-prozesse',
  },
  {
    id: 'gl-sjf',
    term: 'Shortest Job First (SJF)',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Scheduling-Strategie, die Prozesse mit der kürzesten Restlaufzeit bevorzugt und so die durchschnittliche Wartezeit mathematisch minimiert.',
    relatedLessonId: 'ch2-konzept-prozesse',
  },
  {
    id: 'gl-fork',
    term: 'fork()',
    category: 'Prozesse & Scheduling',
    chapterId: 'ch2-prozesse',
    shortDef: 'Einziger Systemaufruf unter UNIX zur Prozesserzeugung: erstellt eine identische Kopie (Kind-Prozess) des aufrufenden Eltern-Prozesses (Ausnahme: `init`/`systemd`, PID 1).',
    relatedLessonId: 'ch2-prozesse-unix',
  },
  {
    id: 'gl-ps-top-pstree',
    term: 'ps / top / pstree',
    category: 'Werkzeuge',
    chapterId: 'ch2-prozesse',
    shortDef: 'UNIX-Werkzeuge zur Prozessinspektion: `ps` liefert eine Momentaufnahme (z. B. `ps -ef`), `top` eine Live-Ansicht der Auslastung und `pstree` den Eltern-Kind-Baum.',
    example: 'ps -elf',
    relatedLessonId: 'ch2-prozesse-unix',
  },
  {
    id: 'gl-signale-jobs',
    term: 'Signale (`STRG+C`, `STRG+Z`, `fg`, `bg`)',
    category: 'Werkzeuge',
    chapterId: 'ch2-prozesse',
    shortDef: 'Prozesskommunikation und Job-Steuerung: `STRG+C` beendet (`kill`), `STRG+Z` pausiert (`suspend`), `fg` bzw. `bg` setzen im Vorder- oder Hintergrund fort.',
    relatedLessonId: 'ch2-prozesse-unix',
  },
  {
    id: 'gl-mmu',
    term: 'MMU (Memory Management Unit)',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Direkt in die CPU integrierte Hardware-Einheit, die virtuelle in physische Adressen übersetzt und horizontale/vertikale Schutzgrenzen erzwingt.',
    relatedLessonId: 'ch3-grundlagen-adressumwandlung',
  },
  {
    id: 'gl-linker-loader',
    term: 'Binder (Linker) & Lader (Loader)',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Der Binder verknüpft Objektdateien mit relativen Adressen/Basisregister; der Lader platziert das Programm beim Start über das Basisregister an beliebiger Stelle im RAM.',
    relatedLessonId: 'ch3-grundlagen-adressumwandlung',
  },
  {
    id: 'gl-segmente-prozess',
    term: 'Text / Data / BSS / Heap / Stack',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Speicherbereiche eines Prozesses: Text (Code), Data (init. global), BSS (uninit. global = 0) sind fest; Heap (`malloc`) und Stack (lokale Var., `argv`, `env`) sind dynamisch.',
    relatedLessonId: 'ch3-speicheraufteilung',
  },
  {
    id: 'gl-fragmentierung',
    term: 'Interne & externe Fragmentierung',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Intern: verschenkter Platz innerhalb zu großer fester Partitionen/letzter Page. Extern: kleine unbrauchbare Lücken zwischen dynamischen Blöcken/Segmenten.',
    relatedLessonId: 'ch3-zusammenhaengend',
  },
  {
    id: 'gl-fit-strategien',
    term: 'First-Fit / Best-Fit / Next-Fit',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Strategien zur Auswahl freier RAM-Lücken: erste ausreichende Lücke (First-Fit), knappste ausreichende (Best-Fit) oder Suche ab letzter Zuweisung (Next-Fit).',
    relatedLessonId: 'ch3-zusammenhaengend',
  },
  {
    id: 'gl-paging',
    term: 'Paging (Pages & Frames)',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Nicht zusammenhängende Speicherverwaltung mit gleich großen Einheiten `G` (virtuelle Pages -> physische Frames), Seitentabelle und Bit-Trennung `p = a div G`, `d = a mod G`.',
    relatedLessonId: 'ch3-paging',
  },
  {
    id: 'gl-tlb',
    term: 'TLB (Translation Lookaside Buffer)',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Schneller Hardware-Cache innerhalb der MMU für die zuletzt genutzten Seiten-Frame-Übersetzungen, um teure Zugriffe auf die Seitentabelle im RAM zu sparen.',
    relatedLessonId: 'ch3-paging',
  },
  {
    id: 'gl-segmentierung',
    term: 'Segmentierung',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Aufteilung des Adressraums nach logischer Bedeutung (Code, Stack, Heap) in variable Segmente; physische Adresse = `Basisadresse + Offset`. Intel kombiniert dies mit Paging.',
    relatedLessonId: 'ch3-segmentierung-hybrid',
  },
  {
    id: 'gl-demand-paging',
    term: 'Demand Paging & Seitenfehler (Page Fault)',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Seiten werden erst bei Bedarf in den RAM geladen. Fehlt eine Seite, löst die CPU einen Seitenfehler-Interrupt aus, blockiert den Prozess und lädt sie von Swap/Platte nach.',
    relatedLessonId: 'ch3-auslagerung',
  },
  {
    id: 'gl-ersetzungsstrategien',
    term: 'Belady / LRU / FIFO',
    category: 'Hauptspeicher',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Seitenersetzungsstrategien bei vollem RAM: Belady (theoretisches Zukunfts-Optimum), LRU (am längsten unbenutzt in der Vergangenheit), FIFO (älteste Einlagerung).',
    relatedLessonId: 'ch3-auslagerung',
  },
  {
    id: 'gl-free-meminfo',
    term: 'free & /proc/meminfo',
    category: 'Werkzeuge',
    chapterId: 'ch3-hauptspeicher',
    shortDef: 'Linux-Diagnosewerkzeuge für den Arbeitsspeicher: `free` zeigt Total/Used/Free/Buffers/Cached/Swap kompakt; `cat /proc/meminfo` liefert detaillierte Kernel-Metriken.',
    example: 'free -h && head -n 10 /proc/meminfo',
    relatedLessonId: 'ch3-linux-ram',
  },
];
