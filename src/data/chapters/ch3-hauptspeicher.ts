import { Chapter } from '../../types/course';

export const ch3Hauptspeicher: Chapter = {
  id: 'ch3-hauptspeicher',
  number: 3,
  title: 'Hauptspeicherverwaltung',
  shortTitle: 'Hauptspeicher & Paging',
  subtitle: 'MMU, Adressumwandlung, Prozess-Segmente, Partitionierung, Paging, Segmentierung, Swapping & Linux-RAM',
  accentColor: '#0369a1',
  iconName: 'Layers',
  lectureRef: 'Vorlesung 03 · Hauptspeicherverwaltung',
  learningGoals: [
    'Horizontale und vertikale Schutzkonzepte der MMU erklären sowie die Kette Compiler -> Binder -> Lader nachvollziehen.',
    'Die Speicheraufteilung eines Prozesses (Text, Data, BSS, Heap, Stack, Kern-Speicher) und Best Practices bei `malloc`/`free` beherrschen.',
    'Statische vs. dynamische Partitionierung, interne vs. externe Fragmentierung, Kompaktierung und Fit-Strategien anwenden.',
    'Paging mit Pages, Frames, Seitentabelle, TLB und Div/Mod-Bitzerlegung sicher berechnen und vom vierstufigen Linux-Paging abgrenzen.',
    'Segmentierung, Intels Hybrid-Modell, Demand Paging (Page-Fault-Ablauf), Seitenersetzung (Belady, LRU, FIFO) sowie den 64-Bit-Linux-Adressraum einordnen.',
  ],
  labId: 'virtual-memory',
  labTitle: 'Virtueller Speicher & Paging-Labor',
  labDescription:
    'Übersetze virtuelle in physische Adressen per MMU & Seitentabelle, teste First-/Best-/Next-Fit samt Kompaktierung und simuliere FIFO, LRU sowie Belady-Optimal inkl. Belady-Anomalie.',
  lessons: [
    {
      id: 'ch3-grundlagen-adressumwandlung',
      chapterId: 'ch3-hauptspeicher',
      number: '3.1',
      title: 'Grundlagen, MMU und Adressumwandlung',
      subtitle: 'Prozessisolation durch die MMU, Adresstypen und die Kette Compiler -> Binder -> Lader',
      readingTimeMin: 7,
      tags: ['MMU', 'Adressumwandlung', 'Compiler', 'Binder', 'Loader', 'Prozessisolation'],
      summary:
        'Die CPU kann Programme nur ausführen, wenn sie im Hauptspeicher (RAM) liegen. Die MMU schützt Prozesse horizontal gegeneinander und vertikal vor Zugriffen auf den Kernel, während Compiler, Binder und Loader schrittweise Programmadressen in reale RAM-Adressen überführen.',
      sections: [
        {
          id: 'ch3-1-randbedingungen',
          heading: '1. Hardware-Randbedingungen & Schutzkonzepte der MMU',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein laufender Prozess hat genau einen eigenen Adressraum, weil jede CPU Befehle und Daten ausschließlich aus dem **Hauptspeicher (RAM)** ausführen kann. Damit mehrere Prozesse sicher nebeneinander im selben RAM koexistieren, ist direkt in den CPU-Chip die **Memory Management Unit (MMU)** integriert — sie übersetzt virtuelle (logische) Adressen blitzschnell in physische RAM-Adressen.',
            },
            {
              type: 'table',
              title: 'Die zwei Schutzkonzepte der Speicherverwaltung',
              headers: ['Schutzebene', 'Schutzziel', 'Bedeutung'],
              rows: [
                [
                  '**Horizontale Trennung (Prozessisolation)**',
                  'Prozess gegen Prozess',
                  'Ein Prozess darf niemals unkontrolliert auf den Speicherbereich eines anderen Prozesses zugreifen.',
                ],
                [
                  '**Vertikale Hierarchie**',
                  'Anwendung gegen Betriebssystem',
                  'Anwendungsprozesse im User-Mode dürfen nicht auf den geschützten Speicher des Betriebssystems (Kernel) zugreifen.',
                ],
              ],
            },
          ],
        },
        {
          id: 'ch3-1-adresstypen',
          heading: '2. Adresstypen: Physisch vs. Logisch',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'Hardware-Adressen (physisch)',
              leftPoints: [
                'Beschreiben den exakten physikalischen Ort im verbauten RAM.',
                'Liegen direkt in den Adressregistern der CPU.',
                'Auf modernen Architekturen typischerweise **64 Bit** breit.',
              ],
              rightTitle: 'Programm-Adressen (logisch / virtuell)',
              rightPoints: [
                'Kommen in Assembler vor oder werden in Hochsprachen durch **Variablennamen** und **Zeiger (Pointer)** abstrahiert.',
                'Sind unabhängig von der tatsächlichen Position im physischen RAM.',
                'Werden erst durch Toolchain und MMU auf RAM-Zellen abgebildet.',
              ],
            },
          ],
        },
        {
          id: 'ch3-1-kette',
          heading: '3. Die Kette der Adressumwandlung: Compiler -> Binder -> Lader',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bis aus einem Variablennamen im Quelltext eine ausführbare Adresse im Hauptspeicher wird, durchläuft das Programm drei Stufen:',
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-1-kette',
title: 'Von Quellcode-Namen zu RAM-Adressen',
              ascii: `[Quellcode] --(1. Compiler)--> [Objektdateien x.o, y.o]
                                     |
                              (2. Binder / Linker)
                                     v
                              [Programmdatei] --(3. Lader / Loader)--> [Prozess im RAM]
                               (relative Adr. + Basisregister)         (physische Adresse)`,
            },
            {
              type: 'ordered',
              title: 'Aufgaben der drei Werkzeuge im Detail',
              items: [
                '**Compiler:** Übersetzt den Quellcode in Maschinencode und ersetzt symbolische Variablen- und Funktionsnamen durch numerische Programmadressen (in jeder Objektdatei z. B. ab Adresse `0`).',
                '**Binder (Linker):** Verbindet mehrere Objektdateien (z. B. `x.o` und `y.o`) zu einer gemeinsamen Programmdatei. Da jede Objektdatei bei Adresse `0` beginnt, nutzt der Binder **relative Adressen**: Für das zweite Modul wird ein **Basisregister** mit der Größe des ersten Moduls beschrieben, sodass sich dessen Adressen sauber verschieben.',
                '**Lader (Loader):** Beim Programmstart lädt er das Programm in einen freien Bereich des RAM und passt das Basisregister so an, dass alle logischen Adressen an einer beliebigen Stelle im physischen Speicher ausgeführt werden können.',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Programme laufen nur im RAM; die MMU übersetzt in der CPU virtuelle in physische Adressen.',
        'Die MMU sichert die horizontale Trennung (Prozessisolation) und vertikale Hierarchie (Kernel-Schutz).',
        'Physische Hardware-Adressen benennen echte RAM-Zellen (heute meist 64 Bit); logische Adressen stammen aus Variablennamen, Zeigern oder Assembler.',
        'Adressumwandlungskette: Compiler (Namen -> Adressen) -> Binder/Linker (Objektdateien per relativen Adressen & Basisregister verknüpfen) -> Loader (Startposition im RAM setzen).',
      ],
      relatedLessonIds: ['ch1-adressraum', 'ch2-konzept-prozesse', 'ch3-speicheraufteilung', 'ch3-paging'],
      quiz: [
        {
          id: 'q-ch3-1-1',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-grundlagen-adressumwandlung',
          type: 'single-choice',
          question: 'Was beschreibt die „horizontale Trennung“ im Speicherschutzkonzept?',
          options: [
            'Dass Anwendungsprozesse nicht auf den Speicher des Betriebssystems zugreifen dürfen',
            'Dass ein Prozess nicht auf den Speicherbereich anderer Prozesse zugreifen darf',
            'Dass Code- und Datensegment auf verschiedenen Festplatten liegen',
            'Dass Heap und Stack innerhalb eines Prozesses niemals in dieselbe Richtung wachsen',
          ],
          correctIndex: 1,
          explanation:
            'Horizontale Trennung (Prozessisolation) schützt Prozesse auf derselben Privilegienebene voreinander. Die Trennung zwischen Anwendungen und Kernel heißt vertikale Hierarchie.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-1-2',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-grundlagen-adressumwandlung',
          type: 'single-choice',
          question: 'Wie löst der Binder (Linker) das Problem, dass sowohl `x.o` als auch `y.o` bei Adresse `0` beginnen?',
          options: [
            'Er löscht alle Variablennamen aus `y.o` und verschiebt sie auf die Festplatte.',
            'Er nutzt relative Adressen und verschiebt das zweite Modul über die Größe des ersten Moduls (Basisregister).',
            'Er startet für jede Objektdatei automatisch einen eigenen `fork()`-Prozess.',
            'Er wandelt das Programm in eine 4-KB-Page ohne Adressen um.',
          ],
          correctIndex: 1,
          explanation:
            'Der Binder fügt Objektdateien über relative Adressen zusammen. Das zweite Modul wird um die Größe des ersten verschoben, sodass keine Adresskollisionen entstehen.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-1-3',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-grundlagen-adressumwandlung',
          type: 'single-choice',
          question: 'Welche Aufgabe übernimmt der Lader (Loader) beim Programmstart?',
          options: [
            'Er kompiliert C-Quelltext in Objektdateien.',
            'Er lädt die Programmdatei in den RAM und passt die Adressumsetzung/Basis so an, dass sie an einer beliebigen RAM-Position läuft.',
            'Er ersetzt `malloc()` automatisch durch `free()`.',
            'Er löst Hardware-Timer-Interrupts für den Scheduler aus.',
          ],
          correctIndex: 1,
          explanation:
            'Der Lader bringt das ausführbare Programm in den Arbeitsspeicher und sorgt dafür, dass die logischen Adressen auf den tatsächlichen physischen Speicherort abgebildet werden.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch3-speicheraufteilung',
      chapterId: 'ch3-hauptspeicher',
      number: '3.2',
      title: 'Speicheraufteilung von Prozessen',
      subtitle: 'Segmente Text, Data, BSS, Heap, Stack und Kern-Speicher sowie Speicher-Best-Practices',
      readingTimeMin: 6,
      tags: ['Speicheraufbau', 'Text', 'Data', 'BSS', 'Heap', 'Stack', 'malloc'],
      summary:
        'Der logische Adressraum eines Prozesses gliedert sich in statische Segmente fester Größe (Text, Data, BSS), dynamisch wachsende Bereiche (Heap, Stack) und den für Anwendungen gesperrten Kern-Speicher.',
      sections: [
        {
          id: 'ch3-2-segmente',
          heading: '1. Die sechs Speicherbereiche (Segmente) eines Prozesses',
          blocks: [
            {
              type: 'paragraph',
              text: 'Von der kleinsten Adresse `0x00..00` bis zur höchsten Adresse `0xFF..FF` ist der logische Adressraum jedes Prozesses systematisch in feste und dynamische Bereiche unterteilt:',
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-2-segmente',
title: 'Logischer Adressraum eines Prozesses (schematisch)',
              ascii: `0xFF..FF  +---------------------------------------+
          |  Kern-Speicher (OS reserviert)        |  <- Zugriff durch App verboten!
          +---------------------------------------+
          |  Stack (Stapel)                       |  <- wächst nach unten (lokale Var., argv, env)
          |    |                                  |
          |    v                                  |
          |         [ freier Adressraum ]         |
          |    ^                                  |
          |    |                                  |
          |  Heap (Halde)                         |  <- wächst nach oben (malloc / new)
          +---------------------------------------+
          |  BSS  (uninitialisierte globale Daten)|  <- fest, automatisch mit 0 initialisiert
          +---------------------------------------+
          |  Data (initialisierte globale Daten)  |  <- feste Größe
          +---------------------------------------+
0x00..00  |  Text (ausführbarer Programmcode)     |  <- feste Größe nach dem Übersetzen
          +---------------------------------------+`,
            },
            {
              type: 'table',
              title: 'Eigenschaften der sechs Speicherbereiche',
              headers: ['Bereich', 'Inhalt', 'Platzbedarf & Besonderheit'],
              rows: [
                ['**Text („TEXT“)**', 'Auszuführender Maschinencode des Programms', '**Fest** nach dem Übersetzen (typisch schreibgeschützt)'],
                ['**Data („DATA“)**', 'Explizit initialisierte globale und statische Variablen (z. B. `int max = 10;`)', '**Fest**'],
                ['**BSS**', 'Uninitialisierte globale Daten (z. B. `int puffer[1024];`)', '**Fest**; wird beim Start automatisch mit `0` initialisiert'],
                ['**Heap (Halde)**', 'Zur Laufzeit dynamisch angeforderte Daten (`malloc` in C, `new` in C++)', '**Dynamisch** (Größe vorab nicht bekannt)'],
                ['**Stack (Stapel)**', 'Lokale Variablen bei Funktions-/Methodenaufrufen sowie `argv[]` und `env[]`', '**Dynamisch** (Größe vorab nicht bekannt)'],
                ['**Kern-Speicher**', 'Oberster Adressbereich für das Betriebssystem', 'Zugriff durch Anwendungscode streng **verboten**'],
              ],
            },
          ],
        },
        {
          id: 'ch3-2-best-practices',
          heading: '2. Abstraktion & Best Practices für Programmierer',
          blocks: [
            {
              type: 'paragraph',
              text: 'Für Anwendungsprogrammierer ist die konkrete physische RAM-Ausstattung vollständig abstrahiert. Dennoch entscheidet sauberer Umgang mit Heap, Stack und Speicherlayout über Korrektheit und Geschwindigkeit:',
            },
            {
              type: 'bullets',
              title: 'Wichtige Regeln für die Praxis',
              items: [
                '**Speicher wieder freigeben:** Zu jedem `malloc` (in C) gehört ein `free`, zu jedem `new` (in C++) ein `delete` — sonst entstehen Speicherlecks (Memory Leaks).',
                '**Sparsamkeit & Kopien vermeiden:** Große Datenstrukturen nicht unnötig kopieren (lieber per Referenz/Zeiger übergeben).',
                '**Cache-freundliche Schleifen:** Bei mehrdimensionalen Arrays auf die richtige Schachtelung der Schleifen achten (zeilenweise statt spaltenweise bei Row-Major-Layout), damit Speicherzugriffe sequentiell und effizient bleiben.',
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Zuordnung der Variablen zu den Segmenten in C',
              code: `#include <stdlib.h>

int global_init = 42;      /* -> DATA-Segment (initialisiert, feste Größe) */
int global_uninit[100];    /* -> BSS-Segment (mit 0 initialisiert, feste Größe) */

int main(int argc, char *argv[]) {   /* argv[] liegt auf dem Stack */
    int lokal = 7;                   /* -> Stack */
    int *dyn = malloc(10 * sizeof(int)); /* Zeiger auf Stack, Block auf Heap! */
    /* ... Arbeit mit dyn ... */
    free(dyn);                       /* Pflicht: zu jedem malloc ein free */
    return 0;
}`,
            },
          ],
        },
      ],
      keyTakeaways: [
        'Text, Data und BSS bilden die statischen Bereiche fester Größe; BSS enthält uninitialisierte globale Daten und wird mit 0 belegt.',
        'Heap (`malloc`/`new`) und Stack (lokale Variablen, `argv[]`, `env[]`) wachsen dynamisch zur Laufzeit.',
        'Der Kern-Speicher liegt am obersten Ende des Adressraums und ist für Anwendungscode gesperrt.',
        'Best Practices: `malloc` <-> `free`, `new` <-> `delete`, unnötige Kopien vermeiden und Array-Schleifen passend schachteln.',
      ],
      relatedLessonIds: ['ch1-adressraum', 'ch3-grundlagen-adressumwandlung', 'ch3-segmentierung-hybrid', 'ch3-linux-ram'],
      quiz: [
        {
          id: 'q-ch3-2-1',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-speicheraufteilung',
          type: 'single-choice',
          question: 'Welche drei Speicherbereiche eines Prozesses haben bereits nach dem Übersetzen eine feste Größe?',
          options: [
            'Heap, Stack und Kern-Speicher',
            'Text, Data und BSS',
            'Text, Heap und `argv[]`',
            'Data, Stack und Shared Libraries',
          ],
          correctIndex: 1,
          explanation:
            'Programmcode (Text), initialisierte globale Daten (Data) und uninitialisierte globale Daten (BSS) stehen nach dem Kompilieren/Linken fest. Heap und Stack wachsen dynamisch zur Laufzeit.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-2-2',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-speicheraufteilung',
          type: 'single-choice',
          question: 'Was unterscheidet das BSS-Segment vom Data-Segment?',
          options: [
            'Im BSS liegen nur `malloc()`-Blöcke, im Data-Segment der Stack.',
            'BSS enthält uninitialisierte globale Daten (und wird mit 0 initialisiert), Data enthält initialisierte globale Daten.',
            'Das BSS-Segment darf nur vom Kernel geschrieben werden.',
            'Das Data-Segment hat keine feste Größe.',
          ],
          correctIndex: 1,
          explanation:
            'Initialisierte globale Daten landen im Data-Segment; uninitialisierte globale Variablen liegen im BSS-Segment und werden beim Programmstart mit Nullen vorbelegt.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-2-3',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-speicheraufteilung',
          type: 'single-choice',
          question: 'In welchem Segment liegen lokale Variablen einer Funktion sowie `argv[]` und `env[]`?',
          options: ['Im Text-Segment', 'Im BSS-Segment', 'Auf dem Stack (Stapel)', 'Im Kern-Speicher'],
          correctIndex: 2,
          explanation:
            'Lokale Variablen, Rücksprungadressen sowie die Aufrufargumente `argv[]` und Umgebungsvariablen `env[]` werden auf dem Stack abgelegt.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch3-zusammenhaengend',
      chapterId: 'ch3-hauptspeicher',
      number: '3.3',
      title: 'Zusammenhängende Speicherverwaltung',
      subtitle: 'Statische vs. dynamische Partitionierung, interne/externe Fragmentierung, Kompaktierung & Fit-Strategien',
      readingTimeMin: 7,
      tags: ['Partitionierung', 'Fragmentierung', 'Kompaktierung', 'First-Fit', 'Best-Fit', 'Next-Fit'],
      summary:
        'Bei der zusammenhängenden Speicherverwaltung muss jeder Prozess als ein ungeteilter Block im RAM liegen. Statische Partitionen verursachen interne Fragmentierung, dynamische Partitionen externe Fragmentierung — bekämpft durch Fit-Strategien und teure Speicherkompaktierung.',
      sections: [
        {
          id: 'ch3-3-stufen',
          heading: '1. Einprogrammbetrieb vs. statische & dynamische Partitionierung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Im einfachsten Modell — dem **Einprogrammbetrieb** — bekommt das eine laufende Programm den gesamten freien RAM. Sobald im **Mehrprogrammbetrieb** mehrere Prozesse gleichzeitig im RAM liegen sollen, muss der Speicher in **Partitionen** aufgeteilt werden:',
            },
            {
              type: 'table',
              title: 'Statische vs. dynamische Speicherpartitionierung',
              headers: ['Kriterium', 'Statische Partitionierung', 'Dynamische Partitionierung'],
              rows: [
                ['**Zuweisung**', 'Vorab vor Systemstart durch Admins in **festen Größen** festgelegt.', 'Jeder Prozess bekommt **exakt** so viel Speicher, wie er anfordert.'],
                ['**Fragmentierung**', '**Interne Fragmentierung:** Prozess ist kleiner als seine Partition -> Rest innerhalb der Partition bleibt ungenutzt.', '**Externe Fragmentierung:** Durch Beenden/Auslagern entstehen zwischen Blöcken kleine, unbrauchbare Lücken.'],
                ['**Grenzen & Gegenmittel**', 'Prozess größer als größte Partition -> **nicht ausführbar**!', '**Speicherkompaktierung** schiebt Prozesse zusammen; sehr rechenintensiv und erfordert **Speicherrelokation** zur Laufzeit.'],
              ],
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-3-stufen',
title: 'Interne vs. Externe Fragmentierung',
              ascii: `Statische Partitionen (z.B. 10 MB | 20 MB | 40 MB):
[ P1: 7 MB | 3 MB frei ] [ P2: 12 MB | 8 MB frei ] [ 40 MB frei ]
             ^ interne Fragmentierung (für andere gesperrt!)

Dynamische Partitionierung nach Beenden einzelner Prozesse:
[ P1: 12 MB ] [ 4 MB frei ] [ P3: 18 MB ] [ 6 MB frei ] [ P4: 10 MB ]
                ^                             ^
        Externe Fragmentierung: 10 MB frei gesamt, aber neuer 8-MB-Prozess passt nirgends!`,
            },
          ],
        },
        {
          id: 'ch3-3-fit',
          heading: '2. Scheduling-Strategien für Speicherlücken',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bei dynamischer Partitionierung muss das Betriebssystem beim Laden eines neuen Prozesses entscheiden, welche freie Lücke genutzt wird:',
            },
            {
              type: 'table',
              title: 'Die drei Lücken-Strategien',
              headers: ['Strategie', 'Auswahlregel', 'Typisches Verhalten'],
              rows: [
                ['**Best-Fit**', 'Wählt die **kleinste ausreichende** (am besten passende) Lücke.', 'Spart große Lücken auf, erzeugt aber oft winzige, schwer nutzbare Restsplitter; muss die ganze Liste prüfen.'],
                ['**First-Fit**', 'Wählt vom Speicheranfang aus die **erste Lücke**, die groß genug ist.', 'Sehr schnell bei der Suche, neigt zu vielen kleinen Lücken am Speicheranfang.'],
                ['**Next-Fit**', 'Sucht ab der **zuletzt zugewiesenen Position** zyklisch die nächste ausreichende Lücke.', 'Verteilt Belegungen gleichmäßiger über den gesamten RAM als First-Fit.'],
              ],
            },
            {
              type: 'code',
              language: 'text',
              title: 'Rechenbeispiel: Fit-Strategien im Vergleich',
              code: `Freie Lücken (in Reihenfolge): [L1 = 25 MB], [L2 = 12 MB], [L3 = 40 MB], [L4 = 15 MB]
Zuletzt zugewiesen wurde direkt vor L3.
Neuer Prozess benötigt: 14 MB.

- First-Fit -> wählt L1 (25 MB)  -> Restlücke 11 MB
- Best-Fit  -> wählt L4 (15 MB)  -> Restlücke  1 MB (passt am genauesten, L2=12 MB zu klein!)
- Next-Fit  -> startet ab L3 (40 MB) -> wählt L3 (40 MB) -> Restlücke 26 MB`,
            },
            {
              type: 'lab',
              labId: 'virtual-memory',
              initialTab: 'partitions',
              title: 'Interaktiv testen: RAM-Partitionierung & Kompaktierung',
              intro:
                'Fordere Prozesse unter First-Fit, Best-Fit und Next-Fit an, gib einzelne Blöcke wieder frei, beobachte externe Fragmentierung und löse sie per Knopfdruck mit Speicherkompaktierung.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Bei zusammenhängender Verwaltung muss jeder Prozess komplett in einem zusammenhängenden RAM-Block liegen.',
        'Statische Partitionierung erzeugt interne Fragmentierung (Verschnitt in der Partition) und blockiert zu große Prozesse.',
        'Dynamische Partitionierung erzeugt externe Fragmentierung (Lücken zwischen Blöcken); Speicherkompaktierung kostet viel Rechenzeit und erfordert Laufzeit-Relokation.',
        'Lücken-Strategien: First-Fit (erste passende), Best-Fit (knappste passende), Next-Fit (ab letzter Zuweisungsposition).',
      ],
      relatedLessonIds: ['ch2-historische-entwicklung', 'ch3-grundlagen-adressumwandlung', 'ch3-paging', 'ch3-segmentierung-hybrid'],
      labId: 'virtual-memory',
      quiz: [
        {
          id: 'q-ch3-3-1',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-zusammenhaengend',
          type: 'single-choice',
          question: 'Worin liegt der Unterschied zwischen interner und externer Fragmentierung?',
          options: [
            'Interne Fragmentierung liegt auf der Festplatte, externe im CPU-Cache.',
            'Interne Fragmentierung ist ungenutzter Speicher innerhalb einer zugeteilten Partition; externe Fragmentierung besteht aus freien Lücken zwischen belegten Partitionen.',
            'Interne Fragmentierung tritt nur beim Paging auf, externe nur im Einprogrammbetrieb.',
            'Es gibt keinen Unterschied; beide Begriffe beschreiben volle Seiten.',
          ],
          correctIndex: 1,
          explanation:
            'Bei festen Partitionen verschwendet ein kleiner Prozess Platz innerhalb seiner eigenen Partition (intern). Bei variablen Blöcken entstehen durch Freigaben unzusammenhängende Lücken zwischen den Prozessen (extern).',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-3-2',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-zusammenhaengend',
          type: 'single-choice',
          question: 'Gegeben sind die freien Speicherlücken 30 MB, 12 MB, 18 MB und 50 MB (in dieser Reihenfolge). Welche Lücke wählt **Best-Fit** für einen 16-MB-Prozess?',
          options: ['30 MB', '12 MB', '18 MB', '50 MB'],
          correctIndex: 2,
          explanation:
            'Best-Fit sucht die kleinste Lücke, die mindestens 16 MB groß ist. 12 MB ist zu klein; unter 30 MB, 18 MB und 50 MB passt 18 MB am engsten (Rest: 2 MB).',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-3-3',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-zusammenhaengend',
          type: 'single-choice',
          question: 'Welche Voraussetzung müssen Prozesse erfüllen, damit das Betriebssystem eine Speicherkompaktierung durchführen kann?',
          options: [
            'Sie müssen statische Partitionen verwenden.',
            'Sie müssen Speicherrelokation zur Laufzeit unterstützen.',
            'Sie dürfen keinen Stack verwenden.',
            'Sie müssen alle mit `nice` gestartet sein.',
          ],
          correctIndex: 1,
          explanation:
            'Beim Zusammenschieben von Blöcken im RAM ändern sich deren physische Basisadressen — die Prozesse müssen daher zur Laufzeit relozierbar sein.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch3-paging',
      chapterId: 'ch3-hauptspeicher',
      number: '3.4',
      title: 'Paging (Seitenbasierte Adressierung)',
      subtitle: 'Pages & Frames, Seitentabelle, MMU-Berechnung mit Div/Mod, TLB und vierstufiges Linux-Paging',
      readingTimeMin: 10,
      tags: ['Paging', 'Pages', 'Frames', 'Seitentabelle', 'TLB', 'MMU', 'Div/Mod'],
      summary:
        'Paging teilt den virtuellen Adressraum in Pages und den physischen RAM in gleich große Frames der Größe G. Die MMU zerlegt jede Adresse blitzschnell per Bit-Trennung (Div/Mod) in Seitennummer und Offset, nutzt den TLB als Cache und vermeidet jede externe Fragmentierung.',
      sections: [
        {
          id: 'ch3-4-grundkonzept',
          heading: '1. Grundkonzept: Pages, Frames & Seitentabelle',
          blocks: [
            {
              type: 'paragraph',
              text: 'Paging ist das dominierende Verfahren der **nicht zusammenhängenden Speicherverwaltung**: Ein Programm muss nicht mehr am Stück im RAM liegen — es genügt, wenn die aktuell benötigten Teile irgendwo im Speicher verteilt liegen.',
            },
            {
              type: 'table',
              title: 'Bausteine des Paging',
              headers: ['Begriff', 'Raum', 'Eigenschaft'],
              rows: [
                ['**Page (Seite)**', 'Logischer (virtueller) Adressraum des Prozesses', 'Feste Größe `G` (immer eine Zweierpotenz, z. B. 4 KB oder 8 KB)'],
                ['**Frame (Kachel / Seitenrahmen)**', 'Physischer Hauptspeicher (RAM)', 'Exakt dieselbe feste Größe `G`'],
                ['**Seitentabelle (Page Table)**', 'Vom OS pro Prozess verwaltet', 'Ordnet jeder virtuellen Seitennummer `p` den zugehörigen physischen Frame `f` (plus Präsenz-/Schutzbits) zu'],
              ],
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Fragmentierung beim Paging',
              body: '**Externe Fragmentierung gibt es nicht mehr!** Jeder freie Frame passt für jede beliebige Page. **Interne Fragmentierung** entsteht höchstens noch auf der allerletzten Seite eines Prozesses, falls dessen Größe kein exaktes Vielfaches von `G` ist (im Schnitt eine halbe Seite).',
            },
          ],
        },
        {
          id: 'ch3-4-umsetzung-tlb',
          heading: '2. Adressumsetzung durch die MMU (div / mod) & TLB',
          blocks: [
            {
              type: 'paragraph',
              text: 'Jede logische Adresse `a` lässt sich bei einer Seitengröße `G` eindeutig durch ganzzahlige Division mit Rest zerlegen:',
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-4-umsetzung-tlb',
title: 'MMU-Übersetzungsweg beim Paging',
              ascii: `Logische Adresse a
  |-> Seitennummer p = a div G -> [ TLB? ] --Hit--> Frame f
  |                                  |
  |                                Miss --> [ Seitentabelle ] -> Frame f
  |                                                                |
  +-> Offset d       = a mod G --------------------> Physisch = f * G + d`,
              caption: 'Ist p im TLB gecacht, entfällt der teure Zugriff auf die Seitentabelle im RAM.',
            },
            {
              type: 'bullets',
              title: 'Warum Zweierpotenzen & wozu der TLB?',
              items: [
                '**Warum `G = 2^k` (Zweierpotenz)?** Im Binärsystem entspricht eine Division/Modulo durch `2^k` keiner echten Rechenoperation, sondern einfach einer **Bit-Trennung**: Die unteren `k` Bits bilden direkt den **Offset `d`**, die oberen Bits die **Seitennummer `p`**! So arbeitet die MMU ohne Divisionsschaltwerk extrem schnell.',
                '**Translation Lookaside Buffer (TLB):** Da die Seitentabelle im langsameren RAM liegt und sehr groß werden kann, enthält die MMU einen schnellen Assoziativ-Cache — den **TLB**. Er merkt sich die zuletzt genutzten Übersetzungen `(p -> f)` und beschleunigt Speicherzugriffe enorm.',
              ],
            },
            {
              type: 'code',
              language: 'text',
              title: 'Klausur-Rechenbeispiele (Übung 3, Aufg. 4 & Aufg. 6)',
              code: `Beispiel A (32-Bit-System, Seitengröße G = 8 KB = 8192 B = 2^13 B):
- Offset-Bits:        13 Bits (da 2^13 = 8192)
- Seitennummer-Bits:  32 - 13 = 19 Bits
-> Ablauf MMU:
   19-Bit-Seitennummer trennen -> in Seitentabelle Frame nachschlagen
   -> mit 13-Bit-Offset zusammensetzen.

Beispiel B (Seitengröße G = 1024 B = 2^10 -> 10 Bit Offset, 13-Bit-Adr.):
1) Logische Adresse 011 0001101001:
   Seitennummer = 011 -> Rahmen 00 -> Physische Adresse = 00 0001101001
2) Logische Adresse 100 1001111000:
   Seitennummer = 100 -> Rahmen 10 -> Physische Adresse = 10 1001111000
3) Logische Adresse 101 0111001111:
   Seitennummer = 101 -> laut Seitentabelle ausgelagert
   -> Keine physische Adresse (Seitenfehler / Page Fault)!`,
            },
            {
              type: 'lab',
              labId: 'virtual-memory',
              initialTab: 'paging',
              title: 'Interaktiv testen: MMU- & Paging-Adressübersetzer',
              intro:
                'Lade direkt die Presets aus Übung 3 (Aufgabe 4 & 6) oder gib eigene logische Adressen ein, um die Bit-Zerlegung `p | d`, den Seitentabellen-Lookup und Page Faults live zu verfolgen.',
            },
          ],
        },
        {
          id: 'ch3-4-mehrstufig',
          heading: '3. Paging in der Praxis: Vierstufiges Paging unter Linux',
          blocks: [
            {
              type: 'paragraph',
              text: 'Auf einem 64-Bit-System mit **4-KB-Seiten** (`2^12` Bytes) wäre eine flache, einstufige Seitentabelle gigantisch groß und würde pro Prozess **mehrere Gigabyte RAM** verschlingen — obwohl ein typisches Programm nur winzige Teile des Adressraums tatsächlich nutzt.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-4-mehrstufig',
title: 'Vierstufige Seitentabelle unter Linux (4-KB-Seiten)',
              ascii: `[ PML4 Table ] ---> [ PDPT (Page-Dir.-Pointer) ]
                          |
                          v
                 [ Page Directory ] ---> [ Page Table ] ---> Frame (4 KB)`,
              caption: 'Tabellen der unteren Ebenen werden nur für tatsächlich genutzte Adressbereiche angelegt — das spart enorm RAM.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Paging zerlegt den virtuellen Raum in Pages und den RAM in gleich große Frames `G`: keine externe Fragmentierung, intern höchstens auf der letzten Seite.',
        'Adresszerlegung: `p = a div G` (Seitennummer) und `d = a mod G` (Offset); physische Adresse = `f · G + d`.',
        'Da `G = 2^k` immer eine Zweierpotenz ist, trennt die MMU einfach die unteren `k` Bits (Offset) von den oberen Bits (Seitennummer).',
        'Der TLB ist ein schneller Cache in der MMU für häufig genutzte Seiten-Frame-Zuordnungen.',
        'Linux nutzt mit 4-KB-Seiten ein vierstufiges Paging (PML4 -> PDPT -> Page Directory -> Page Table), damit Seitentabellen keine Gigabytes belegen.',
      ],
      relatedLessonIds: ['ch1-adressraum', 'ch3-grundlagen-adressumwandlung', 'ch3-segmentierung-hybrid', 'ch3-auslagerung', 'ch3-linux-ram'],
      labId: 'virtual-memory',
      quiz: [
        {
          id: 'q-ch3-4-1',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-paging',
          type: 'single-choice',
          question: 'Ein 32-Bit-System arbeitet mit einer Seitengröße von `8 KB` (`8192 Bytes`). Wie viele Bits entfallen auf den Offset und wie viele auf die Seitennummer?',
          options: [
            '12 Bit Offset, 20 Bit Seitennummer',
            '13 Bit Offset, 19 Bit Seitennummer',
            '10 Bit Offset, 22 Bit Seitennummer',
            '16 Bit Offset, 16 Bit Seitennummer',
          ],
          correctIndex: 1,
          explanation:
            '`8 KB = 8192 Bytes = 2^13 Bytes`. Daher benötigt der Offset genau `13 Bits`. Die verbleibenden `32 - 13 = 19 Bits` bilden die Seitennummer.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-4-2',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-paging',
          type: 'single-choice',
          question: 'Warum wählt man die Seitengröße `G` beim Paging stets als Zweierpotenz?',
          options: [
            'Damit jede Seite exakt in den Stack passt.',
            'Weil sich `div` und `mod` dann ohne Rechenwerk auf reine Bit-Trennung (untere `k` Bits = Offset, obere Bits = Seitennummer) reduzieren.',
            'Weil sonst der TLB keine Frames speichern kann.',
            'Damit externe Fragmentierung wieder möglich wird.',
          ],
          correctIndex: 1,
          explanation:
            'Bei `G = 2^k` sind die unteren `k` Bits automatisch der Offset `d` und die oberen Bits direkt die Seitennummer `p` — extrem schnell in Hardware.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-4-3',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-paging',
          type: 'single-choice',
          question: 'Welche Aufgabe hat der Translation Lookaside Buffer (TLB) in der MMU?',
          options: [
            'Er lagert inaktive Seiten auf die Festplatte aus.',
            'Er cacht die zuletzt genutzten Adressübersetzungen (Page -> Frame), um den langsameren RAM-Zugriff auf die Seitentabelle zu sparen.',
            'Er erzeugt neue Prozesse per `fork()`.',
            'Er kompaktifiziert externe Speicherlücken.',
          ],
          correctIndex: 1,
          explanation:
            'Die Seitentabelle selbst liegt im RAM. Der TLB speichert die jüngsten Übersetzungen direkt als schneller Hardware-Cache in der MMU.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-4-4',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-paging',
          type: 'single-choice',
          question: 'In einem System mit 1024-Byte-Seiten liegt Seite `100` in Rahmen `10`. Welche physische Adresse gehört zur logischen Adresse `1001001111000`?',
          options: ['`001001111000`', '`101001111000`', '`1001001111000`', 'Seitenfehler (Page Fault)'],
          correctIndex: 1,
          explanation:
            '`1024 = 2^10` -> die hinteren 10 Bits (`1001111000`) bilden den Offset, die vorderen 3 Bits (`100`) die Seitennummer. Seite `100` wird durch Rahmen `10` ersetzt -> `101001111000`.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch3-segmentierung-hybrid',
      chapterId: 'ch3-hauptspeicher',
      number: '3.5',
      title: 'Segmentierung und hybride Ansätze (Intel)',
      subtitle: 'Logische Blöcke variabler Größe, Segmenttabelle, Basis + Offset und Intels Kombination mit Paging',
      readingTimeMin: 6,
      tags: ['Segmentierung', 'Segmenttabelle', 'Segmentdeskriptor', 'Intel', 'Hybrid'],
      summary:
        'Während Paging Speicher stur in gleich große Stücke schneidet, teilt Segmentierung den Prozessspeicher nach logischer Bedeutung (Code, Stack, Heap) in variable Segmente. Intel-Prozessoren kombinieren beide Welten: erst Segmentierung, dann Paging.',
      sections: [
        {
          id: 'ch3-5-funktionsweise',
          heading: '1. Funktionsweise der Segmentierung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bei der **Segmentierung** wird der Adressraum eines Prozesses nicht in starre gleich große Kacheln, sondern nach seiner **logischen Bedeutung** — etwa Programmcode, Stack, Heap oder gemeinsame Daten — in einzelne **Segmente variabler Größe** unterteilt (begrenzt durch eine maximale Segmentgröße `2^m`).',
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-5-funktionsweise',
title: 'Adressumrechnung bei der Segmentierung',
              ascii: `Logische Adresse: [ Segmentnummer (n Bits) | Offset (m Bits) ]
                         |                        |
                         v                        |
                 [ Segmenttabelle ]               |
                   -> Segmentdeskriptor:          |
                      - Basisadresse              |
                      - Segmentgröße (Limit-Check)|
                      - Status-Bits (z.B. R/W/X)  |
                         |                        |
                         +-------> ( + ) <--------+
                                     |
                                     v
                     Physische Adresse = Basisadresse + Offset`,
            },
            {
              type: 'bullets',
              title: 'Schritte der Hardware-Prüfung',
              items: [
                'Die logische Adresse besteht aus einer **Segmentnummer (`n` Bits)** und einem **Offset (`m` Bits)**.',
                'In der **Segmenttabelle** der MMU liefert der **Segmentdeskriptor** die physische **Basisadresse**, die **Segmentgröße** (zur Bereichsprüfung `Offset < Größe`) und **Status-Bits** (z. B. Zugriffsrechte).',
                'Anders als beim Paging reicht kein einfaches Zusammensetzen von Bits — die physische Adresse entsteht durch echte **Addition**: `physische Adresse = Basisadresse + Offset`.',
              ],
            },
          ],
        },
        {
          id: 'ch3-5-vor-nachteile',
          heading: '2. Vor- und Nachteile im Vergleich zum Paging',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'Vorteile der Segmentierung',
              leftPoints: [
                'Keine manuellen Segmentregister im Programmcode mehr nötig.',
                '**Schutz nach logischer Bedeutung:** Rechte lassen sich genau pro logischer Einheit setzen.',
                'Einfaches **Teilen (Sharing)** von Bereichen — z. B. gemeinsames Nutzen von „Read Only“-Programmcode durch mehrere Prozesse.',
              ],
              rightTitle: 'Nachteile der Segmentierung',
              rightPoints: [
                'Da Segmente unterschiedlich groß sind, entsteht im RAM wieder **externe Fragmentierung**!',
                'Die nötige **Addition** (`Basisadresse + Offset`) bei jedem Speicherzugriff erfordert einen höheren Hardwareaufwand als reine Bit-Verkettung beim Paging.',
              ],
            },
          ],
        },
        {
          id: 'ch3-5-intel',
          heading: '3. Mischform: Intel Memory Management (Segmentation + Paging)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Um die logische Struktur und den Schutz von Segmenten mit der fragmentierungsfreien Speicherbelegung des Paging zu verbinden, nutzen **Intel-Prozessoren** eine **zweistufige Mischform**:',
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-5-intel',
title: 'Zweistufige Übersetzung bei Intel-Prozessoren',
              ascii: `Logische Adresse
   |
   +--(1. Segmentierung)--> Lineare Adresse
                                  |
                                  +--(2. Paging: Page Dir. & Table)--> Physischer RAM`,
              caption: 'Segmentierung liefert die logische Struktur und lineare Adresse; Paging erledigt die feingranulare Abbildung in den physischen RAM.',
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Merke zur Arbeitsteilung im Hybrid-Ansatz',
              body: 'Erst **Segmentierung** (logische Adresse -> lineare Adresse), danach **Paging** über Page Directory & Page Table (lineare Adresse -> physische Adresse). So werden logische Rechte und externe Fragmentierungsfreiheit vereint.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Segmentierung teilt den Adressraum nach logischer Bedeutung (Code, Stack, Heap) in variabel große Segmente (max. `2^m`).',
        'Logische Adresse = Segmentnummer (`n` Bits) + Offset (`m` Bits); physische Adresse = `Basisadresse + Offset`.',
        'Vorteile: logischer Zugriffsschutz und gemeinsames Nutzen (z. B. Read-Only-Code). Nachteile: externe Fragmentierung und teurere Hardware-Addition.',
        'Intels Hybrid-Ansatz schaltet Segmentierung (logisch -> linear) und Paging (linear -> physisch) hintereinander.',
      ],
      relatedLessonIds: ['ch3-speicheraufteilung', 'ch3-zusammenhaengend', 'ch3-paging'],
      quiz: [
        {
          id: 'q-ch3-5-1',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-segmentierung-hybrid',
          type: 'single-choice',
          question: 'Wie berechnet die MMU bei reiner Segmentierung die physische Adresse aus Basisadresse und Offset?',
          options: [
            'Durch Aneinanderhängen (Bit-Verkettung) ohne Addition',
            'Durch Addition: `physische Adresse = Basisadresse + Offset`',
            'Durch Ganzzahldivision `Basisadresse div Offset`',
            'Durch Nachschlagen im TLB ohne Basisadresse',
          ],
          correctIndex: 1,
          explanation:
            'Da Segmente an beliebigen Byte-Grenzen beginnen und variable Größen haben, muss der Offset zur Start-Basisadresse aus dem Segmentdeskriptor addiert werden.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-5-2',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-segmentierung-hybrid',
          type: 'single-choice',
          question: 'Welcher bekannte Nachteil der dynamischen Partitionierung kehrt bei reiner Segmentierung zurück?',
          options: [
            'Externe Fragmentierung durch unterschiedlich große Segmente',
            'Verlust des System-Modes bei Interrupts',
            'Prozesse können kein `fork()` mehr ausführen',
            'Speicherzellen werden 8 Bytes statt 1 Byte groß',
          ],
          correctIndex: 0,
          explanation:
            'Weil Segmente variable Größen besitzen, entstehen beim Anlegen und Freigeben wieder Lücken zwischen den Segmenten im RAM (externe Fragmentierung).',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-5-3',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-segmentierung-hybrid',
          type: 'single-choice',
          question: 'In welcher Reihenfolge übersetzt das klassische Intel Memory Management eine logische Adresse?',
          options: [
            'Logische Adresse -> (Paging) -> Lineare Adresse -> (Segmentierung) -> Physische Adresse',
            'Logische Adresse -> (Segmentierung) -> Lineare Adresse -> (Paging) -> Physische Adresse',
            'Logische Adresse -> (Swapping) -> Virtuelle Adresse -> (TLB) -> Festplatte',
            'Ohne Übersetzung direkt in den physischen RAM',
          ],
          correctIndex: 1,
          explanation:
            'Zuerst bildet die Segmentierung die logische Adresse auf eine lineare Adresse ab; anschließend übersetzt das Paging (Page Directory & Page Table) diese lineare Adresse in den physischen RAM.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch3-auslagerung',
      chapterId: 'ch3-hauptspeicher',
      number: '3.6',
      title: 'Auslagerung (Demand Paging, Swapping & Ersetzung)',
      subtitle: 'Swap-Bereich, Paging vs. Swapping, Seitenfehler-Ablauf (Page Fault) und Belady / LRU / FIFO',
      readingTimeMin: 9,
      tags: ['Demand Paging', 'Swapping', 'Seitenfehler', 'Page Fault', 'Belady', 'LRU', 'FIFO'],
      summary:
        'Reicht der physische RAM nicht aus, lagert das OS Speicherbereiche auf die Festplatte aus (Swap-Partition oder `pagefile.sys`). Demand Paging lädt Seiten erst bei Bedarf; ein Seitenfehler blockiert den Prozess für Millisekunden und erfordert bei vollem RAM eine Ersetzungsstrategie.',
      sections: [
        {
          id: 'ch3-6-paging-vs-swapping',
          heading: '1. Auslagerung: Paging vs. Swapping',
          blocks: [
            {
              type: 'paragraph',
              text: 'Wenn die Summe aller Prozess-Adressräume den physisch verbauten RAM übersteigt, reserviert das Betriebssystem Auslagerungsplatz auf dem Hintergrundspeicher — unter UNIX/Linux meist als **Swap-Partition** (oder Swapfile), unter MS-Windows in der Datei **`pagefile.sys`**.',
            },
            {
              type: 'comparison',
              leftTitle: 'Paging (Auslagerung einzelner Seiten)',
              leftPoints: [
                'Es werden **feingranular nur einzelne Seiten (Pages)** fester Größe zwischen RAM und Hintergrundspeicher ein- und ausgelagert.',
                'Aktive Code-/Datenteile bleiben im RAM, ungenutzte Seiten wandern auf die Platte.',
                'Standardverfahren moderner Betriebssysteme.',
              ],
              rightTitle: 'Swapping (historisches Verfahren)',
              rightPoints: [
                'Es werden **alle Seiten eines Prozesses** (der ganze Prozess vollständig) ein- und ausgelagert.',
                'Historischer Begriff aus Systemen mit zusammenhängender Speicherverwaltung.',
                'Deutlich gröber und langsamer als gezieltes Paging.',
              ],
            },
          ],
        },
        {
          id: 'ch3-6-demand-paging',
          heading: '2. Demand Paging & der Ablauf eines Seitenfehlers (Page Fault)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Beim **Demand Paging** lädt das Betriebssystem Seiten eines Programms standardmäßig **erst dann** in den RAM, wenn tatsächlich auf eine Adresse darin zugegriffen wird. Fehlt die Seite im RAM (Präsenz-Bit in der Seitentabelle = 0), entsteht ein **Seitenfehler (Page Fault)**:',
            },
            {
              type: 'ordered',
              title: '4-Schritte-Ablauf und Zeitkosten eines Page Faults',
              items: [
                '**Seitenfehler-Interrupt (`t_1`):** Die MMU erkennt, dass die Seite nicht im RAM liegt, und die CPU löst einen Seitenfehler-Interrupt aus.',
                '**Prozess blockiert & ggf. Auslagern (`t_AUS`):** Das laufende Programm wechselt in den Zustand **blockiert**. Ist kein freier Frame vorhanden, muss das OS zuerst eine Opfer-Seite auf die Platte auslagern.',
                '**Einlagern (`t_EIN`):** Das OS lädt die angeforderte Seite von der Festplatte/SSD in den freien Frame im RAM.',
                '**Seitentabelle aktualisieren (`t_AKT`):** Der Frame-Eintrag wird in der Seitentabelle eingetragen, das Präsenz-Bit gesetzt und der Prozess wieder auf **bereit** (bzw. **rechnend**) geschaltet.',
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Performance-Auswirkung von Page Faults',
              body: 'Während ein normaler RAM-Zugriff im Nanosekundenbereich liegt, dauert die Gesamtverzögerung eines Seitenfehlers (`t_1 + t_AUS + t_EIN + t_AKT`) **einige Millisekunden** — um Größenordnungen langsamer! Häufiges Ein- und Auslagern (Thrashing) bremst ein System drastisch aus.',
            },
          ],
        },
        {
          id: 'ch3-6-ersetzung',
          heading: '3. Seitenersetzungsstrategien: Belady, LRU & FIFO',
          blocks: [
            {
              type: 'paragraph',
              text: 'Wenn alle Frames im RAM belegt sind und eine neue Seite eingelagert werden muss, entscheidet die **Seitenersetzungsstrategie**, welche eingelagerte Seite weichen muss:',
            },
            {
              type: 'table',
              title: 'Die drei klassischen Seitenersetzungsstrategien',
              headers: ['Strategie', 'Auswahlregel', 'Bewertung'],
              rows: [
                [
                  '**Optimal (Belady)**',
                  'Lagere die Seite aus, die **in Zukunft** am längsten nicht benötigt wird.',
                  'Theoretisches Optimum (minimale Seitenfehler), in der Praxis **unmöglich**, da das OS nicht hellsehen kann.',
                ],
                [
                  '**LRU (Least Recently Used)**',
                  'Lagere die Seite aus, die **in der Vergangenheit** am längsten nicht benutzt wurde.',
                  'Gute Annäherung an Belady (Lokalitätsprinzip), aber höherer Verwaltungsaufwand zur Laufzeit.',
                ],
                [
                  '**FIFO (First In First Out)**',
                  'Lagere schlicht die Seite aus, die **am längsten im RAM eingelagert** ist (unabhängig von Nutzungen).',
                  'Sehr einfach (Warteschlange), kann aber häufig genutzte Seiten verdrängen und leidet unter der **Belady-Anomalie** (mehr Frames können paradoxerweise zu **mehr** Seitenfehlern führen!).',
                ],
              ],
            },
            {
              type: 'lab',
              labId: 'virtual-memory',
              initialTab: 'replacement',
              title: 'Interaktiv testen: Seitenersetzungs-Stepper (FIFO, LRU, Optimal)',
              intro:
                'Führe Referenzfolgen — inklusive dem klassischen Belady-Anomalie-Preset `1,2,3,4,1,2,5,1,2,3,4,5` bei 3 vs. 4 Frames — Schritt für Schritt durch und vergleiche die Seitenfehler!',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Auslagerung nutzt die Swap-Partition (UNIX/Linux) bzw. `pagefile.sys` (Windows), wenn der RAM nicht reicht.',
        'Paging lagert einzelne Seiten aus; Swapping bezeichnet historisch das Auslagern aller Seiten eines ganzen Prozesses.',
        'Demand Paging lädt Seiten erst bei Bedarf; ein Page Fault durchläuft `t_1` (Interrupt) -> `t_AUS` (Opfer auslagern) -> `t_EIN` (Seite laden) -> `t_AKT` (Seitentabelle aktualisieren) und dauert Millisekunden.',
        'Ersetzungsstrategien: Belady (Optimum, unmöglich), LRU (längste Nicht-Nutzung in der Vergangenheit), FIFO (älteste Einlagerung, anfällig für Belady-Anomalie).',
      ],
      relatedLessonIds: ['ch2-konzept-prozesse', 'ch3-paging', 'ch3-linux-ram'],
      labId: 'virtual-memory',
      quiz: [
        {
          id: 'q-ch3-6-1',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-auslagerung',
          type: 'single-choice',
          question: 'Was unterscheidet Paging von Swapping bei der Speicherauslagerung?',
          options: [
            'Beim Swapping werden einzelne 4-KB-Seiten ausgelagert, beim Paging ganze Festplatten.',
            'Beim Paging werden einzelne Seiten ausgelagert; beim Swapping werden alle Seiten eines Prozesses vollständig aus- bzw. eingelagert.',
            'Swapping funktioniert nur unter Windows, Paging nur unter Linux.',
            'Beim Paging entstehen niemals Seitenfehler.',
          ],
          correctIndex: 1,
          explanation:
            'Paging arbeitet feingranular auf Ebene einzelner Seiten fester Größe. Swapping bezeichnet das (historische) vollständige Auslagern ganzer Prozesse.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-6-2',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-auslagerung',
          type: 'single-choice',
          question: 'In welchen Prozesszustand wechselt ein laufender Prozess unmittelbar nach dem Auslösen eines Seitenfehler-Interrupts (Page Fault), bis die Seite von der Platte geladen ist?',
          options: ['Beendet', 'Bereit', 'Blockiert', 'Neu'],
          correctIndex: 2,
          explanation:
            'Da das Nachladen von der Platte Millisekunden dauert, kann der Prozess nicht weiterrechnen und wird in den Zustand „Blockiert“ versetzt; ein anderer bereiter Prozess erhält solange die CPU.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-6-3',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-auslagerung',
          type: 'single-choice',
          question: 'Warum lässt sich die optimale Seitenersetzungsstrategie nach Belady in realen Betriebssystemen nicht direkt implementieren?',
          options: [
            'Weil sie immer zu mehr Seitenfehlern führt als FIFO.',
            'Weil das OS dafür zukünftige Speicherzugriffe kennen müsste, aber nicht in die Zukunft sehen kann.',
            'Weil sie nur mit statischen Partitionen funktioniert.',
            'Weil die MMU keine Seitentabellen lesen darf.',
          ],
          correctIndex: 1,
          explanation:
            'Belady wählt die Seite, die in Zukunft am längsten nicht mehr gebraucht wird. Da zukünftige Programmpfade und Eingaben unbekannt sind, dient Belady nur als theoretischer Vergleichsmaßstab (z. B. gegen LRU).',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch3-linux-ram',
      chapterId: 'ch3-hauptspeicher',
      number: '3.7',
      title: 'Linux Hauptspeicherverwaltung (64-Bit & Analyse-Tools)',
      subtitle: 'Aufbau des 16-Exabyte-Adressraums (Zero Page, DSO, Zufallslücken, Stack, Kernel/VDSO) und `free` / `/proc/meminfo`',
      readingTimeMin: 6,
      tags: ['Linux', '64-Bit', 'Adressraum', 'VDSO', 'DSO', 'free', 'meminfo'],
      summary:
        'Auf 64-Bit-Linux-Systemen reicht der virtuelle Adressraum von `0x0000...` bis `0xffff...` (16 Exabyte). Er ordnet Zero Page, Code/Daten, Heap, Zufallslücken, Shared Libraries, Stack und Kernel-VDSO klar an und lässt sich mit `free` sowie `/proc/meminfo` inspizieren.',
      sections: [
        {
          id: 'ch3-7-64bit-layout',
          heading: '1. Aufbau des virtuellen 64-Bit-Adressraums unter Linux',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein 64-Bit-Linux-Prozess sieht einen virtuellen Adressraum von `0x0000 0000 0000 0000` bis `0xffff ffff ffff ffff` — insgesamt **2^64 Bytes = 16 Exabyte**. Von unten (Adresse `0`) nach oben gliedert er sich in sieben charakteristische Zonen:',
            },
            {
              type: 'diagram',
                            diagramId: 'ch3-7-64bit-layout',
title: '64-Bit-Adressraum eines Linux-Prozesses (16 Exabyte)',
              ascii: `0xffff ffff ffff ffff  +---------------------------------------------+
                       |  Kernel-Bereich, VDSO & vsyscall            |  ab 16 EB minus 128 TB
16 EB - 128 TB         +---------------------------------------------+
                       |  [ nicht-kanonische Lücke / Kernel-Grenze ] |
128 TB                 +---------------------------------------------+
                       |  Stack (wächst nach unten)                  |  startet bei 128 TB
                       |    |                                        |
                       |    v                                        |
                       |  [ Zufallslücken (ASLR) ]                   |
                       |  Shared Libraries (DSO, dynamisch gebunden) |  in der Mitte
                       |  [ Zufallslücken (ASLR) ]                   |
                       |    ^                                        |
                       |    |                                        |
                       |  Heap (wächst nach oben)                    |
                       +---------------------------------------------+
                       |  DATA & BSS (Programm-Daten)                |
                       |  Code (TEXT)                                |
4 MB                   +---------------------------------------------+
0x0000 0000 0000 0000  |  4 MB Zero Page (voller Nullen / Schutz)    |
                       +---------------------------------------------+`,
              caption: 'Heap wächst nach oben, Stack startet bei 128 TB und wächst nach unten; DSOs liegen dazwischen, der Kernel ganz oben.',
            },
            {
              type: 'ordered',
              title: 'Die 7 Bereiche von unten nach oben',
              items: [
                '**4 MB Zero Page:** Der Adressraum startet mit einer 4 MB großen geschützten Null-Seite (fängt u. a. Null-Pointer-Dereferenzierungen sofort ab).',
                '**Programm & Daten:** Direkt darüber liegen der ausführbare **Code** sowie **BSS** und **DATA**.',
                '**Heap:** Startet oberhalb der statischen Daten und wächst dynamisch **nach oben**.',
                '**Zufallslücken:** Zwischen den großen Speicherbereichen liegen bewusst zufällige Abstände (erschweren u. a. Speicherangriffe wie Buffer Overflows).',
                '**Shared Libraries (DSO):** Dynamisch gebundene Bibliotheken (Dynamic Shared Objects, z. B. `libc.so`) werden in der Mitte zwischen Heap und Stack eingeblendet.',
                '**Stack:** Startet bei der Grenze von **128 TB** und wächst **nach unten** in Richtung der Lücken.',
                '**Kernel-Bereich:** Das oberste Ende (ab `16 EB minus 128 TB`) enthält den **Kernel**, **VDSO** (Virtual Dynamic Shared Object für extrem schnelle Aufrufe bestimmter Systemfunktionen wie Zeitabfragen) und **vsyscall**.',
              ],
            },
          ],
        },
        {
          id: 'ch3-7-tools',
          heading: '2. Kommandozeilen-Tools zur Speicheranalyse',
          blocks: [
            {
              type: 'table',
              title: 'Speicherdiagnose unter Linux',
              headers: ['Befehl', 'Wirkung & typische Kennzahlen'],
              rows: [
                [
                  '`free` (oft `free -h`)',
                  'Zeigt die aktuelle Speicherauslastung kompakt an: **Total**, **Used**, **Free**, **Buffers**, **Cached** sowie den genutzten **Swap**.',
                ],
                [
                  '`cat /proc/meminfo`',
                  'Liest direkt die Kernel-Schnittstelle `/proc/meminfo` aus und liefert detaillierte Kennzahlen zu allen RAM-, Page-Cache- und Swap-Strukturen.',
                ],
              ],
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Beispielausgabe von `free -h` und `cat /proc/meminfo`',
              code: `$ free -h
               total        used        free      shared  buff/cache   available
Mem:            15Gi       4.2Gi       6.8Gi       312Mi       4.5Gi        10Gi
Swap:          2.0Gi          0B       2.0Gi

$ head -n 6 /proc/meminfo
MemTotal:       16284120 kB
MemFree:         7130240 kB
MemAvailable:   11042800 kB
Buffers:          412900 kB
Cached:          4312000 kB
SwapCached:            0 kB`,
              caption: 'Linux nutzt freien RAM aggressiv als Cache (`buff/cache`) und gibt ihn bei Prozessbedarf sofort wieder frei (`available`).',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Der virtuelle 64-Bit-Adressraum unter Linux reicht von `0x0000...` bis `0xffff...` (16 Exabyte).',
        'Aufbau von unten nach oben: 4 MB Zero Page -> Code/BSS/DATA -> Heap (nach oben) -> Zufallslücken -> Shared Libraries (DSO) -> Stack (ab 128 TB nach unten) -> Kernel/VDSO/vsyscall (ab 16 EB - 128 TB).',
        'Bewusst eingestreute Zufallslücken trennen die großen Speicherbereiche voneinander.',
        'Mit `free` (Überblick inkl. Buffers, Cached, Swap) und `cat /proc/meminfo` (Detailansicht aus dem Kernel) prüfst du die RAM-Auslastung unter Linux.',
      ],
      relatedLessonIds: ['ch1-adressraum', 'ch3-speicheraufteilung', 'ch3-paging', 'ch4-datei-verzeichnis'],
      quiz: [
        {
          id: 'q-ch3-7-1',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-linux-ram',
          type: 'single-choice',
          question: 'In welcher Reihenfolge (von unten `0x0000...` nach oben `0xffff...`) liegen die Bereiche im 64-Bit-Linux-Adressraum?',
          options: [
            'Stack -> Heap -> Zero Page -> Kernel -> DSO',
            '4 MB Zero Page -> Code/BSS/DATA -> Heap -> DSO -> Stack (ab 128 TB) -> Kernel/VDSO',
            'Kernel/VDSO -> Zero Page -> Heap -> Code -> Stack',
            'DSO -> Zero Page -> BSS -> Stack -> Heap',
          ],
          correctIndex: 1,
          explanation:
            'Unten liegt die 4 MB Zero Page, gefolgt von Code/BSS/DATA und dem nach oben wachsenden Heap; dazwischen liegen Zufallslücken und DSOs, ab 128 TB wächst der Stack nach unten, ganz oben liegt der Kernel mit VDSO und vsyscall.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-7-2',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-linux-ram',
          type: 'single-choice',
          question: 'Welchem Zweck dient VDSO im obersten Kernel-Bereich des Linux-Adressraums?',
          options: [
            'Es speichert die uninitialisierten globalen C-Variablen (BSS).',
            'Es beschleunigt bestimmte Systemaufrufe durch schnellen Zugriff im Prozessadressraum.',
            'Es ersetzt die Swap-Partition auf der Festplatte.',
            'Es dient ausschließlich zum Debuggen von Shell-Skripten.',
          ],
          correctIndex: 1,
          explanation:
            'Das VDSO (Virtual Dynamic Shared Object) wird vom Kernel eingeblendet, um ausgewählte Systemcalls besonders schnell ohne vollen Moduswechsel-Overhead bereitzustellen.',
          difficulty: 'vertiefung',
        },
        {
          id: 'q-ch3-7-3',
          chapterId: 'ch3-hauptspeicher',
          lessonId: 'ch3-linux-ram',
          type: 'single-choice',
          question: 'Mit welchem Kommando liest du unter Linux die detailliertesten Kernel-Angaben zu RAM, Buffers, Cached und Swap-Strukturen aus?',
          options: ['`ps -ef`', '`cat /proc/meminfo`', '`which memory`', '`chmod +r /ram`'],
          correctIndex: 1,
          explanation:
            'Während `free` eine kompakte Übersicht (Total, Used, Free, Buffers, Cached, Swap) liefert, enthält `/proc/meminfo` die ausführlichen Detaildaten direkt vom Kernel.',
          difficulty: 'basis',
        },
      ],
    },
  ],
};
