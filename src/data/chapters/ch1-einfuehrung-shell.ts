import { Chapter } from '../../types/course';

export const ch1EinfuehrungShell: Chapter = {
  id: 'ch1-einfuehrung-shell',
  number: 1,
  title: 'Einführung und die Shell',
  shortTitle: 'OS, Interrupts & Shell',
  subtitle: 'Aufgaben & Aufbau von UNIX, Adressräume, Interrupts, Systemaufrufe und Shell-Praxis',
  accentColor: '#0f766e',
  iconName: 'Terminal',
  lectureRef: 'Vorlesung 01 · Einführung und die Shell',
  learningGoals: [
    'Aufgaben eines Betriebssystems definieren und den Schichtenaufbau von UNIX (Benutzerschnittstelle, Bibliotheken, Kernel) abgrenzen.',
    'Den Unterschied zwischen statischem Programm und laufendem Prozess inklusive virtuellem 64-Bit-Adressraum und MMU erklären.',
    'Die Programmausführung nach von Neumann (PC) sowie Hardware-/Software-Interrupts und den kontrollierten Wechsel in den System-Mode bei Systemaufrufen nachvollziehen.',
    'Die Shell sicher nutzen: Verarbeitungszyklus, interne vs. externe Kommandos, Quoting, Exit Codes (`$?`), Datenströme (`stdin`/`stdout`/`stderr`), Pipes und Shell-Skripte.',
  ],
  labId: 'shell-syscalls',
  labTitle: 'Interrupt- & Shell-Pipeline-Labor',
  labDescription:
    'Steuere den User-/System-Mode-Wechsel bei Interrupts und Systemaufrufen Schritt für Schritt und teste Datenströme (`stdin`/`stdout`/`stderr`), Umleitungen, Pipes und Exit Codes.',
  lessons: [
    {
      id: 'ch1-grundlagen-betriebssysteme',
      chapterId: 'ch1-einfuehrung-shell',
      number: '1.1',
      title: 'Grundlagen der Betriebssysteme',
      subtitle: 'Definition, UNIX-Architektur (Shell, Bibliotheken, Kernel), Prozesse sowie Benutzer & Gruppen',
      readingTimeMin: 6,
      tags: ['Betriebssystem', 'UNIX', 'Kernel', 'Prozess', 'Benutzer & Gruppen'],
      summary:
        'Ein Betriebssystem ermöglicht die gleichzeitige, komfortable und hardwareunabhängige Nutzung eines Rechners. Im UNIX-Modell trennt man zwischen Benutzerschnittstelle, Bibliotheken und dem Kernel, der als einziger direkt auf die Hardware zugreifen darf.',
      sections: [
        {
          id: 'ch1-1-definition',
          heading: '1. Was ist ein Betriebssystem?',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ohne Betriebssystem müsste jedes Anwendungsprogramm selbst wissen, wie Festplattensektoren angesteuert, Tastendrücke abgefragt oder Speicherriegel verwaltet werden. Das Betriebssystem bildet die vermittelnde Software-Schicht zwischen Hardware, Anwendungen und Nutzern.',
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Definition: Betriebssystem',
              body: 'Software, die die **gleichzeitige**, **komfortable** und **hardwareunabhängige** Nutzung des Rechners ermöglicht — einschließlich seiner Verbindungen zur Außenwelt (Anwendungssoftware und Anwender).',
            },
            {
              type: 'bullets',
              title: 'Die drei Kernziele im Überblick',
              items: [
                '**Hardwareunabhängigkeit:** Programme nutzen abstrakte Konzepte wie Dateien oder Speicher statt konkreter Hardware-Register.',
                '**Gleichzeitigkeit:** Mehrere Programme und Benutzer teilen sich CPU, Hauptspeicher und Geräte geordnet und ohne sich gegenseitig zu stören.',
                '**Komfort & Sicherheit:** Standardisierte Schnittstellen, Benutzeranmeldung und Zugriffskontrollen schützen Daten und Systemstabilität.',
              ],
            },
          ],
        },
        {
          id: 'ch1-1-aufbau-unix',
          heading: '2. Aufbau des UNIX-Betriebssystems',
          blocks: [
            {
              type: 'paragraph',
              text: 'Das UNIX-Betriebssystem ist schichtenförmig aufgebaut. Entscheidend ist die Abgrenzung, welche Schichten unprivilegiert im **User-Mode** laufen und welche Komponente die volle Kontrolle über die Hardware besitzt.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch1-1-aufbau-unix',
title: 'Schichtenmodell eines UNIX-Systems',
              ascii: `+-------------------------------------------------------+
|  Anwendungen & Benutzerschnittstelle (GUIs / Shells)  |  <- User-Mode
+-------------------------------------------------------+
|  Bibliotheken (Standard- & Spezialbibliotheken)       |  <- User-Mode
+-------------------------------------------------------+
|             Systemaufrufe (System Calls)              |  <- Kontrollierter Übergang
+-------------------------------------------------------+
|  Kernel ("UNIX im engeren Sinne")                     |  <- System-Mode (darf alles)
+-------------------------------------------------------+
|  Hardware (CPU, RAM, Festplatte, Netzwerkkarte)       |
+-------------------------------------------------------+`,
              caption: 'Der Kernel kapselt die Hardware; Anwendungen greifen nur kontrolliert über Systemaufrufe darauf zu.',
            },
            {
              type: 'table',
              title: 'Die drei Schichten über der Hardware',
              headers: ['Schicht', 'Aufgabe & Merkmale', 'Abgrenzung'],
              rows: [
                [
                  '**Benutzerschnittstelle**',
                  'Interaktion mit dem Menschen (viele verschiedene GUIs oder Kommandozeilen-Shells möglich)',
                  'Für normale Anwendungen **nicht** Teil des eigentlichen Betriebssystemkerns',
                ],
                [
                  '**Bibliotheken**',
                  'Sammlung wiederverwendbarer Funktionen (Standard-Bibliotheken wie `libc` und Spezialbibliotheken)',
                  'Kapseln häufige Aufgaben und bereiten bei Bedarf Systemaufrufe vor',
                ],
                [
                  '**Kernel**',
                  'Verwaltet CPU, Speicher, Geräte, Dateien und Rechte — „UNIX im engeren Sinne“',
                  '**Darf als einziger alles** und kontrolliert alles; vom Anwender nur über Systemaufrufe nutzbar',
                ],
              ],
            },
          ],
        },
        {
          id: 'ch1-1-prozess',
          heading: '3. Erste Einordnung: Programm vs. Prozess',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **Prozess** ist ein laufendes Programm, das verschieden weit in seiner Ausführung fortgeschritten sein kann. Während das Programm als statische Datei auf der Platte liegt, besitzt jeder aktive Prozess einen eigenen **Adressraum** (Programmcode, Daten, Stack, Heap) sowie einen Ausführungszustand.',
            },
            {
              type: 'bullets',
              title: 'Grundlegende Prozesszustände',
              items: [
                '**`running` (rechnend):** Der Prozess wird aktuell von einer CPU ausgeführt.',
                '**`waiting` / bereit:** Der Prozess könnte weiterrechnen und wartet auf die Zuteilung von CPU-Zeit.',
                '**`blocked` (blockiert):** Der Prozess wartet auf ein externes Ereignis (z. B. Festplatte oder Tastatur).',
              ],
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Merke: Prozess ungleich Programm',
              body: 'Das **Programm** ist der statische Code auf dem Datenträger. Der **Prozess** ist die lebendige Ausführung zur Laufzeit mit eigenem Adressraum, eigenem Programmzähler und aktuellem Status. Indem die CPU zwischen ausführbaren Prozessen wechselt, entsteht **Multiprogrammbetrieb**.',
            },
          ],
        },
        {
          id: 'ch1-1-benutzer-gruppen',
          heading: '4. Benutzer, Authentifikation und Gruppen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Da mehrere Personen oder Dienste denselben Rechner nutzen können, trennt das Betriebssystem strikt nach Identitäten. Jeder Benutzer besitzt neben einem lesbaren Benutzernamen eine eindeutige Benutzernummer (**UID**, User ID).',
            },
            {
              type: 'ordered',
              title: 'Von der Anmeldung bis zur Zugriffskontrolle',
              items: [
                '**Authentifikation:** Bei der Anmeldung gibt der Benutzer seinen Namen ein; das System gleicht das Passwort ab.',
                '**Prozess-Identität:** Nach dem Login läuft jeder gestartete Prozess unter dieser UID und der zugehörigen Gruppen-ID (**GID**), die im Prozesskontrollblock vermerkt sind.',
                '**Zugriffskontrolle:** Das Betriebssystem prüft anhand von UID und GID, welche Benutzer auf welche Dateien oder Geräte lesend, schreibend oder ausführend zugreifen dürfen.',
                '**Gruppen & Verzeichnis:** Mehrere Benutzer lassen sich für gemeinsame Zugriffsrechte zu **Gruppen** zusammenfassen. Die Verwaltung erfolgt oft zentral über ein **Benutzerverzeichnis**.',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Ein Betriebssystem ermöglicht die gleichzeitige, komfortable und hardwareunabhängige Nutzung des Rechners.',
        'Der Kernel ist „UNIX im engeren Sinne“ — nur er darf direkt auf Hardware zugreifen; Anwendungen nutzen ihn kontrolliert über Systemaufrufe.',
        'Benutzerschnittstellen (GUIs, Shells) und Bibliotheken liegen außerhalb des Kernels im User-Mode.',
        'Ein Prozess ist ein laufendes Programm mit eigenem Adressraum (Code, Daten, Stack, Heap) und Status (`running`, `waiting`, `blocked`).',
        'Benutzer (UID) und Gruppen (GID) bilden nach der Authentifikation die Grundlage für alle Zugriffskontrollen.',
      ],
      relatedLessonIds: ['ch1-adressraum', 'ch1-interrupts-shell', 'ch2-konzept-prozesse', 'ch4-rechte-benutzer'],
      quiz: [
        {
          id: 'q-ch1-1-1',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-grundlagen-betriebssysteme',
          type: 'single-choice',
          question: 'Welche Komponente wird im UNIX-Aufbau als „UNIX im engeren Sinne“ bezeichnet und darf als einzige alles kontrollieren?',
          options: [
            'Die Shell als Kommandozeileninterpreter',
            'Die Standard-Bibliothek (`libc`)',
            'Der Kernel',
            'Das zentrale Benutzerverzeichnis',
          ],
          correctIndex: 2,
          explanation:
            'Im UNIX-Schichtenmodell läuft nur der Kernel im privilegierten Modus und kontrolliert alle Hardware-Ressourcen direkt. Anwendungen und Bibliotheken nutzen ihn ausschließlich über Systemaufrufe.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-1-2',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-grundlagen-betriebssysteme',
          type: 'single-choice',
          question: 'Worin liegt der wesentliche Unterschied zwischen einem Programm und einem Prozess?',
          options: [
            'Ein Programm besitzt immer einen eigenen Heap und Stack, ein Prozess nicht.',
            'Ein Programm ist statischer Code auf einem Speichermedium, ein Prozess ist dessen laufende Ausführung mit eigenem Adressraum und Zustand.',
            'Ein Programm wird vom Kernel im System-Mode ausgeführt, ein Prozess nur in der Shell.',
            'Es gibt keinen Unterschied; beide Begriffe sind in UNIX Synonyme.',
          ],
          correctIndex: 1,
          explanation:
            'Das Programm ist eine statische Datei auf dem Datenträger. Erst beim Start entsteht ein Prozess als dynamische Ausführung mit eigenem Adressraum (Code, Daten, Stack, Heap) und Zustand.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-1-3',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-grundlagen-betriebssysteme',
          type: 'true-false',
          question: 'Die grafische Benutzeroberfläche (GUI) und die Shell sind unter UNIX fester Bestandteil des Betriebssystem-Kernels.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. Sowohl GUIs als auch Shells sind Benutzerschnittstellen im User-Mode, die austauschbar sind und für normale Anwendungen nicht zum Kernel gehören.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-1-4',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-grundlagen-betriebssysteme',
          type: 'single-choice',
          question: 'Welchem Zweck dient die Kombination aus Benutzer-ID (UID) und Gruppen (GID) in UNIX primär?',
          options: [
            'Sie legt die Taktfrequenz der CPU pro Programm fest.',
            'Sie vereinfacht die Vergabe und Prüfung von Zugriffskontrollen auf Objekte nach der Authentifikation.',
            'Sie bestimmt die physische Größe des Hauptspeichers in Bytes.',
            'Sie ersetzt die Notwendigkeit von Systemaufrufen.',
          ],
          correctIndex: 1,
          explanation:
            'Nach der Authentifikation (Benutzername + Passwort) definieren UID und GID die Identität der Prozesse und steuern über Zugriffskontrollen, wer auf welche Objekte zugreifen darf.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch1-adressraum',
      chapterId: 'ch1-einfuehrung-shell',
      number: '1.2',
      title: 'Der Adressraum',
      subtitle: 'Byte-Adressierung, virtueller vs. physischer Speicher, 64-Bit-Adressraumgröße und MMU',
      readingTimeMin: 4,
      tags: ['Adressraum', 'RAM', 'MMU', '64-Bit', 'Virtueller Speicher'],
      summary:
        'Jeder Rechner besitzt physischen Hauptspeicher (RAM), in dem jedes Byte über eine Adresse angesprochen wird. Das Betriebssystem stellt jedem Prozess mithilfe der MMU einen eigenen virtuellen Adressraum der Größe 2^64 Bytes bereit.',
      sections: [
        {
          id: 'ch1-2-ram-grundlagen',
          heading: '1. Physischer RAM und Byte-Adressierung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Der physische Hauptspeicher (**RAM**) eines Rechners lässt sich wie eine riesige nummerierte Liste aus Speicherzellen vorstellen. Jede einzelne **Speicherzelle ist 1 Byte groß** und wird über genau **eine eindeutige Nummer (Adresse)** angesprochen.',
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Warum Programme nicht direkt mit RAM-Adressen arbeiten sollten',
              body: 'Liefen mehrere Programme gleichzeitig mit festen physischen RAM-Adressen, würden sie sich gegenseitig überschreiben — und ein Programm wäre auf die tatsächlich verbauten RAM-Gigabytes beschränkt. Deshalb trennt das Betriebssystem die Sicht des Prozesses von der Hardware.',
            },
          ],
        },
        {
          id: 'ch1-2-virtueller-adressraum',
          heading: '2. Virtueller Adressraum und die Rolle der MMU',
          blocks: [
            {
              type: 'paragraph',
              text: 'Das Betriebssystem stellt **jedem Prozess** einen eigenen **virtuellen (logischen) Adressraum** zur Verfügung. Aus Sicht des Prozesses gehört ihm dieser riesige Adressraum ganz allein — unabhängig davon, welche anderen Prozesse gerade laufen.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch1-2-virtueller-adressraum',
title: 'Abbildung vom virtuellen Adressraum in den physischen RAM',
              ascii: `Prozess A (virtuell)             MMU (Hardware)             Physischer RAM
0x0000...0000  [ Code / Daten ]  ----\\                    +--------------------+
...            [ Heap / Stack ]  -----+---> [ Übersetzer ] --> | Frames im echten   |
0xFFFF...FFFF                    ----/      (Seitentabelle)   | RAM (z.B. 16 GB)   |
                                     ^                        +--------------------+
Prozess B (virtuell)                 |                        | Auslagerung auf    |
0x0000...0000  [ Eigener Raum ] -----+                        | Platte (Swap)      |`,
              caption: 'Die MMU übersetzt virtuelle Prozessadressen in reale RAM-Adressen und schützt Prozesse voreinander.',
            },
            {
              type: 'bullets',
              title: 'Kerneigenschaften des virtuellen 64-Bit-Adressraums',
              items: [
                '**Adressbreite 64 Bit:** Eine Adresse ist eine **64 Bit lange Binärzahl**.',
                '**Adressraumgröße:** Damit umfasst der logische Adressraum genau **2^64 Bytes** (= 16 Exabyte) — selbst wenn im Rechner z. B. nur 8 GB oder 16 GB physischer RAM stecken.',
                '**MMU-Unterstützung:** Die **Memory Management Unit (MMU)** unterstützt das Betriebssystem in Hardware dabei, die virtuellen Adressräume der Prozesse effizient in den realen RAM abzubilden.',
                '**Mehr Speicher als RAM:** Programme, die mehr Speicher anfordern als physisch im RAM vorhanden ist, können durch das Konzept des virtuellen Adressraums trotzdem ausgeführt werden (Details folgen in Kapitel 3 bei Paging und Auslagerung).',
              ],
            },
          ],
        },
        {
          id: 'ch1-2-vergleich',
          heading: '3. Gegenüberstellung: Virtuell vs. Physisch',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'Virtueller (logischer) Adressraum',
              leftPoints: [
                'Wird jedem Prozess vom Betriebssystem einzeln bereitgestellt.',
                'Auf 64-Bit-Systemen einheitlich **2^64 Bytes** groß.',
                'Erlaubt Isolation zwischen Prozessen und Ausführung großer Programme trotz begrenztem RAM.',
              ],
              rightTitle: 'Physischer Hauptspeicher (RAM)',
              rightPoints: [
                'Tatsächlich verbaute Hardware-Chips auf dem Mainboard.',
                'Jede Speicherzelle ist **1 Byte** groß und über eine Hardware-Adresse ansprechbar.',
                'Wird durch die **MMU** dynamisch an laufende Prozesse vergeben.',
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: 64-Bit-Adresse gleich 64 Bytes?',
              body: 'Nein! Eine 64-Bit-Adresse ist eine 64 Bit (8 Byte) lange Binärzahl, die den **Index** einer 1-Byte-Speicherzelle angibt. Mit `64` Bits lassen sich `2^64` verschiedene Byte-Zellen adressieren — die Adressraumgröße beträgt daher **2^64 Bytes**, nicht 64 Bytes.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Im Hauptspeicher (RAM) ist jede Speicherzelle 1 Byte groß und über eine eindeutige Adresse ansprechbar.',
        'Das Betriebssystem gibt jedem Prozess einen eigenen virtuellen Adressraum.',
        'Bei einer 64-Bit-Architektur ist jede Adresse eine 64 Bit lange Binärzahl; der virtuelle Adressraum umfasst 2^64 Bytes.',
        'Die MMU (Memory Management Unit) übersetzt in Hardware die virtuellen Adressen der Prozesse in physische RAM-Adressen.',
        'Durch virtuelle Adressräume können Programme auch dann laufen, wenn ihr Adressraum größer als der physisch verbaute RAM ist.',
      ],
      relatedLessonIds: ['ch1-grundlagen-betriebssysteme', 'ch3-grundlagen-adressumwandlung', 'ch3-paging', 'ch3-linux-ram'],
      quiz: [
        {
          id: 'q-ch1-2-1',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-adressraum',
          type: 'single-choice',
          question: 'Wie groß ist eine einzelne adressierbare Speicherzelle im RAM, und wie groß ist der gesamte virtuelle Adressraum bei 64-Bit-Adressen?',
          options: [
            '1 Bit pro Zelle; 2^64 Bits gesamt',
            '1 Byte pro Zelle; 2^64 Bytes gesamt',
            '8 Bytes pro Zelle; 64 GB gesamt',
            '4 KB pro Zelle; 2^32 Bytes gesamt',
          ],
          correctIndex: 1,
          explanation:
            'Jede Speicherzelle im RAM ist 1 Byte groß und hat eine eigene Adresse. Bei 64 Bit langen Adressen können 2^64 verschiedene Bytes angesprochen werden.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-2-2',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-adressraum',
          type: 'single-choice',
          question: 'Welche Hardware-Komponente unterstützt das Betriebssystem dabei, virtuelle Adressräume in den realen RAM abzubilden?',
          options: ['ALU (Arithmetic Logic Unit)', 'MMU (Memory Management Unit)', 'DMA-Controller', 'PCIe-Bus'],
          correctIndex: 1,
          explanation:
            'Die Memory Management Unit (MMU) übersetzt die virtuellen Adressen eines Prozesses schnell in physische RAM-Adressen.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-2-3',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-adressraum',
          type: 'true-false',
          question: 'Ein Programm, das einen größeren virtuellen Adressraum verwendet als physischer RAM verbaut ist, kann auf einem System mit MMU grundsätzlich nicht gestartet werden.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. Gerade durch den virtuellen Adressraum und die Abbildung über die MMU (inklusive Auslagerung ungenutzter Teile) können Programme laufen, die mehr Speicher als den vorhandenen RAM beanspruchen.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch1-interrupts-shell',
      chapterId: 'ch1-einfuehrung-shell',
      number: '1.3',
      title: 'Von-Neumann-Architektur, Interrupts & Systemaufrufe',
      subtitle: 'Programmzähler (PC), Polling vs. Interrupts, User-/System-Mode und der Ablauf von Systemaufrufen',
      readingTimeMin: 8,
      tags: ['Von-Neumann', 'Programmzähler', 'Interrupts', 'Polling', 'Systemaufrufe', 'System-Mode'],
      summary:
        'Die CPU arbeitet nach dem Von-Neumann-Zyklus stur einen Befehl nach dem anderen ab. Um auf externe Ereignisse ohne Polling zu reagieren und kontrolliert vom User-Mode in den System-Mode zu wechseln, nutzt das Betriebssystem Hardware- und Software-Interrupts.',
      sections: [
        {
          id: 'ch1-3-von-neumann',
          heading: '1. Rechneraufbau nach von Neumann & Befehlszyklus',
          blocks: [
            {
              type: 'paragraph',
              text: 'Im klassischen **Von-Neumann-Rechner** sind **CPU**, **Hauptspeicher (RAM)** und **Ein-/Ausgabegeräte** gemeinsam an einen zentralen **Transportbus** (Systembus) angeschlossen. Befehle und Daten liegen gemeinsam im RAM.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch1-3-von-neumann',
title: 'Von-Neumann-Architektur & CPU-Befehlszyklus',
              ascii: `+--------------+      +--------------+      +-------------------+
|     CPU      |      |     RAM      |      |  Geräte / I/O     |
|  [Register]  |      |  Befehle &   |      |  Tastatur, Timer, |
|  [   PC   ]  |      |    Daten     |      |  Platte, Netz     |
+------+-------+      +------+-------+      +---------+---------+
       |                     |                        |
=======+=====================+========================+======= Transportbus`,
              caption: 'Der Programmzähler (PC) in der CPU zeigt stets auf die Speicheradresse des nächsten auszuführenden Befehls.',
            },
            {
              type: 'ordered',
              title: 'Ablauf bei der Programmausführung',
              items: [
                'In einem speziellen CPU-Register — dem **Programmzähler (`PC`)** — steht die Adresse des nächsten Befehls.',
                'Die CPU liest den Befehl aus dem RAM, lädt ggf. Operanden, berechnet das Ergebnis und schreibt es bei Bedarf zurück in den RAM.',
                'War der Befehl ein **Sprungbefehl**, wird `PC = Sprungadresse` gesetzt; ansonsten wird der Zähler einfach um eins weitergeschaltet (`PC++`).',
                'Danach startet der Zyklus wieder bei Schritt 1.',
              ],
            },
          ],
        },
        {
          id: 'ch1-3-polling-vs-interrupt',
          heading: '2. Problem: Wie merkt die CPU externe Ereignisse?',
          blocks: [
            {
              type: 'paragraph',
              text: 'Während die CPU Befehle ausführt, merkt sie von allein **nicht**, dass beispielsweise eine Taste gedrückt wurde, ein Timer abläuft oder ein Netzwerkpaket eintrifft. Grundsätzlich gibt es zwei Lösungsansätze:',
            },
            {
              type: 'comparison',
              leftTitle: 'Polling (aktives Nachschauen)',
              leftPoints: [
                'Alle Programme müssen so geschrieben werden, dass sie regelmäßig in Schleifen nach neuen Ereignissen fragen.',
                'Verschwendet wertvolle CPU-Zeit für leere Prüfungen.',
                'Reaktionszeit hängt davon ab, wie oft das Programm prüft.',
              ],
              rightTitle: 'Interrupts (Unterbrechungen)',
              rightPoints: [
                'Ein Hardware-Baustein unterbricht die CPU genau dann, wenn tatsächlich ein Ereignis eintritt.',
                'Die CPU verzweigt sofort in eine spezielle **Interrupt-Routine** im Kernel.',
                'Zwischen den Ereignissen laufen normale Programme ohne Prüf-Overhead.',
              ],
            },
            {
              type: 'ordered',
              title: 'Der exakte 6-Schritte-Ablauf eines Interrupts',
              items: [
                'Die CPU **sichert die Rücksprungadresse** (den aktuellen Wert von `PC` samt Status).',
                'In den `PC` wird die **Einsprungadresse der Interrupt-Routine** kopiert.',
                'Die CPU schaltet vom unprivilegierten **User-Mode** in den privilegierten **System-Mode** (Kernel-Mode).',
                'Die Interrupt-Routine **behandelt das Ereignis** im Kernel.',
                'Der **alte CPU-Zustand** (Register, Modus) wird wiederhergestellt.',
                'Der `PC` erhält wieder die **Rücksprungadresse**, und das unterbrochene Programm läuft nahtlos weiter.',
              ],
            },
            {
              type: 'bullets',
              title: 'Auslöser: Hardware- vs. Software-Ereignisse',
              items: [
                '**Hardware-Ereignisse (asynchron):** Treten unabhängig vom gerade laufenden Code auf — z. B. Beginn/Ende einer E/A-Operation (Tastendruck, Festplatte fertig) oder ein abgelaufener **Timer** (die Uhr im Rechner, die regelmäßige Unterbrechungen für Zeitscheiben im Scheduling auslöst).',
                '**Software-Ereignisse (synchron/gewollt):** Spezielle Maschinenbefehle im Programm (Trap / Software-Interrupt), die eine **gewollte** Unterbrechung auslösen — genau darauf basieren Systemaufrufe!',
              ],
            },
          ],
        },
        {
          id: 'ch1-3-systemaufrufe',
          heading: '3. Systemaufrufe (System Calls)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Wenn Anwendungen die Abstraktionen und Hardware-Dienste des Betriebssystems nutzen wollen (z. B. Datei öffnen, Speicher anfordern oder mit `fork` einen neuen Prozess erzeugen), dürfen sie den Kernel nicht direkt aufrufen — das würde den Speicherschutz aushebeln. Stattdessen nutzen sie **Systemaufrufe**.',
            },
            {
              type: 'ordered',
              title: 'Ablauf eines Systemaufrufs in 6 Schritten',
              items: [
                'Die Systemfunktion (in der Bibliothek) überprüft die übergebenen Parameter.',
                'Sie kopiert die Parameter an die vorgesehenen Stellen (z. B. in definierte CPU-Register oder auf den Stack).',
                'Ein spezieller **Befehl für einen Software-Interrupt** wird ausgeführt.',
                'Die CPU wechselt in den **System-Mode** und springt in die zuständige Kernel-Interrupt-Routine.',
                'Die Routine liest die Parameter aus und bearbeitet die gewünschte Betriebssystemfunktion.',
                'Die Funktionsergebnisse werden an den Aufrufer zurückkopiert und die CPU kehrt in den **User-Mode** zurück.',
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Merke: Warum Systemaufrufe Software-Interrupts nutzen',
              body: 'Systemaufrufe setzen auf **Software-Interrupts** auf, weil dies der einzige kontrollierte Weg ist, aus dem **User-Mode** in den **System-Mode** zu wechseln, ohne dass ein Programm beliebigen eigenen Code mit Kernel-Rechten ausführen kann.',
            },
            {
              type: 'lab',
              labId: 'shell-syscalls',
              initialTab: 'interrupts',
              title: 'Interaktiv testen: User-/System-Mode & Interrupt-Stepper',
              intro:
                'Durchlaufe den 6-Schritte-Ablauf sowohl für einen Hardware-Timer-Interrupt als auch für einen Systemaufruf via Software-Interrupt und vergleiche ihn mit Polling.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Im Von-Neumann-Rechner hängen CPU, RAM und Geräte an einem gemeinsamen Transportbus; der Programmzähler (`PC`) zeigt stets auf den nächsten Befehl.',
        'Interrupts ersetzen ineffizientes Polling: Erst bei einem Ereignis wird die CPU unterbrochen.',
        'Interrupt-Ablauf: Rücksprungadresse sichern -> Einsprungadresse in PC -> System-Mode -> Routine ausführen -> Zustand wiederherstellen -> Rücksprung in User-Mode.',
        'Hardware-Interrupts (E/A, Timer) treten asynchron auf; Software-Interrupts werden gezielt per Befehl ausgelöst.',
        'Systemaufrufe nutzen Software-Interrupts, um Parameter sicher an den Kernel zu übergeben und kontrolliert in den System-Mode zu wechseln.',
      ],
      relatedLessonIds: ['ch1-grundlagen-betriebssysteme', 'ch2-konzept-prozesse', 'ch2-prozesse-unix'],
      labId: 'shell-syscalls',
      quiz: [
        {
          id: 'q-ch1-3-1',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-interrupts-shell',
          type: 'single-choice',
          question: 'Was geschieht im Von-Neumann-Befehlszyklus unmittelbar, nachdem ein normaler (Nicht-Sprung-)Befehl ausgeführt wurde?',
          options: [
            'Die CPU wechselt automatisch in den System-Mode.',
            'Der Programmzähler (`PC`) wird auf den nächsten Befehl hochgezählt (`PC++`).',
            'Der gesamte RAM wird auf die Festplatte gesichert.',
            'Der Scheduler beendet den aktuellen Prozess.',
          ],
          correctIndex: 1,
          explanation:
            'Handelt es sich nicht um einen Sprungbefehl (der den PC auf die Sprungadresse setzt), wird der Programmzähler einfach weitergeschaltet (`PC++`).',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-3-2',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-interrupts-shell',
          type: 'single-choice',
          question: 'Warum sind Interrupts dem Polling bei der Ereigniserkennung meist überlegen?',
          options: [
            'Bei Interrupts muss die CPU gar keinen Speicher mehr ansprechen.',
            'Die CPU verschwendet keine Rechenzeit mit regelmäßigem Nachfragen, sondern wird nur beim tatsächlichen Ereignis unterbrochen.',
            'Polling funktioniert nur auf 64-Bit-Systemen, Interrupts auf allen.',
            'Interrupts laufen vollständig im User-Mode ohne Kernel-Beteiligung.',
          ],
          correctIndex: 1,
          explanation:
            'Beim Polling müssen Programme ständig prüfen, ob ein Ereignis vorliegt. Interrupts unterbrechen die CPU ereignisgesteuert genau dann, wenn etwas passiert.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-3-3',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-interrupts-shell',
          type: 'single-choice',
          question: 'Welche Aussage zur Umsetzung von Systemaufrufen (z. B. `fork` oder `read`) trifft zu?',
          options: [
            'Sie werden als normale Funktionsaufrufe im User-Mode ohne Moduswechsel ausgeführt.',
            'Sie nutzen einen Software-Interrupt, um kontrolliert vom User-Mode in den System-Mode zu wechseln.',
            'Sie warten auf einen Hardware-Timer-Interrupt, bevor Parameter geprüft werden.',
            'Sie umgehen die Interrupt-Routine und schreiben direkt in Hardware-Register.',
          ],
          correctIndex: 1,
          explanation:
            'Systemfunktionen prüfen und platzieren die Parameter und lösen dann einen Software-Interrupt aus. Dadurch wechselt die CPU kontrolliert in den System-Mode und führt die definierte Kernel-Routine aus.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-3-4',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-interrupts-shell',
          type: 'single-choice',
          question: 'Warum ist ein Hardware-Timer-Interrupt für ein modernes Betriebssystem unverzichtbar?',
          options: [
            'Er komprimiert den virtuellen Adressraum auf 32 Bit.',
            'Er unterbricht rechnende Programme regelmäßig und bildet damit die Grundlage für Zeitscheiben im Scheduling.',
            'Er ersetzt die MMU beim Übersetzen von Paging-Adressen.',
            'Er löscht nach jedem Befehl den Programmzähler (`PC`).',
          ],
          correctIndex: 1,
          explanation:
            'Der Timer löst regelmäßig asynchrone Hardware-Interrupts aus. So erhält der Kernel periodisch die Kontrolle zurück und kann beim Timesharing-Scheduling die CPU neu zuteilen.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch1-benutzung-shell',
      chapterId: 'ch1-einfuehrung-shell',
      number: '1.4',
      title: 'Benutzung der Shell (Praxis & Skripting)',
      subtitle: 'Verarbeitungszyklus, Kommandotypen, Quoting, Exit Codes, Datenströme, Pipes & Shell-Skripte',
      readingTimeMin: 11,
      tags: ['Shell', 'Bash', 'Datenströme', 'Pipes', 'Exit Code', 'Shell-Skripte'],
      summary:
        'Die Shell ist der Kommandozeileninterpreter zwischen Anwender und Betriebssystem. Sie zerlegt Eingabezeilen, ersetzt Metazeichen, startet interne oder externe Kommandos, wertet Exit Codes (`$?`) aus und verknüpft Datenströme über Umleitungen und Pipes.',
      sections: [
        {
          id: 'ch1-4-zyklus-kommandos',
          heading: '1. Grundlagen, Verarbeitungszyklus & Kommandotypen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die **Shell** (CLI, z. B. `bash`) nimmt Textzeilen entgegen, interpretiert sie und startet passende Anwendungen samt übergebenen Argumenten (z. B. `gcc -c xy.c`).',
            },
            {
              type: 'ordered',
              title: 'Der 4-Schritte-Verarbeitungszyklus der Shell',
              items: [
                '**Warten** auf die Eingabe einer Befehlszeile.',
                '**Interpretieren:** Ersetzen von Shell-Metazeichen (wie `*`, `$`, `` ` ``) und Zerlegen der Zeile in Worte (`1. Wort = Kommando`, `Folgeworte = Parameter`).',
                '**Ausführen** des Kommandos mit seinen Parametern.',
                '**Rückkehr** zu Schritt 1 (neues Prompt).',
              ],
            },
            {
              type: 'table',
              title: 'Interne vs. externe Kommandos und Diagnose-Befehle',
              headers: ['Begriff / Befehl', 'Bedeutung & Verhalten'],
              rows: [
                [
                  '**Internes Kommando (Built-in)**',
                  'Wird direkt von der Shell über interne Funktionen ausgeführt, ohne einen neuen Prozess zu starten (z. B. `cd`, `echo`).',
                ],
                [
                  '**Externes Kommando**',
                  'Eigenständiges installiertes Programm. Die Shell startet dafür einen neuen Prozess und wartet auf dessen Ende (z. B. `ls`, `gcc`).',
                ],
                ['`type <kommando>`', 'Prüft, ob ein Befehl ein **internes** Shell-Built-in oder ein **externes** Programm ist.'],
                ['`which <kommando>`', 'Zeigt den exakten Dateipfad eines externen Programms aus `$PATH` an.'],
              ],
            },
          ],
        },
        {
          id: 'ch1-4-verkettung-path',
          heading: '2. Verkettung (; vs. &&), Pfadsuche ($PATH) & Exit Codes ($?)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Wird ein Befehl ohne Pfad eingegeben, durchsucht die Shell die in der Umgebungsvariablen `$PATH` hinterlegten Verzeichnisse. Liegt ein Programm nicht in `$PATH`, muss der Pfad explizit **absolut** (`/home/user/bin/prog1`) oder **relativ** (`./bin/prog1`) angegeben werden.',
            },
            {
              type: 'table',
              title: 'Befehlsverkettung und Statuscodes',
              headers: ['Konstrukt / Code', 'Wirkung & Bedeutung', 'Beispiel'],
              rows: [
                ['`;`', '**Sequentielle Ausführung:** Kommando 2 läuft immer nach Kommando 1 — unabhängig vom Erfolg.', '`echo Hallo; ls *.pdf`'],
                ['`&&`', '**Bedingte Ausführung:** Kommando 2 läuft **nur**, wenn Kommando 1 erfolgreich war (`$? == 0`).', '`make && ./programm`'],
                ['Exit Code `0`', 'Programm wurde **erfolgreich** beendet (abfragbar über `$?`).', '`ls /tmp; echo $?` -> `0`'],
                ['Exit Code `>= 1`', 'Es ist ein **Fehler** aufgetreten (genauer Wert applikationsabhängig).', '`ls /gibtsnicht; echo $?` -> `2`'],
              ],
            },
          ],
        },
        {
          id: 'ch1-4-quoting',
          heading: '3. Anführungszeichen & Kommando-Substitution',
          blocks: [
            {
              type: 'paragraph',
              text: 'Beim Interpretieren der Befehlszeile steuert das **Quoting**, ob Metazeichen und Variablen ausgewertet werden oder wörtlich erhalten bleiben:',
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Quoting und Kommando-Substitution im Vergleich',
              code: `uvw="bsn1"

echo 'abc $uvw'        # Einfache Anführungszeichen -> Ausgabe: abc $uvw (wörtlich!)
echo "abc $uvw"        # Doppelte Anführungszeichen -> Ausgabe: abc bsn1 (Variable ersetzt)
erg=$(ls *.pdf)        # Kommando-Substitution    -> speichert Ausgabe von ls in erg`,
              caption: 'Einfache Quotes schützen alles wörtlich; doppelte Quotes erlauben Variablenersetzung und halten Leerzeichen als ein Wort zusammen.',
            },
          ],
        },
        {
          id: 'ch1-4-datenstroeme-pipes',
          heading: '4. Datenströme (0, 1, 2), Umleitungen & Pipes',
          blocks: [
            {
              type: 'paragraph',
              text: 'Jeder UNIX-Prozess erhält beim Start standardmäßig **drei offene E/A-Kanäle** (Dateideskriptoren): `stdin` (Kanal `0`, Standardeingabe von der Tastatur), `stdout` (Kanal `1`, Standardausgabe auf den Bildschirm) und `stderr` (Kanal `2`, Standardfehlerausgabe auf den Bildschirm).',
            },
            {
              type: 'diagram',
                            diagramId: 'ch1-4-datenstroeme-pipes',
title: 'Die drei Standard-Datenströme eines Prozesses',
              ascii: `Tastatur / Datei --[ stdin (FD 0) ]--> +-------------+
                                       |  Kommando / | --[ stdout (FD 1) ]--> Ziel
                                       |  Prozess    | --[ stderr (FD 2) ]--> Fehler
                                       +-------------+`,
            },
            {
              type: 'table',
              title: 'Wichtige Umleitungsoperatoren und Pipelines',
              headers: ['Operator', 'Wirkung', 'Beispiel'],
              rows: [
                ['`>` bzw. `1>`', 'Lenkt `stdout` in eine Datei um (**überschreibt** bestehenden Inhalt).', '`ls -l > liste`'],
                ['`>>` bzw. `1>>`', 'Hängt `stdout` **am Ende** der Datei an.', '`ls -l >> liste`'],
                ['`<`', 'Liest `stdin` aus einer Datei statt von der Tastatur.', '`wc < eingabedatei`'],
                ['`2>`', 'Lenkt Fehlermeldungen (`stderr`) separat um.', '`find / -name xy 2> /dev/null`'],
                ['`2>&1`', 'Lenkt `stderr` auf dasselbe Ziel wie `stdout`.', '`find / -name xy > liste 2>&1`'],
                ['`|` (Pipe)', 'Verbindet `stdout` des linken Kommandos direkt mit `stdin` des rechten Kommandos.', '`cat log.txt | grep ERROR | wc -l`'],
              ],
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Praxis-Pipeline aus der Vorlesung: aktive Benutzer ermitteln',
              code: `ps -elf | tr -s ' ' | cut -d ' ' -f 3 | sort | uniq`,
              caption: 'Verkettet Prozessliste, Leerzeichen-Komprimierung, Spaltenextraktion (Spalte 3 = UID), Sortierung und Duplikat-Entfernung.',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: Reihenfolge bei `> liste 2>&1`',
              body: 'Die Umleitung wird von links nach rechts ausgewertet! Bei `cmd > liste 2>&1` zeigt `stdout` zuerst auf `liste`, und danach wird `stderr` (`2`) auf das aktuelle Ziel von `stdout` (`&1`, also `liste`) umgebogen. Umgekehrt (`cmd 2>&1 > liste`) würde `stderr` auf dem Terminal bleiben!',
            },
            {
              type: 'lab',
              labId: 'shell-syscalls',
              initialTab: 'pipeline',
              title: 'Interaktiv testen: Shell-Pipeline- & Datenstrom-Werkbank',
              intro:
                'Beobachte in der Werkbank live, welche Ausgaben über FD 1 (`stdout`) und FD 2 (`stderr`) fließen, wie `>` vs. `2>` trennt und welchen Exit Code `$?` liefert.',
            },
          ],
        },
        {
          id: 'ch1-4-skripte',
          heading: '5. Shell-Skripte & Kontrollstrukturen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein Shell-Skript bündelt wiederkehrende Befehlsfolgen in einer Textdatei. Damit es direkt als Programm ausführbar wird, braucht es drei Schritte: einen **Shebang** in der allerersten Zeile (`#!/bin/bash`), das **Ausführrecht** (`chmod +x skript.sh`) und den Aufruf über seinen Pfad (`./skript.sh`).',
            },
            {
              type: 'table',
              title: 'Spezielle Parameter-Variablen & `test`-Operatoren',
              headers: ['Element', 'Bedeutung'],
              rows: [
                ['`$0`', 'Name des aufgerufenen Skripts'],
                ['`$1`, `$2`, ..., `${10}`', 'Übergabeparameter (ab dem 10. Parameter mit geschweiften Klammern `${10}`)'],
                ['`$#` / `$@`', 'Anzahl der übergebenen Parameter (`$#`) / alle Parameter als Liste (`$@`)'],
                ['Zahlenvergleich (`test` / `[ ... ]`)', '`-eq` (==), `-ne` (!=), `-gt` (>), `-ge` (>=), `-lt` (<), `-le` (<=)'],
                ['Strings (`[ ... ]`)', '`==`, `!=`, `-z "$x"` (leer), `-n "$x"` (nicht leer)'],
                ['Dateien (`[ ... ]`)', '`-e` (existiert), `-f` (reguläre Datei), `-d` (Verzeichnis), `-r` / `-w` (lesbar/schreibbar)'],
                ['Logik (`[ ... ]`)', '`-a` (AND), `-o` (OR), `!` (NOT) — Details über `man test`'],
              ],
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Verzweigungen und Schleifen in der Bash',
              code: `#!/bin/bash

if [ "$#" -lt 1 ]; then
    echo "Nutzung: $0 <datei>" >&2
    exit 1
elif [ -f "$1" ]; then
    echo "Reguläre Datei $1 gefunden."
else
    echo "$1 ist keine reguläre Datei."
fi

for file in *.jpg; do
    echo "Kopiere Datei $file"
    cp "$file" "$file.bak"
done

COUNT=1
while [ $COUNT -le 10 ]; do
    echo "Schleifendurchlauf bei $COUNT"
    COUNT=$((COUNT + 1))
done`,
              caption: 'Beachte die Pflicht-Leerzeichen innerhalb von `[ ... ]` und die Zuweisung ohne Leerzeichen (`COUNT=1`).',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Verarbeitungszyklus der Shell: Eingabe warten -> Metazeichen ersetzen & in Worte zerlegen -> Ausführen -> nächstes Prompt.',
        '`type` unterscheidet Built-in vs. externes Programm; `which` zeigt den Pfad in `$PATH`.',
        'Exit Codes: `0` = Erfolg, `>= 1` = Fehler (`$?` speichert den letzten Rückgabewert; `&&` prüft genau darauf).',
        'Quoting: `\'...\'` lässt Text komplett wörtlich, `"..."` löst Variablen auf, `$(...)` setzt Kommando-Ausgaben ein.',
        'Datenströme: `0 = stdin`, `1 = stdout`, `2 = stderr`; Umleitungen (`>`, `>>`, `<`, `2>`, `2>&1`) und Pipes (`|`) lenken sie flexibel um.',
        'Shell-Skripte benötigen Shebang (`#!/bin/bash`) + `chmod +x`; `if`/`for`/`while` testen Bedingungen mit `[ ... ]` (`man test`).',
      ],
      relatedLessonIds: ['ch1-interrupts-shell', 'ch2-prozesse-unix', 'ch4-rechte-benutzer'],
      labId: 'shell-syscalls',
      quiz: [
        {
          id: 'q-ch1-4-1',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-benutzung-shell',
          type: 'code-output',
          language: 'bash',
          question: 'Welche Ausgabe erzeugt das folgende Shell-Snippet?',
          code: `name="BSN"
echo 'Kurs: $name'`,
          options: ['Kurs: BSN', 'Kurs: $name', '$name', 'Syntaxfehler'],
          correctIndex: 1,
          explanation:
            'Einfache Anführungszeichen (`\'...\'`) verhindern jede Variablenersetzung und Interpretation von Metazeichen. Deshalb bleibt `$name` wörtlich stehen.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-4-2',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-benutzung-shell',
          type: 'single-choice',
          question: 'Wann wird bei `cmd1 && cmd2` das zweite Kommando `cmd2` ausgeführt?',
          options: [
            'Immer, unabhängig vom Ausgang von `cmd1`',
            'Nur wenn `cmd1` mit dem Exit Code `0` beendet wurde',
            'Nur wenn `cmd1` einen Fehler (Exit Code >= 1) gemeldet hat',
            'Gleichzeitig parallel zu `cmd1` im Hintergrund',
          ],
          correctIndex: 1,
          explanation:
            'Der Operator `&&` prüft den Exit Code (`$?`) des ersten Befehls und startet `cmd2` ausschließlich bei Erfolg (`0`). Im Gegensatz dazu führt `;` beide Befehle bedingungslos nacheinander aus.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-4-3',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-benutzung-shell',
          type: 'single-choice',
          question: 'Welcher Aufruf leitet sowohl die Standardausgabe (`stdout`) als auch Fehlermeldungen (`stderr`) in die Datei `protokoll.txt` um?',
          options: [
            'find / -name xy > protokoll.txt',
            'find / -name xy 2> protokoll.txt',
            'find / -name xy > protokoll.txt 2>&1',
            'find / -name xy | protokoll.txt',
          ],
          correctIndex: 2,
          explanation:
            'Zuerst lenkt `> protokoll.txt` Kanal 1 (`stdout`) in die Datei. Anschließend koppelt `2>&1` Kanal 2 (`stderr`) an das aktuelle Ziel von Kanal 1.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-4-4',
          chapterId: 'ch1-einfuehrung-shell',
          lessonId: 'ch1-benutzung-shell',
          type: 'single-choice',
          question: 'Welchen Ausdruck verwendest du in einem Bash-Skript, um korrekt auf das zehnte übergebene Argument zuzugreifen?',
          options: ['$10', '${10}', '$#10', '$@10'],
          correctIndex: 1,
          explanation:
            'Ab dem zehnten Parameter sind geschweifte Klammern erforderlich: `${10}`. Ohne Klammern würde `$10` als Wert von `$1` gefolgt von der Ziffer `0` interpretiert.',
          difficulty: 'klausur',
        },
      ],
    },
  ],
};
