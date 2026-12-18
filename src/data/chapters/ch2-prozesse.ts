import { Chapter } from '../../types/course';

export const ch2Prozesse: Chapter = {
  id: 'ch2-prozesse',
  number: 2,
  title: 'Prozesse & Scheduling',
  shortTitle: 'Prozesse',
  subtitle: 'Historische Entwicklung, PCB, Prozesszustände, Scheduler/Dispatcher, Scheduling & UNIX-Praxis',
  accentColor: '#d95d39',
  iconName: 'Cpu',
  lectureRef: 'Vorlesung 02 · Prozesse',
  learningGoals: [
    'Die Entwicklung von sequentieller Ausführung über Multiprogramming bis hin zu Timesharing (MULTICS) und MINIX/Linux nachvollziehen.',
    'Prozesse sauber von Programmen abgrenzen, alle Bestandteile des Prozesskontrollblocks (PCB) benennen und die 5 Prozesszustände samt Übergängen anwenden.',
    'Die Aufgaben von Scheduler und Dispatcher unterscheiden sowie Dispatcher-Overhead und Wartezeiten (z. B. SJF vs. Round Robin) berechnen.',
    'UNIX-Prozesse in der Praxis inspizieren (`ps`, `top`, `pstree`), mit `fork()` erzeugen, im Hintergrund (`&`, `fg`, `bg`) steuern und per Signalen kontrollieren.',
  ],
  labId: 'process-scheduler',
  labTitle: 'Prozess-Zustands-, Scheduling- & fork()-Labor',
  labDescription:
    'Teste erlaubte und verbotene Zustandsübergänge, simuliere Round Robin, SJF, FCFS und Priority Scheduling inklusive Dispatcher-Overhead und erkunde `fork()`-Bäume sowie Hintergrundprozesse.',
  lessons: [
    {
      id: 'ch2-historische-entwicklung',
      chapterId: 'ch2-prozesse',
      number: '2.1',
      title: 'Historische Entwicklung der Prozessverwaltung',
      subtitle: 'Von der sequentiellen Ausführung (Batch) über Multiprogramming zu Timesharing (MULTICS), MINIX & Linux',
      readingTimeMin: 6,
      tags: ['Batch-Processing', 'Multiprogramming', 'Timesharing', 'MULTICS', 'MINIX', 'Linux'],
      summary:
        'Die Prozessverwaltung entwickelte sich in drei großen Stufen: von der exklusiven sequentiellen Abarbeitung über kooperatives Multiprogramming bei Blockierungen bis hin zu präemptivem Timesharing mit festen Zeitscheiben (MULTICS) und freien POSIX-Systemen (MINIX, Linux).',
      sections: [
        {
          id: 'ch2-1-sequentiell',
          heading: '1. Sequentielle Ausführung (Batch-Processing)',
          blocks: [
            {
              type: 'paragraph',
              text: 'In der Frühzeit der Großrechner erhielt jeweils genau **ein einziger Prozess** die CPU exklusiv für sich allein. Erst wenn dieses Programm vollständig beendet war, wurde der nächste Auftrag (Batch) gestartet.',
            },
            {
              type: 'comparison',
              leftTitle: 'Vorteile der sequentiellen Ausführung',
              leftPoints: [
                'Sehr **einfache Umsetzung** ohne komplexen Scheduler oder Kontextwechsel.',
                'Geringer **Management-Overhead** (keine Zeitscheiben, kein häufiges Umschalten).',
                'Optimale Ausführungszeit für den gerade laufenden einzelnen Prozess.',
              ],
              rightTitle: 'Nachteile der sequentiellen Ausführung',
              rightPoints: [
                '**Niedrige Systemauslastung:** Wartet das Programm auf Eingaben oder langsame Ein-/Ausgabe (z. B. Lochkarte/Platte), steht die CPU komplett still.',
                '**Hohe Latenz:** Alle anderen wartenden Aufträge müssen bis zum Programmende warten.',
                'Nur für **Batch-Processing** (z. B. auf Cluster-Systemen) geeignet, unbrauchbar für Arbeitsplatzrechner oder Server.',
              ],
            },
          ],
        },
        {
          id: 'ch2-1-multiprogramming',
          heading: '2. Multiprogramming (ab den 1960ern)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Um die teure CPU während langsamer E/A-Pausen nicht leer laufen zu lassen, hielt man beim **Multiprogramming** (Mehrprogrammbetrieb) mehrere Prozesse gleichzeitig im Hauptspeicher.',
            },
            {
              type: 'bullets',
              title: 'Funktionsweise und Grenzen des Multiprogramming',
              items: [
                '**Wechsel bei Blockierung:** Ein Prozess rechnet so lange, bis er durch ein Ereignis blockiert — etwa beim Warten auf Benutzereingaben oder Festplattendaten.',
                '**Bessere Auslastung:** Sobald Prozess A blockiert, weist das Betriebssystem die CPU sofort Prozess B zu.',
                '**Verbleibender Nachteil:** Die **Latenz bleibt hoch**, weil ein CPU-Wechsel ausschließlich bei expliziter Blockierung stattfindet. Ein rechenintensiver Prozess ohne E/A kann alle anderen beliebig lange ausbremsen — für interaktive Arbeitsplatzrechner weiterhin ungeeignet.',
              ],
            },
          ],
        },
        {
          id: 'ch2-1-timesharing-multics',
          heading: '3. Timesharing & MULTICS',
          blocks: [
            {
              type: 'paragraph',
              text: 'Der entscheidende Durchbruch für interaktive Systeme war **Timesharing** (erstmals **1963 am MIT** implementiert): Die CPU-Zeit wird in **feste Zeitscheiben** unterteilt.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch2-1-timesharing-multics',
title: 'Zeitverlauf: Sequentiell vs. Multiprogramming vs. Timesharing',
              ascii: `Sequentiell:     [ P1 rechnet ][ P1 wartet E/A ][ P1 rechnet ][ P2 rechnet ]
                                ^ CPU steht still!

Multiprogramming:[ P1 rechnet ][ P2 rechnet solange P1 blockiert ][ P1 rechnet ]
                                ^ Wechsel nur bei Blockierung

Timesharing:     [ P1 ][ P2 ][ P3 ][ P1 ][ P2 ][ P3 ]  (feste Zeitscheiben per Timer-Interrupt!)`,
              caption: 'Beim Timesharing erzwingt ein regelmäßiger Timer-Interrupt den fairen CPU-Wechsel nach Ablauf der Zeitscheibe.',
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'MULTICS (Multiplexed Information and Computing Service)',
              body: 'Gemeinschaftsprojekt großer Firmen und des MIT: Ein zentraler Großrechner führte alle Berechnungen aus, während viele Benutzer über angeschlossene **Terminals** interaktiv arbeiteten. Wegen immenser Kosten setzte sich MULTICS kommerziell kaum durch (lief vereinzelt aber bis in die 2000er), legte jedoch das **Fundament für moderne Betriebssysteme** (und inspirierte direkt UNIX).',
            },
          ],
        },
        {
          id: 'ch2-1-minix-linux',
          heading: '4. Lizenzmonopol, MINIX & Linux',
          blocks: [
            {
              type: 'paragraph',
              text: 'Nach dem Ende von **AT&Ts Monopolstellung** wurden für UNIX System V und darauf basierende BSD-Versionen erhebliche Lizenzgebühren fällig. Für Lehre und freie Nutzung fehlte ein bezahlbares, offenes UNIX-ähnliches System.',
            },
            {
              type: 'bullets',
              title: 'Der Weg zu freien POSIX-Systemen',
              items: [
                '**MINIX (Andrew Tanenbaum):** Entwickelt als kostenfreies, **POSIX-kompatibles** und frei verfügbares Betriebssystem, das auch auf **Intel 80386**-CPUs für produktive Systeme nutzbar war.',
                '**Linux:** Auf Basis der POSIX-Konzepte und inspiriert von MINIX entwickelte Linus Torvalds ab 1991 den freien Linux-Kernel, der heute Server, Cloud, Android und Embedded-Systeme dominiert.',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Sequentielle Ausführung (Batch): Ein Prozess hat die CPU exklusiv bis zum Ende — minimaler Overhead, aber schlechte CPU-Auslastung und hohe Latenz.',
        'Multiprogramming (ab 1960er): Mehrere Prozesse im RAM; CPU wechselt bei E/A-Blockierung — bessere Auslastung, aber weiterhin hohe Latenz bei reinen Rechenjobs.',
        'Timesharing (MIT, 1963): Feste Zeitscheiben erzwingen regelmäßigen Wechsel (Grundlage moderner interaktiver OS).',
        'MULTICS prägte die Architektur zentraler Mehrbenutzersysteme; aus dem Wegfall freier AT&T-UNIX-Lizenzen entstanden POSIX-kompatible Alternativen wie MINIX (Intel 80386) und später Linux.',
      ],
      relatedLessonIds: ['ch1-interrupts-shell', 'ch2-konzept-prozesse', 'ch3-zusammenhaengend'],
      quiz: [
        {
          id: 'q-ch2-1-1',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-historische-entwicklung',
          type: 'single-choice',
          question: 'Welches zentrale Problem bleibt beim klassischen Multiprogramming (ohne Timesharing) gegenüber modernen Arbeitsplatzrechnern bestehen?',
          options: [
            'Es kann immer nur ein einziger Prozess gleichzeitig im Hauptspeicher liegen.',
            'Ein Prozesswechsel erfolgt nur bei explizitem Blockieren, sodass ein rechenintensiver Prozess hohe Latenzen für andere verursacht.',
            'Die CPU bleibt bei jeder E/A-Operation vollständig ungenutzt.',
            'Multiprogramming funktioniert ausschließlich auf Intel-80386-Prozessoren.',
          ],
          correctIndex: 1,
          explanation:
            'Beim Multiprogramming wird die CPU nur bei Blockierung abgegeben. Rechnet ein Prozess durchweg ohne E/A, müssen andere Prozesse warten — erst Timesharing mit festen Zeitscheiben löst dies.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-1-2',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-historische-entwicklung',
          type: 'single-choice',
          question: 'Welches Konzept wurde 1963 am MIT erstmals implementiert und bildete zusammen mit MULTICS das Fundament moderner Betriebssysteme?',
          options: ['Batch-Processing', 'Timesharing mit festen Zeitscheiben', 'Statische Partitionierung', 'RAID-Striping'],
          correctIndex: 1,
          explanation:
            'Timesharing teilt die CPU-Zeit in feste Zeitscheiben und entzieht dem laufenden Prozess nach Ablauf der Scheibe die CPU. Es wurde 1963 am MIT erstmals umgesetzt.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-1-3',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-historische-entwicklung',
          type: 'single-choice',
          question: 'Warum entwickelte Andrew Tanenbaum das System MINIX?',
          options: [
            'Weil Intel 80386 keine Interrupts unterstützte.',
            'Weil nach dem Ende von AT&Ts Monopol Lizenzgebühren für System V/BSD fällig wurden und ein kostenfreies, POSIX-kompatibles System gebraucht wurde.',
            'Um Batch-Processing auf Großrechnern wieder einzuführen.',
            'Um Java-Bytecode direkt in der MMU auszuführen.',
          ],
          correctIndex: 1,
          explanation:
            'Nach dem Wegfall des AT&T-Monopols wurden für System V und BSD Lizenzgebühren verlangt. Tanenbaum schuf mit MINIX ein kostenfreies, POSIX-kompatibles System (u. a. für Intel 80386).',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch2-konzept-prozesse',
      chapterId: 'ch2-prozesse',
      number: '2.2',
      title: 'Das Konzept der Prozesse & CPU-Scheduling',
      subtitle: 'PCB, die 5 Prozesszustände, Prozesslisten, Scheduler vs. Dispatcher und Scheduling-Strategien',
      readingTimeMin: 11,
      tags: ['PCB', 'Prozesszustände', 'Scheduler', 'Dispatcher', 'Round Robin', 'SJF', 'Priority'],
      summary:
        'Ein Prozess ist die dynamische Ausführung eines Programms und wird über den Prozesskontrollblock (PCB) verwaltet. Er durchläuft bis zu fünf Zustände, zwischen denen Scheduler (Auswahl) und Dispatcher (Umschaltung) anhand verschiedener Scheduling-Algorithmen wechseln.',
      sections: [
        {
          id: 'ch2-2-programm-vs-prozess',
          heading: '1. Abgrenzung: Programm vs. Prozess (Kuchenback-Analogie)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **Programm** ist die statische Beschreibung eines Algorithmus in Maschinensprache auf einem Datenträger. Ein **Prozess** hingegen ist die **dynamische Ausführung** dieses Programms zur Laufzeit inklusive eigenem Hauptspeicherbereich.',
            },
            {
              type: 'table',
              title: 'Die Kuchenback-Analogie',
              headers: ['Informatik-Begriff', 'Analogie in der Backstube', 'Bedeutung'],
              rows: [
                ['**Programm**', 'Rezept im Rezeptbuch', 'Statischer Code auf der Festplatte'],
                ['**Prozess**', 'Das eigentliche Backen des Kuchens', 'Aktive Ausführung mit eigenem Zustand & Speicher'],
                ['**Prozessor (CPU)**', 'Der Bäcker', 'Führt die Arbeitsschritte aus'],
                ['**Multitasking**', 'Zwei Kuchen „gleichzeitig“ backen', 'Schneller Wechsel zwischen Backvorgängen (z. B. während einer im Ofen blockiert)'],
              ],
            },
          ],
        },
        {
          id: 'ch2-2-pcb',
          heading: '2. Der Prozesskontrollblock (PCB)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Damit das Betriebssystem hunderte Prozesse unterbrechen und exakt an der richtigen Stelle fortsetzen kann, speichert es für jeden Prozess alle Verwaltungsdaten in einem **Prozesskontrollblock (PCB)** im Kernel-Speicher.',
            },
            {
              type: 'table',
              title: 'Inhalte eines Prozesskontrollblocks (PCB)',
              headers: ['Kategorie', 'Felder & Bedeutung'],
              rows: [
                ['**Identifikatoren**', '**PID** (eindeutige Prozessnummer), **PPID** (PID des Elternprozesses), **UID/GID** (Benutzer- und Gruppenidentität)'],
                ['**CPU-Kontext**', 'Alle **CPU-Register** inklusive **Programmzähler (PC)** und Stack-Zeiger zur nahtlosen Fortsetzung'],
                ['**Scheduling-Daten**', 'Aktueller **Prozesszustand**, **Priorität** und bisher genutzte CPU-Zeit'],
                ['**Dateien & Umgebung**', 'Liste der **offenen Dateien** (inkl. aktueller Schreib-/Leseposition), aktuelles **Arbeitsverzeichnis**, zugehöriges **Terminal**'],
                ['**Ressourcenlimits**', 'Speichergrenzen, CPU-Zeit-Limits und aktive **File-Locks**'],
              ],
            },
          ],
        },
        {
          id: 'ch2-2-zustaende',
          heading: '3. Die 5 Prozesszustände, Übergänge & Prozesslisten',
          blocks: [
            {
              type: 'paragraph',
              text: 'Während seiner Lebensdauer befindet sich ein Prozess stets in genau einem von **fünf Zuständen**. Für die Verwaltung führt der Kernel spezialisierte Listen: auf einem Ein-Prozessor-System eine **Rechnend-Liste** (mit exakt **einem** Prozess), eine **Bereit-Liste** sowie **für jeden Ereignistyp eine eigene Blockiert-Liste** (z. B. Tastatur, Platte A, Netzwerk).',
            },
            {
              type: 'diagram',
                            diagramId: 'ch2-2-zustaende',
title: 'Zustandsübergangsdiagramm der 5 Prozesszustände',
              ascii: `[Neu] --(Prozess erzeugt)--> [Bereit] <---(Ereignis fertig)--- [Blockiert]
                              |   ^                               ^
                (CPU zugeteilt)|   |(Zeitscheibe / entzogen)       |
                              v   |                               |
                           [Rechnend] --(wartet auf E/A/Ereignis)-+
                              |
                        (Programmende)
                              v
                          [Beendet]`,
              caption: 'Wichtig: Es gibt keinen direkten Übergang von „Bereit“ nach „Blockiert“ und keinen von „Blockiert“ direkt nach „Rechnend“!',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurklassiker (Übung 2, Aufg. 7): Warum gibt es kein „Bereit -> Blockiert“?',
              body: 'Um in den Zustand **Blockiert** zu wechseln, muss ein Prozess ein externes Ereignis oder eine E/A-Operation aktiv anfordern — dafür muss er **Befehle ausführen**! Code ausführen kann ein Prozess aber **nur** im Zustand **Rechnend**. Im Zustand **Bereit** liegt er passiv in der Warteschlange und wartet auf die CPU. Erlaubt ist daher nur: `Bereit -> Rechnend -> Blockiert`.',
            },
            {
              type: 'lab',
              labId: 'process-scheduler',
              initialTab: 'states',
              title: 'Interaktiv testen: Prozesszustands-Automat',
              intro:
                'Klicke Ereignisse wie „CPU zugeteilt“, „Zeitscheibe abgelaufen“ oder „E/A-Anfrage“ durch und prüfe, warum der direkte Übergang `Bereit -> Blockiert` abgewiesen wird.',
            },
          ],
        },
        {
          id: 'ch2-2-scheduler-dispatcher',
          heading: '4. Scheduler vs. Dispatcher & Dispatcher-Overhead',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'Scheduler (Ablaufplaner)',
              leftPoints: [
                '**Strategische Entscheidung:** Wählt aus der **Bereit-Liste** den Prozess aus, der als Nächstes die CPU erhält.',
                'Bewertet Kriterien wie Fairness, Priorität, Wartezeit oder geschätzte Restlaufzeit.',
                'Trifft die Auswahlentscheidung, führt den Registerwechsel aber nicht selbst durch.',
              ],
              rightTitle: 'Dispatcher (Umschalter)',
              rightPoints: [
                '**Mechanische Ausführung:** Führt den tatsächlichen **Kontextwechsel** auf der Hardware durch:',
                '1. Laufenden Prozess anhalten',
                '2. CPU-Register, PC & Stack-Zeiger im **PCB** sichern',
                '3. Zustand des nächsten Prozesses aus dessen **PCB** laden & starten',
              ],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Warum sind Teile des Dispatchers in Assembler geschrieben?',
              body: 'Ein Kontextwechsel erfordert den direkten Zugriff auf einzelne CPU-Register, den Programmzähler (`PC`) und den Stack-Zeiger. Höhere Programmiersprachen (wie C, Java oder Python) abstrahieren diese Register bewusst — deshalb werden die hardwarenahen Teile des Dispatchers für präzise Kontrolle und maximale Geschwindigkeit in **Assembler** programmiert.',
            },
            {
              type: 'code',
              language: 'text',
              title: 'Rechenbeispiel (Übung 2, Aufg. 3b & 3c): Dispatcher-Overhead & Zeitscheiben-Wahl',
              code: `Gegeben: Zeitscheibe (Quantum) = 40 ms, Dispatcher-Umschaltzeit = 10 ms

1) Gesamtdauer eines Ausführungszyklus:
   Gesamtdauer = 40 ms + 10 ms = 50 ms

2) Prozentualer Verwaltungsoverhead:
   Overhead = 10 ms / 50 ms = 0,20 = 20 %

Warum wählt man die Zeitscheibe nicht einfach extrem groß (z. B. 500 ms)?
-> Der Overhead sinkt zwar rechnerisch (10 / 510 ≈ 1,96 %), ABER die Interaktivität
   (Responsiveness) bricht ein: GUI- und interaktive Prozesse müssen bis zu 500 ms
   auf Antwort warten -> spürbare Ruckler!`,
            },
          ],
        },
        {
          id: 'ch2-2-scheduling-algorithmen',
          heading: '5. Scheduling-Algorithmen & Warum SJF optimal ist',
          blocks: [
            {
              type: 'paragraph',
              text: 'Es gibt keinen universellen „One Size Fits All“-Algorithmus — je nach Systemziel (Fairness, Echtzeit/Priorität, minimale Wartezeit) wählt das OS eine geeignete Strategie:',
            },
            {
              type: 'table',
              title: 'Überblick der Scheduling-Algorithmen',
              headers: ['Strategie', 'Prinzip', 'Vorteile & Nachteile'],
              rows: [
                [
                  '**Round Robin (RRS)**',
                  'Bereit-Liste als FIFO-Warteschlange mit fester **Zeitscheibe**; nach Ablauf wird der Prozess hinten angestellt',
                  'Fair, verhindert Verhungern (**Starvation**), einfach; Nachteil: keine Bevorzugung wichtiger Prozesse',
                ],
                [
                  '**Priority Scheduling**',
                  'Prozesse erhalten Prioritäten; innerhalb der höchsten aktiven Prioritätsstufe wird RRS angewendet',
                  'Wichtige Aufgaben sofort dran; Nachteil: Risiko von **Starvation** für niedrig priorisierte Prozesse',
                ],
                [
                  '**Shortest Job / Process First (SJF)**',
                  'Bevorzugt Prozesse mit der **kürzesten** (geschätzten) Laufzeit bzw. Restlaufzeit bis zum nächsten Blockieren',
                  'Mathematisch **minimale durchschnittliche Wartezeit**; Nachteil: Laufzeit muss vorab geschätzt/bekannt sein',
                ],
                [
                  '**Lottery Scheduling**',
                  'Prozesse erhalten Lose; CPU-Zeit wird per Zufallsziehung vergeben',
                  'Proportionale CPU-Anteile über Losanzahl, kein vollständiges Verhungern bei >0 Losen',
                ],
                [
                  '**Fair Share Scheduling**',
                  'Berücksichtigt die Zugehörigkeit der Prozesse zu **Benutzern**',
                  'Verhindert, dass ein User mit 100 Prozessen alle anderen Benutzer verdrängt (faire Verteilung pro User)',
                ],
              ],
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Mathematischer Beweis: Warum minimiert SJF die durchschnittliche Wartezeit?',
              body: 'Der 1. Prozess geht mit seiner Laufzeit `T(1)` in die Wartezeit aller `n` Prozesse ein, der 2. mit `T(2)` in `(n - 1)` Wartezeiten usw. Für 5 Prozesse gilt: `Gesamtsumme = 5·T(1) + 4·T(2) + 3·T(3) + 2·T(4) + 1·T(5)`. Um diese gewichtete Summe zu minimieren, müssen die größten Faktoren (`5, 4, ...`) mit den **kleinsten Laufzeiten** multipliziert werden — also aufsteigend sortiert nach Ausführungszeit!',
            },
            {
              type: 'lab',
              labId: 'process-scheduler',
              initialTab: 'scheduling',
              title: 'Interaktiv testen: CPU-Scheduling-Gantt-Chart-Simulator',
              intro:
                'Vergleiche FCFS, SJF, Round Robin und Priority Scheduling am selben Prozess-Set, verstelle Zeitscheibe und Dispatcher-Umschaltzeit und beobachte Ø Wartezeit sowie Overhead in %.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Programm = statisches Rezept auf der Platte; Prozess = aktive Ausführung zur Laufzeit mit eigenem Adressraum.',
        'Der PCB speichert PID, PPID, UID/GID, CPU-Register (inkl. PC), Zustand, Priorität, offene Dateien, Arbeitsverzeichnis, Limits und Terminal.',
        'Die 5 Zustände sind Neu, Bereit, Rechnend, Blockiert, Beendet. Es gibt keinen direkten Übergang `Bereit -> Blockiert`, da nur ein rechnender Prozess E/A anfordern kann.',
        'Scheduler wählt den nächsten bereiten Prozess aus; Dispatcher führt den Kontextwechsel durch (Register sichern/laden, teils in Assembler).',
        'Dispatcher-Overhead = `Umschaltzeit / (Zeitscheibe + Umschaltzeit)`. Zu große Zeitscheiben ruinieren die Interaktivität.',
        'SJF minimiert die durchschnittliche Wartezeit mathematisch; Round Robin ist fair; Priority Scheduling birgt Starvation-Risiko.',
      ],
      relatedLessonIds: ['ch1-interrupts-shell', 'ch2-historische-entwicklung', 'ch2-prozesse-unix', 'ch3-auslagerung'],
      labId: 'process-scheduler',
      quiz: [
        {
          id: 'q-ch2-2-1',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-konzept-prozesse',
          type: 'single-choice',
          question: 'Warum existiert im Prozesszustandsmodell kein direkter Übergang vom Zustand „Bereit“ in den Zustand „Blockiert“?',
          options: [
            'Weil bereite Prozesse bereits alle offenen Dateien geschlossen haben.',
            'Weil das Anfordern einer E/A-Operation Code-Ausführung erfordert, was nur im Zustand „Rechnend“ möglich ist.',
            'Weil der Dispatcher bereite Prozesse direkt nach „Beendet“ überführt.',
            'Weil die Blockiert-Liste nur Prozesse mit PID 1 aufnimmt.',
          ],
          correctIndex: 1,
          explanation:
            'Ein Prozess blockiert, weil er auf ein Ereignis (z. B. E/A) wartet. Um dieses Ereignis anzufordern, muss er Befehle ausführen — das geht ausschließlich im Zustand „Rechnend“.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch2-2-2',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-konzept-prozesse',
          type: 'single-choice',
          question: 'Bei einem System beträgt die Zeitscheibe 40 ms und die Umschaltzeit des Dispatchers 10 ms. Wie hoch ist der prozentuale Dispatcher-Overhead?',
          options: ['10 %', '20 %', '25 %', '40 %'],
          correctIndex: 1,
          explanation:
            'Ein kompletter Zyklus dauert `40 ms + 10 ms = 50 ms`. Davon entfallen `10 ms` auf den Dispatcher: `10 ms / 50 ms = 0,20 = 20 %`.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch2-2-3',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-konzept-prozesse',
          type: 'single-choice',
          question: 'Welche Aussage grenzt Scheduler und Dispatcher korrekt voneinander ab?',
          options: [
            'Der Scheduler sichert die CPU-Register, der Dispatcher entscheidet über die Priorität.',
            'Der Scheduler wählt den nächsten bereiten Prozess aus; der Dispatcher führt den tatsächlichen Kontextwechsel auf der CPU durch.',
            'Der Scheduler läuft nur bei `fork()`, der Dispatcher nur beim Systemstart (`init`).',
            'Beide Begriffe bezeichnen exakt dieselbe Funktion im User-Mode.',
          ],
          correctIndex: 1,
          explanation:
            'Der Scheduler trifft die Auswahlentscheidung aus der Bereit-Liste; der Dispatcher hält den laufenden Prozess an, sichert/lädt den PCB-Zustand und startet den nächsten Prozess.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-2-4',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-konzept-prozesse',
          type: 'single-choice',
          question: 'Welcher Scheduling-Algorithmus minimiert bei bekannten Ausführungszeiten die durchschnittliche Wartezeit mathematisch garantiert, und welches Risiko birgt dagegen reines Priority Scheduling?',
          options: [
            'Round Robin minimiert die Wartezeit; SJF führt zu Starvation.',
            'Shortest Job First (SJF) minimiert die Wartezeit; Priority Scheduling kann zu Starvation (Verhungern) führen.',
            'Lottery Scheduling minimiert die Wartezeit; Round Robin führt zu Starvation.',
            'Fair Share minimiert die Wartezeit; SJF blockiert Hardware-Interrupts.',
          ],
          correctIndex: 1,
          explanation:
            'Durch Sortieren nach kleinster Laufzeit werden die größten Wartezeit-Gewichtungen minimiert (SJF). Beim Priority Scheduling können niedrig priorisierte Prozesse verhungern (Starvation), solange höhere Prioritäten rechenbereit sind.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch2-prozesse-unix',
      chapterId: 'ch2-prozesse',
      number: '2.3',
      title: 'Prozesse in UNIX (ps, fork & Signale)',
      subtitle: 'Prozesse inspizieren, neue Prozesse mit `fork` klonen, Hintergrundjobs (`&`, `bg`, `fg`) und Signale',
      readingTimeMin: 8,
      tags: ['UNIX', 'ps', 'fork', 'init', 'Signale', 'Hintergrundprozesse', 'pstree', 'top'],
      summary:
        'Unter UNIX liefert `ps` eine Momentaufnahme aktiver Prozesse, während `fork()` der einzige Systemaufruf zum Erzeugen neuer Prozesse ist (Ausnahme: `init`/`systemd` mit PID 1). Mit `&`, `STRG + C/Z`, `fg`/`bg` und Tools wie `top`, `pstree` und `nice` steuerst du Prozesse in der Shell.',
      sections: [
        {
          id: 'ch2-3-ps',
          heading: '1. Prozesse betrachten mit ps',
          blocks: [
            {
              type: 'paragraph',
              text: 'Das Kommando `ps` (Process Status) liefert eine Momentaufnahme aller zum Aufrufzeitpunkt aktiven Prozesse.',
            },
            {
              type: 'table',
              title: 'Wichtige Optionen und Ausgabespalten von `ps` (z. B. `ps -ef` oder `ps -elf`)',
              headers: ['Option / Spalte', 'Bedeutung'],
              rows: [
                ['`-e`', 'Zeigt **alle** Prozesse des Systems an (nicht nur die eigenen des Terminals).'],
                ['`-f`', 'Ausführliches Format (**full**), zeigt u. a. `PPID` und vollständige Kommandozeile.'],
                ['`-l`', 'Langes Format (**long**) mit zusätzlichen Status- und Prioritätsfeldern.'],
                ['`UID` / `PID` / `PPID`', 'Benutzer-ID / eigene Prozess-ID / Prozess-ID des **Elternprozesses** (Parent PID).'],
                ['`C` / `STIME` / `TIME`', 'Prozessorauslastung in Prozent (`C`) / Startzeit (`STIME`) / akkumulierte CPU-Zeit (`TIME`).'],
                ['`TTY` / `CMD`', 'Zugehöriges Terminal (`TTY`) / ausgeführtes Kommando (`CMD`).'],
              ],
            },
          ],
        },
        {
          id: 'ch2-3-fork',
          heading: '2. Prozesse erzeugen mit fork() & PID 1',
          blocks: [
            {
              type: 'paragraph',
              text: 'In UNIX gibt es genau **einen einzigen Mechanismus**, um neue Prozesse zu erzeugen: den Systemaufruf `fork()`. Er erstellt eine **exakte, identische Kopie** des aufrufenden **Eltern-Prozesses** — diese Kopie ist der **Kind-Prozess**. Die einzige Ausnahme im gesamten System ist der allererste Prozess beim Systemstart (`init` bzw. `systemd` mit der **PID 1**), von dem alle übrigen Prozesse abstammen.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch2-3-fork',
title: 'Der UNIX-Prozessbaum ab PID 1',
              ascii: `init / systemd (PID 1)   <-- einziger Prozess ohne fork()
  |-- sshd / login
  |     +-- bash (Eltern-Prozess, z.B. PID 1042)
  |           |-- fork() --> sleep 10 & (Kind-Prozess, PID 1088, PPID 1042)
  |           +-- fork() --> ps -ef     (Kind-Prozess, PID 1089, PPID 1042)`,
              caption: 'Jeder Kindprozess trägt die PID seines Erzeugers als PPID in seinem PCB.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'C-Beispiel: Eltern- und Kind-Zweig nach `fork()` unterscheiden',
              code: `#include <stdio.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();

    if (pid < 0) {
        perror("fork fehlgeschlagen");
        return 1;
    } else if (pid == 0) {
        printf("Kind-Prozess: eigene PID=%d, PPID=%d\\n", getpid(), getppid());
    } else {
        printf("Eltern-Prozess: eigene PID=%d, Kind-PID=%d\\n", getpid(), pid);
    }
    return 0;
}`,
              caption: '`fork()` kehrt zweimal zurück: im Kind mit `0`, im Elternprozess mit der PID des neuen Kindes.',
            },
          ],
        },
        {
          id: 'ch2-3-hintergrund-signale',
          heading: '3. Hintergrundprozesse (&), Signale & Tastenkürzel',
          blocks: [
            {
              type: 'paragraph',
              text: 'Startet man ein externes Kommando in der Shell (z. B. `sleep 10`), blockiert die Shell weitere Eingaben, bis der Kindprozess endet. Hängt man ein **`&`** an (z. B. `sleep 10 &` oder `xosview &`), läuft der Kindprozess **asynchron im Hintergrund**, und die Shell akzeptiert sofort den nächsten Befehl.',
            },
            {
              type: 'table',
              title: 'Tastenkürzel, Signale und Job-Steuerung',
              headers: ['Eingabe / Befehl', 'Signal / Mechanismus', 'Wirkung'],
              rows: [
                ['**STRG + C**', 'Sendet Abbruchsignal (`kill` / `SIGINT`)', 'Bricht den laufenden Vordergrundprozess ab.'],
                ['**STRG + Z**', 'Sendet Anhaltesignal (`suspend` / `SIGTSTP`)', 'Pausiert den Vordergrundprozess und gibt die Shell frei.'],
                ['`fg`', 'Job-Steuerung', 'Holt einen angehaltenen oder im Hintergrund laufenden Prozess zurück in den **Vordergrund**.'],
                ['`bg`', 'Job-Steuerung', 'Lässt einen per `STRG + Z` angehaltenen Prozess **im Hintergrund** weiterlaufen (Retter, falls `&` vergessen wurde!).'],
                ['`kill <PID>` / `kill -9 <PID>`', 'Signalversand an PID', 'Sendet gezielt ein Signal (z. B. `-9` = `SIGKILL` zur sofortigen Beendigung).'],
              ],
            },
            {
              type: 'lab',
              labId: 'process-scheduler',
              initialTab: 'fork',
              title: 'Interaktiv testen: `fork()`-Prozessbaum & Signal-Simulator',
              intro:
                'Erzeuge Kindprozesse im `fork()`-Baum, vergleiche synchrones `sleep 10` mit asynchronem `sleep 10 &` und rette einen blockierenden Prozess mit `STRG + Z` -> `bg`.',
            },
          ],
        },
        {
          id: 'ch2-3-tools',
          heading: '4. Wichtige Werkzeuge zur Prozessverwaltung',
          blocks: [
            {
              type: 'table',
              title: 'UNIX-Werkzeuge für Analyse, Planung & Steuerung',
              headers: ['Tool', 'Aufgabe & wichtige Varianten'],
              rows: [
                ['`at`', 'Startet einen Prozess zu einem späteren Zeitpunkt; `at -l` zeigt die Warteschlange, `at -d <nr>` löscht einen Auftrag.'],
                ['`jobs`', 'Listet alle im Hintergrund oder pausiert laufenden Prozesse (Jobs) des aktuellen Benutzers in der Shell auf.'],
                ['`killall`', 'Beendet mehrere Prozesse bequem anhand ihres **Programmnamens** (statt wie `kill` per PID).'],
                ['`pstree`', 'Visualisiert alle laufenden Prozesse inklusive ihrer Eltern-Kind-Beziehungen als **Baum**.'],
                ['`top`', 'Zeigt **dynamisch** in Echtzeit die Systemauslastung sowie die aktivsten Prozesse (inkl. CPU/RAM).'],
                ['`nice`', 'Startet Prozesse mit **niedrigerer Priorität**, sodass sie beim Priority Scheduling andere Jobs weniger ausbremsen.'],
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        '`ps` liefert eine Momentaufnahme der Prozesse (`-e` alle, `-f` ausführlich, `-l` lang); wichtige Spalten sind `UID`, `PID`, `PPID`, `TTY`, `TIME`, `CMD`.',
        '`fork()` ist in UNIX der einzige Mechanismus zur Prozesserzeugung und erzeugt eine identische Kopie; nur `init`/`systemd` (PID 1) existiert ohne `fork()`.',
        'Mit `&` startet ein Kommando im Hintergrund; wurde `&` vergessen, pausiert `STRG + Z` den Prozess und `bg` setzt ihn im Hintergrund fort.',
        '`STRG + C` sendet ein Abbruchsignal (`kill`), `STRG + Z` hält an (`suspend`); `fg`/`bg` und `kill -9 <PID>` steuern gezielt weiter.',
        'Praxistools: `at` (`-l`, `-d`), `jobs`, `killall`, `pstree`, `top` und `nice`.',
      ],
      relatedLessonIds: ['ch1-benutzung-shell', 'ch2-konzept-prozesse', 'ch4-rechte-benutzer'],
      labId: 'process-scheduler',
      quiz: [
        {
          id: 'q-ch2-3-1',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-prozesse-unix',
          type: 'single-choice',
          question: 'Welcher Prozess bildet die einzige Ausnahme davon, in UNIX über `fork()` erzeugt worden zu sein?',
          options: ['Der Login-Prozess jeder Shell (`bash`)', 'Der erste Systemprozess `init` bzw. `systemd` mit PID 1', 'Jeder Hintergrundprozess mit `&`', 'Das Kommando `ps -ef`'],
          correctIndex: 1,
          explanation:
            'Alle UNIX-Prozesse stammen über `fork()` von einem Elternprozess ab — einzige Ausnahme ist der beim Booten gestartete Ur-Prozess `init`/`systemd` (PID 1).',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-3-2',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-prozesse-unix',
          type: 'single-choice',
          question: 'Du hast ein lang laufendes Programm versehentlich ohne `&` im Vordergrund gestartet, sodass deine Shell blockiert ist. Mit welcher Kombination lässt du es weiterlaufen und bekommst die Shell zurück?',
          options: [
            'STRG + C und danach `fg`',
            'STRG + Z und danach `bg`',
            'STRG + Z und danach `killall`',
            'STRG + C und danach `nice`',
          ],
          correctIndex: 1,
          explanation:
            '`STRG + Z` pausiert (suspendiert) den Vordergrundprozess und gibt den Prompt frei. `bg` lässt genau diesen angehaltenen Job anschließend im Hintergrund weiterlaufen.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch2-3-3',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-prozesse-unix',
          type: 'single-choice',
          question: 'Was unterscheidet `killall` von `kill` bei der Prozessverwaltung?',
          options: [
            '`killall` fährt sofort den gesamten Linux-Kernel herunter.',
            '`killall` adressiert Prozesse über ihren Programmnamen, während `kill` eine numerische PID erwartet.',
            '`killall` kann nur pausierte Prozesse im Vordergrund wieder fortsetzen.',
            '`killall` benötigt zwingend root-Rechte, `kill` nie.',
          ],
          correctIndex: 1,
          explanation:
            'Mit `kill` sendest du ein Signal an eine konkrete PID (z. B. `kill -9 1234`), während `killall` alle passenden Prozesse über ihren Namen anspricht.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-3-4',
          chapterId: 'ch2-prozesse',
          lessonId: 'ch2-prozesse-unix',
          type: 'code-output',
          language: 'bash',
          question: 'Ein Skript führt `sleep 10 &` direkt vor `echo "Fertig"` aus. Wann erscheint `"Fertig"` und wer ist der Elternprozess von `sleep`?',
          code: `#!/bin/bash
sleep 10 &
echo "Fertig"`,
          options: [
            'Nach 10 Sekunden; Elternprozess ist `init` (PID 1) von Anfang an.',
            'Sofort; Elternprozess von `sleep` ist das ausführende Skript.',
            'Nach 10 Sekunden; Elternprozess ist der `echo`-Prozess.',
            'Gar nicht, weil `&` die Shell beendet.',
          ],
          correctIndex: 1,
          explanation:
            'Durch `&` startet `sleep 10` asynchron im Hintergrund; das Skript läuft direkt weiter und gibt sofort `"Fertig"` aus. Da das Skript den neuen Prozess per `fork()` gestartet hat, ist es dessen Elternprozess.',
          difficulty: 'klausur',
        },
      ],
    },
  ],
};
