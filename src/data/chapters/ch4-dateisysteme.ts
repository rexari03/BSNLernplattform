import { Chapter } from '../../types/course';

export const ch4Dateisysteme: Chapter = {
  id: 'ch4-dateisysteme',
  number: 4,
  title: 'Dateisysteme & Speicher-Abstraktionen',
  shortTitle: 'Dateisysteme & RAID',
  subtitle:
    'Festplatten & Partitionierung, Dateien & Links, UNIX-Rechte, FAT & Inodes, RAID sowie LVM & Verschlüsselung',
  accentColor: '#b45309',
  iconName: 'HardDrive',
  lectureRef: 'Vorlesung Kapitel 4 · Betriebssysteme und Netzwerke',
  learningGoals: [
    'Den physischen Aufbau von Festplatten verstehen, CHS- und LBA-Adressen ineinander umrechnen sowie MBR und GPT unterscheiden.',
    'Dateien, Verzeichnisse, absolute/relative Pfade, Hard Links, Soft Links, Gerätedateien und Named Pipes (FIFOs) sicher auseinanderhalten.',
    'Das UNIX-Rechtemodell (User, Group, Other; rwx = 4/2/1) sowohl symbolisch als auch oktal mit chmod, chown und chgrp anwenden.',
    'FAT-Clusterverkettung und UNIX-Inodes (inkl. direkter und indirekter Blockzeiger) vergleichen sowie Journaling und das VFS einordnen.',
    'RAID 0, 1 und 5 hinsichtlich Performance, Netto-Kapazität und Ausfalltoleranz bewerten sowie LVM (PV/VG/LV) und Full Disk Encryption erklären.',
  ],
  labId: 'filesystem-raid',
  labTitle: 'Dateisystem-, Rechte- & RAID-Labor',
  labDescription:
    'Berechne UNIX-Oktalrechte interaktiv, inspiziere Inode-Zeigerstrukturen samt Hard- vs. Soft-Link-Verhalten und simuliere Plattenausfälle in RAID 0, 1 und 5.',
  lessons: [
    {
      id: 'ch4-festplatten-partitionierung',
      chapterId: 'ch4-dateisysteme',
      number: '4.1',
      title: 'Festplatten, Mechanik & Partitionierung',
      subtitle: 'Geometrie einer HDD, CHS vs. LBA-Umrechnung, Zugriffszeiten und MBR vs. GPT',
      readingTimeMin: 8,
      tags: ['HDD', 'CHS', 'LBA', 'Zugriffszeit', 'MBR', 'GPT'],
      summary:
        'Bevor ein Dateisystem Daten organisiert, muss ein Datenträger in adressierbare Blöcke und logische Partitionen zerlegt sein. Während klassische Magnetfestplatten mechanische Verzögerungen durch Kopfbewegung und Rotation besitzen und früher über CHS adressiert wurden, arbeiten moderne Systeme durchgängig mit LBA und GPT.',
      sections: [
        {
          id: 'ch4-1-mechanik',
          heading: '1. Physikalische Mechanik einer HDD',
          blocks: [
            {
              type: 'paragraph',
              text: 'Eine rotierende Magnetfestplatte (**HDD**, Hard Disk Drive) besteht aus mehreren übereinanderliegenden Magnetscheiben, auf deren Ober- und Unterseiten bewegliche Schreib-/Leseköpfe schweben. Um Daten gezielt abzulegen, unterteilt man die Plattenoberflächen geometrisch:',
            },
            {
              type: 'bullets',
              items: [
                '**Spur (Track):** Eine kreisförmige Bahn auf einer einzelnen Plattenoberfläche.',
                '**Zylinder (Cylinder):** Alle exakt übereinanderliegenden Spuren sämtlicher Plattenoberflächen — sie sind ohne Kopfbewegung gleichzeitig erreichbar.',
                '**Sektor (Sector):** Ein kreissektorförmiger Ausschnitt einer Spur (klassisch `512 Byte`, bei modernen Platten häufig `4 KiB`).',
                '**Block:** Der eigentliche Nutzinhalt eines Sektors, der als kleinste physikalische Übertragungseinheit dient.',
                '**Cluster:** Eine vom Dateisystem gebildete Gruppe zusammenhängender Blöcke als größere Verwaltungseinheit.',
              ],
            },
            {
              type: 'diagram',
                            diagramId: 'ch4-1-mechanik',
title: 'Aufbau einer Magnetfestplatte: Spur, Zylinder und Sektor',
              ascii: `        Zylinder c (übereinanderliegende Spuren)
                 │
           .─────┴─────.
        .-'   Spur t    '-.
      .'   .───────────.   '.
     /   .'   Sektor s  '.   \\
    │   │   ┌─────────┐   │   │  <-- Plattenoberfläche (Head h = 0)
    │   │   │  Block  │   │   │
     \\   '. └─────────┘ .'   /
      '.   '───────────'   .'
        '-.             .-'
           '───────────'
    ===========================  <-- Darunterliegende Scheibe (Head h = 1)`,
              caption:
                'Ein Zylinder fasst alle Spuren mit demselben Radius über alle Schreib-/Leseköpfe (Heads) zusammen.',
            },
          ],
        },
        {
          id: 'ch4-1-chs-lba',
          heading: '2. Blockadressierung: CHS vs. LBA und Umrechnung',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'CHS (Cylinder, Head, Sector)',
              leftPoints: [
                'Historische Adressierung über drei physische Koordinaten `(c, h, s)`.',
                'Ursprünglich fest im BIOS verankert.',
                'Wichtige Zählkonvention: `c` und `h` starten bei `0`, die Sektornummer `s` startet historisch bei `1`!',
              ],
              rightTitle: 'LBA (Logical Block Address)',
              rightPoints: [
                'Durchgehende lineare Nummerierung aller Blöcke von `0` bis `N - 1`.',
                'Standard bei modernen HDDs; Controller übersetzt intern auf die reale Geometrie.',
                'Bei **SSDs** (Halbleiterspeicher ohne Scheiben) die **einzige** sinnvolle Adressierungsart.',
              ],
            },
            {
              type: 'paragraph',
              text: 'Für die Umrechnung zwischen CHS und LBA seien `C` die Anzahl der Zylinder, `H` die Anzahl der Köpfe pro Zylinder und `S` die Anzahl der Sektoren pro Spur. Weil die Sektorzählung bei `1` beginnt (`s ∈ {1, …, S}`), muss beim Wechsel auf nullbasierte LBAs jeweils um `1` verschoben werden:',
            },
            {
              type: 'code',
              language: 'text',
              title: 'Formeln: CHS <-> LBA (Sektor s beginnt bei 1)',
              code: `CHS nach LBA:
  LBA(c, h, s) = (c · H + h) · S + (s - 1)

LBA nach CHS:
  c = floor( LBA / (H · S) )
  h = floor( LBA / S ) mod H
  s = (LBA mod S) + 1`,
              caption: 'c und h sind 0-basiert, s ist 1-basiert; mod bezeichnet den ganzzahligen Divisionsrest.',
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Rechenbeispiel: CHS (2, 1, 5) bei H = 4, S = 16',
              body: 'Mit `c = 2`, `h = 1`, `s = 5`, `H = 4` und `S = 16` ergibt sich: `LBA = (2 · 4 + 1) · 16 + (5 - 1) = 9 · 16 + 4 = 148`. Umgekehrt: `c = floor(148 / 64) = 2`, `h = floor(148 / 16) mod 4 = 9 mod 4 = 1`, `s = (148 mod 16) + 1 = 4 + 1 = 5`.',
            },
          ],
        },
        {
          id: 'ch4-1-zugriffszeit',
          heading: '3. Zeit- und Leistungsparameter',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bei einer HDD setzt sich die Gesamtwartezeit bis zum Lesen oder Schreiben eines Blocks aus drei Anteilen zusammen: `Zugriffszeit = Positionierzeit (Seek Time) + Latenzzeit (Drehung) + Übertragungszeit`.',
            },
            {
              type: 'bullets',
              items: [
                '**Positionierzeit (Seek Time):** Mechanisches Bewegen des Schreib-/Lesekopfs auf den gewünschten Zylinder (typisch `5–10 ms`).',
                '**Latenzzeit (Rotationslatenz):** Wartezeit, bis der gewünschte Sektor unter dem Kopf durchrotiert (abhängig von der Drehzahl, z. B. `5.600–15.000 UpM`; im Mittel eine halbe Umdrehung).',
                '**Übertragungszeit:** Zeit zum eigentlichen Lesen/Schreiben der Bytes über die Schnittstelle.',
                '**SSDs (Solid State Disks):** Speichern Daten rein elektronisch in Halbleiterspeichern (Flash) und vermeiden mechanische Positionier- und Rotationsdelays komplett.',
              ],
            },
          ],
        },
        {
          id: 'ch4-1-partitionierung',
          heading: '4. Partitionierung: MBR vs. GPT',
          blocks: [
            {
              type: 'paragraph',
              text: 'Durch **Partitionierung** wird ein physischer Datenträger in mehrere logische, voneinander unabhängige Bereiche (Partitionen) aufgeteilt, die jeweils ein eigenes Dateisystem oder Betriebssystem tragen können. Dafür liegen am Anfang der Platte Metadaten in einer Partitionstabelle:',
            },
            {
              type: 'table',
              title: 'MBR vs. GPT im direkten Vergleich',
              headers: ['Eigenschaft', 'MBR (Master Boot Record)', 'GPT (GUID Partition Table)'],
              rows: [
                ['**Position auf Platte**', 'Allererster Sektor (LBA 0)', 'Primärer Header am Anfang + redundanter Backup-Header am Ende'],
                ['**Max. Partitionen**', '**4 primäre Partitionen** (1 davon ggf. als Extended Partition für logische Laufwerke)', '**> 128 Partitionen** direkt möglich'],
                ['**Max. Plattengröße**', '**2 TiB** (wegen 32-Bit-LBA bei 512-Byte-Sektoren)', '**> 2 TiB** (64-Bit-Adressierung, bis in den ZiB-Bereich)'],
                ['**Fehlertoleranz**', 'Keine Redundanz, kein CRC-Schutz der Tabelle', 'Redundante Tabellen-Header + Prüfsummen zur Fehlererkennung'],
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: 4 primäre Partitionen und 2-TiB-Grenze bei MBR',
              body: 'Ein klassischer MBR speichert in seiner Partitionstabelle nur Platz für genau **vier** Einträge (daher maximal 4 primäre Partitionen — für weitere braucht man eine Extended Partition als Container). Zudem reichen 32-Bit-Sektornummern bei 512-Byte-Sektoren genau bis `2^32 · 512 B = 2 TiB`. Platten darüber erfordern zwingend **GPT**.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Geometrie einer HDD: Spur → Zylinder → Sektor; ein Block ist der Nutzinhalt eines Sektors, ein Cluster fasst mehrere Blöcke zusammen.',
        'CHS adressiert physisch über (c, h, s) mit 1-basiertem Sektor s; LBA zählt Blöcke linear von 0 bis N - 1 und ist bei SSDs die einzige Variante.',
        'Umrechnung: LBA = (c · H + h) · S + (s - 1).',
        'Zugriffszeit einer HDD = Positionierzeit (Seek) + Rotationslatenz + Übertragungszeit; SSDs eliminieren die mechanischen Wartezeiten.',
        'MBR erlaubt max. 4 primäre Partitionen und 2 TiB; GPT unterstützt > 2 TiB, > 128 Partitionen und redundante Header.',
      ],
      relatedLessonIds: ['ch4-dateisystem-implementierung', 'ch4-lvm-verschluesselung', 'ch4-raid'],
      quiz: [
        {
          id: 'q-ch4-1-lba',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-festplatten-partitionierung',
          type: 'single-choice',
          question:
            'Eine Festplatte hat `H = 4` Köpfe und `S = 10` Sektoren pro Spur. Welcher LBA entspricht der CHS-Adresse `(c = 1, h = 2, s = 4)`?',
          options: ['63', '64', '43', '73'],
          correctIndex: 0,
          explanation:
            'Es gilt LBA = (c · H + h) · S + (s - 1) = (1 · 4 + 2) · 10 + (4 - 1) = 6 · 10 + 3 = 63.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-1-mbr-gpt',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-festplatten-partitionierung',
          type: 'single-choice',
          question:
            'Warum lässt sich auf einer neuen 4-TiB-Festplatte mit dem klassischen MBR-Schema nicht der volle Speicherplatz partitionieren?',
          options: [
            'MBR unterstützt maximal 2 primäre Partitionen.',
            'MBR begrenzt die Festplattengröße auf 2 TiB und erlaubt nur 4 primäre Partitionen.',
            'MBR funktioniert ausschließlich mit CHS und gar nicht mit LBA.',
            'MBR ist nur für optische Medien und SSDs spezifiziert.',
          ],
          correctIndex: 1,
          explanation:
            'Die 32-Bit-Einträge des MBR reichen bei 512-Byte-Sektoren nur bis 2 TiB, und es gibt nur Platz für 4 primäre Partitionen. Für > 2 TiB wird GPT benötigt.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-1-zugriffszeit',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-festplatten-partitionierung',
          type: 'single-choice',
          question:
            'Welche drei Komponenten bestimmen die gesamte Zugriffszeit beim Lesen eines Blocks auf einer mechanischen HDD?',
          options: [
            'Positionierzeit (Seek Time) + Latenzzeit (Drehung) + Übertragungszeit',
            'Bootzeit + Page-Fault-Zeit + Seek Time',
            'Formatierungszeit + Komprimierungszeit + Übertragungszeit',
            'Clustergröße + Sektoranzahl + Busbreite',
          ],
          correctIndex: 0,
          explanation:
            'Zuerst fährt der Kopf auf den richtigen Zylinder (Positionierzeit), dann dreht sich der Sektor unter den Kopf (Latenzzeit) und schließlich werden die Daten übertragen.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-1-ssd-chs',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-festplatten-partitionierung',
          type: 'true-false',
          question:
            'Moderne SSDs nutzen intern rotierende Magnetscheiben und werden deshalb bevorzugt über CHS adressiert.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch! SSDs basieren auf Halbleiterspeicher ohne Mechanik und werden ausschließlich über LBA (Logical Block Address) adressiert.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch4-datei-verzeichnis',
      chapterId: 'ch4-dateisysteme',
      number: '4.2',
      title: 'Das Datei- und Verzeichniskonzept',
      subtitle: 'Bytefolgen, Verzeichnisse als Name-→-Inode-Zuordnung, Pfade, Hard/Soft Links & Spezialdateien',
      readingTimeMin: 8,
      tags: ['Datei', 'Verzeichnis', 'Pfad', 'Hard Link', 'Soft Link', 'FIFO', 'Gerätedatei'],
      summary:
        'UNIX abstrahiert Datenträger konsequent als hierarchischen Baum aus Dateien und Verzeichnissen. Ein Dateiname steckt dabei nicht in der Datei selbst, sondern in einem Verzeichniseintrag, der auf einen Inode verweist — die Grundlage für Hard Links und symbolische Links.',
      sections: [
        {
          id: 'ch4-2-abstraktion',
          heading: '1. Abstraktion: Dateien, Verzeichnisse & Pfade',
          blocks: [
            {
              type: 'paragraph',
              text: 'Aus Sicht eines UNIX-Betriebssystems ist eine **Datei** schlicht eine **unstrukturierte Folge von Bytes**. Das Dateisystem verbirgt, in welchen physischen Blöcken oder Clustern diese Bytes auf der Platte liegen. Ein **Verzeichnis** ist selbst eine spezielle Datei, die im Kern eine Tabelle mit Zuordnungen von **Dateinamen auf Inode-Nummern** speichert.',
            },
            {
              type: 'bullets',
              title: 'Wurzelverzeichnis und Pfadnamen',
              items: [
                '**Wurzelverzeichnis (Root):** Unter UNIX gibt es genau einen gemeinsamen Baum ab `/`. Windows nutzt dagegen laufwerksbezogene Wurzeln wie `C:\\`.',
                '**Absoluter Pfad:** Startet immer an der Wurzel `/` (z. B. `/home/heinz/datei`).',
                '**Relativer Pfad:** Startet vom aktuellen Arbeitsverzeichnis (Working Directory), z. B. `../uebung/test.txt`.',
                '**Spezielle Verzeichniseinträge:** `.` verweist auf das aktuelle Verzeichnis, `..` auf das übergeordnete Elternverzeichnis (Parent). Im Wurzelverzeichnis `/` gilt der Sonderfall `. == ..`.',
              ],
            },
          ],
        },
        {
          id: 'ch4-2-links',
          heading: '2. Hard Links vs. Soft Links (Symbolic Links)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Da Dateinamen in Verzeichnissen liegen und Metadaten sowie Datenblockzeiger im **Inode** gespeichert werden, lassen sich auf zwei völlig unterschiedliche Arten weitere Verweise auf eine Datei anlegen:',
            },
            {
              type: 'diagram',
                            diagramId: 'ch4-2-links',
title: 'Unterschied auf Inode-Ebene: Hard Link vs. Soft Link',
              ascii: `                     ┌───────────────────────┐
beispiel.txt ───────▶│  Inode 31254650       │───▶ Datenblöcke
                     │  Link-Count: 2        │
hard-beispiel.txt ──▶│                       │
                     └───────────────────────┘

                     ┌───────────────────────┐      ┌──────────────────┐
soft-beispiel.txt ──▶│  Inode 31254653       │─────▶│ "beispiel.txt"   │
                     │  Typ: l (Symlink)     │      └──────────────────┘
                     └───────────────────────┘`,
              caption:
                'Hard Links teilen sich denselben Inode und erhöhen den Link-Count; ein Soft Link besitzt einen eigenen Inode, dessen Inhalt nur der Zielpfad als Text ist.',
            },
            {
              type: 'table',
              title: 'Hard Link vs. Soft Link im Vergleich',
              headers: ['Eigenschaft', 'Hard Link (`ln file link`)', 'Soft Link (`ln -s file link`)'],
              rows: [
                ['**Inode**', 'Identisch mit der Quelldatei', 'Eigener Inode mit eigenem Datensegment'],
                ['**Inhalt des Links**', 'Verzeichniseintrag verweist direkt auf denselben Inode', 'Speichert den Pfadnamen der Zieldatei als Text'],
                ['**Löschen der Quelldatei**', 'Daten bleiben erhalten, solange `Link-Count > 0`', 'Link wird ungültig (**Dangling Link**)'],
                ['**Partitionsgrenzen**', 'Nur innerhalb **derselben** Partition (Inode-Nummern gelten pro FS)', 'Partitions- und dateisystemübergreifend möglich'],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Praxisfalle beim Löschen eines Hard Links',
              body: 'Der Befehl `rm beispiel.txt` löscht nicht sofort die Datenblöcke, sondern entfernt nur den Verzeichniseintrag und dekrementiert den **Link-Count** im Inode. Erst wenn `Link-Count == 0` erreicht ist (und kein Prozess die Datei mehr offen hält), gibt das Dateisystem den Inode und die Datenblöcke frei.',
            },
          ],
        },
        {
          id: 'ch4-2-spezialdateien',
          heading: '3. Spezielle Dateitypen in UNIX (/dev und FIFOs)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Unter UNIX folgt vieles dem Prinzip „Everything is a file“. Auch Hardware-Geräte und Kommunikationskanäle erscheinen deshalb als Einträge im Dateibaum:',
            },
            {
              type: 'bullets',
              items: [
                '**Blockorientierte Gerätedateien (`b`):** Ermöglichen wahlfreien Zugriff auf feste Blöcke, z. B. Festplatten unter `/dev/sda`.',
                '**Zeichenorientierte Gerätedateien (`c`):** Liefern oder empfangen einen sequentiellen Bytestrom, z. B. Tastatur oder Terminal `/dev/ttyp0`.',
                '**Named Pipes / FIFOs (`p`, erstellt mit `mkfifo`):** Dienen der Interprozesskommunikation nach dem First-In-First-Out-Prinzip. Ein schreibender Prozess blockiert, wenn der Puffer voll ist; ein lesender Prozess blockiert, wenn der Puffer leer ist.',
              ],
            },
            {
              type: 'lab',
              labId: 'filesystem-raid',
              initialTab: 'inodes',
              title: 'Hard Links, Soft Links & Inode-Zähler im Labor testen',
              intro:
                'Erzeuge Hard- und Soft-Links im Simulator und lösche oder verschiebe die Quelldatei, um Link-Count und Dangling Symlinks live zu beobachten.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Eine Datei ist in UNIX eine unstrukturierte Bytefolge; ein Verzeichnis bildet Dateinamen auf Inode-Nummern ab.',
        'Absolute Pfade starten bei /, relative beim Working Directory (. = aktuell, .. = Elternverzeichnis).',
        'Ein Hard Link (ln) teilt sich denselben Inode (Link-Count steigt) und funktioniert nur innerhalb derselben Partition.',
        'Ein Soft Link (ln -s) besitzt einen eigenen Inode mit dem Zielpfad als Text; wird das Ziel gelöscht, entsteht ein Dangling Link.',
        'Gerätedateien in /dev/ unterscheiden blockorientierte (b) und zeichenorientierte (c) Geräte; FIFOs (p) realisieren synchronisierte Pipes.',
      ],
      relatedLessonIds: ['ch4-rechte-benutzer', 'ch4-dateisystem-implementierung', 'ch1-benutzung-shell'],
      quiz: [
        {
          id: 'q-ch4-2-hardlink',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-datei-verzeichnis',
          type: 'single-choice',
          question:
            'Du legst zu `bericht.txt` einen Hard Link `backup.txt` (`ln bericht.txt backup.txt`) an und löschst danach `bericht.txt` mit `rm bericht.txt`. Was passiert mit dem Dateiinhalt?',
          options: [
            'Der Inhalt ist sofort verloren, weil das Original gelöscht wurde.',
            'Der Inhalt bleibt über `backup.txt` vollständig erhalten, da der Link-Count des Inodes von 2 auf 1 sinkt (> 0).',
            '`backup.txt` wird zu einem Dangling Soft Link.',
            '`rm` verweigert das Löschen, solange noch ein Hard Link existiert.',
          ],
          correctIndex: 1,
          explanation:
            'Beide Namen verweisen auf denselben Inode. `rm bericht.txt` entfernt nur einen Verzeichniseintrag und senkt den Link-Count auf 1; Datenblöcke werden erst bei Link-Count = 0 freigegeben.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-2-softlink-cross',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-datei-verzeichnis',
          type: 'single-choice',
          question:
            'Welcher Link-Typ kann über Partitions- bzw. Dateisystemgrenzen hinweg auf eine Datei zeigen und warum?',
          options: [
            'Hard Link, weil Inode-Nummern weltweit eindeutig sind.',
            'Soft Link (Symbolic Link), weil er einen Pfadnamen statt einer partitionslokalen Inode-Nummer speichert.',
            'Beide Link-Typen funktionieren partitionsübergreifend.',
            'Keiner von beiden; über Partitionen hinweg sind nur FIFOs erlaubt.',
          ],
          correctIndex: 1,
          explanation:
            'Inode-Nummern sind nur innerhalb derselben Partition eindeutig. Ein Soft Link speichert hingegen den Zielpfad als Text und funktioniert daher auch über Dateisystemgrenzen hinweg.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-2-dev-types',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-datei-verzeichnis',
          type: 'single-choice',
          question:
            'Welcher Dateityp-Buchstabe in `ls -l` kennzeichnet eine blockorientierte Gerätedatei wie `/dev/sda`?',
          options: ['`c`', '`p`', '`b`', '`d`'],
          correctIndex: 2,
          explanation:
            '`b` steht für blockorientierte Gerätedateien (wahlfreier Blockzugriff wie Festplatten), `c` für zeichenorientierte (z. B. Terminals), `p` für Named Pipes (FIFOs) und `d` für Verzeichnisse.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch4-rechte-benutzer',
      chapterId: 'ch4-dateisysteme',
      number: '4.3',
      title: 'UNIX-Rechte & Benutzerverwaltung',
      subtitle: 'Subjekte (u/g/o), 9 Zugriffsbits (rwx), Oktalwerte (4/2/1) sowie chmod, chown und chgrp',
      readingTimeMin: 7,
      tags: ['Rechte', 'chmod', 'chown', 'chgrp', 'Oktal', 'rwx'],
      summary:
        'Das klassische UNIX-Rechtemodell steuert Dateizugriffe über genau einen Besitzer, genau eine Gruppe und neun Zugriffsbits. Wer die Werte 4, 2 und 1 sowie den Bedeutungsunterschied von r, w und x bei Dateien vs. Verzeichnissen beherrscht, liest und setzt jede Rechteangabe fehlerfrei.',
      sections: [
        {
          id: 'ch4-3-subjekte-bits',
          heading: '1. Subjekte und die 9 Zugriffsbits',
          blocks: [
            {
              type: 'paragraph',
              text: 'Jede Datei und jedes Verzeichnis besitzt in UNIX genau einen **Owner** (Besitzer) und genau eine zugeordnete **Group** (Benutzergruppe). Bei einer Zugriffsprüfung ordnet das Betriebssystem den anfragenden Prozess einer der drei Subjektkategorien zu: **`u` (User / Owner)**, **`g` (Group)** oder **`o` (Other / alle Übrigen)**.',
            },
            {
              type: 'table',
              title: 'Aufbau der 10-stelligen Rechteanzeige in ls -l',
              headers: ['Position', 'Feld', 'Beispiel', 'Bedeutung'],
              rows: [
                ['`1`', '**Dateityp**', '`-`', '`-` reguläre Datei, `d` Verzeichnis, `l` Softlink, `b`/`c` Gerät, `p` FIFO'],
                ['`2–4`', '**User (`u`)**', '`rwx`', 'Rechte des Dateibesitzers'],
                ['`5–7`', '**Group (`g`)**', '`r-x`', 'Rechte der Dateigruppe'],
                ['`8–10`', '**Other (`o`)**', '`r--`', 'Rechte aller sonstigen Systembenutzer'],
              ],
            },
            {
              type: 'table',
              title: 'Bedeutung von r (4), w (2) und x (1) je nach Dateityp',
              headers: ['Bit & Oktalwert', 'Bei regulärer Datei (`-`)', 'Bei Verzeichnis (`d`)'],
              rows: [
                ['**`r` (Read = 4)**', 'Dateiinhalt lesen', 'Verzeichnisinhalt auflisten (`ls`)'],
                ['**`w` (Write = 2)**', 'Dateiinhalt verändern', 'Einträge im Verzeichnis anlegen, umbenennen oder löschen (erfordert i. d. R. auch `x`)'],
                ['**`x` (Execute = 1)**', 'Datei als Programm/Skript ausführen', 'Verzeichnis durchqueren / betreten (`cd`)'],
              ],
            },
          ],
        },
        {
          id: 'ch4-3-oktal',
          heading: '2. Oktal-Darstellung und Verwaltungsbefehle',
          blocks: [
            {
              type: 'paragraph',
              text: 'Da pro Subjekt drei Bits (`r = 4`, `w = 2`, `x = 1`) vergeben werden, lassen sich die Rechte kompakt als dreistellige Oktalzahl darstellen, indem die Werte der gesetzten Bits je Triplet addiert werden:',
            },
            {
              type: 'table',
              title: 'Oktalwerte der Bitmuster',
              headers: ['Bitmuster', 'Rechnung', 'Oktalziffer', 'Bedeutung'],
              rows: [
                ['`rwx`', '`4 + 2 + 1`', '**7**', 'Lesen, Schreiben, Ausführen'],
                ['`rw-`', '`4 + 2 + 0`', '**6**', 'Lesen & Schreiben'],
                ['`r-x`', '`4 + 0 + 1`', '**5**', 'Lesen & Ausführen'],
                ['`r--`', '`4 + 0 + 0`', '**4**', 'Nur Lesen'],
                ['`---`', '`0 + 0 + 0`', '**0**', 'Keine Rechte'],
              ],
            },
            {
              type: 'paragraph',
              text: 'So ergibt beispielsweise `rwxr-xr--` für `u = 7`, `g = 5`, `o = 4` die Oktalzahl **`754`**. Ein typisches ausführbares Skript trägt `755` (`rwxr-xr-x`), eine private Schlüsseldatei `600` (`rw-------`).',
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Rechte, Besitzer und Gruppe anpassen',
              code: `# Rechte symbolisch anpassen (+ hinzufügen, - entziehen, = exakt setzen)
chmod u+w,go-x datei.txt

# Rechte oktal setzen (u=rwx, g=rx, o=rx)
chmod 755 skript.sh

# Besitzer und Gruppe ändern (in der Regel nur durch root)
chown neubesitzer datei.txt
chgrp neugruppe datei.txt`,
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: Datei löschen hängt am Verzeichnis, nicht an der Datei!',
              body: 'Ob ein Benutzer eine Datei mit `rm` löschen darf, entscheiden **nicht** die Schreibrechte (`w`) der Datei selbst, sondern die `w`- und `x`-Rechte des **übergeordneten Verzeichnisses** — denn `rm` entfernt einen Eintrag aus dem Verzeichnis!',
            },
            {
              type: 'lab',
              labId: 'filesystem-raid',
              initialTab: 'chmod',
              title: 'UNIX-Rechte- & Oktal-Rechner im Labor',
              intro:
                'Klicke in der 3×3-Matrix zwischen User, Group und Other, schalte zwischen Datei (`-`) und Verzeichnis (`d`) um und prüfe die Live-Ausgabe für `ls -l` und `chmod`.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Jede UNIX-Datei hat genau einen Besitzer (u) und eine Gruppe (g); alle übrigen Nutzer fallen unter Other (o).',
        'Die 9 Bits verteilen sich als rwx auf u, g und o; Position 1 von ls -l zeigt den Dateityp (-, d, l, b, c, p).',
        'Oktalwerte: r = 4, w = 2, x = 1; Beispiel: rwxr-xr-- entspricht 754.',
        'Bei Verzeichnissen bedeutet r Auflisten, w Anlegen/Löschen von Einträgen und x Betreten/Durchqueren (cd).',
        'chmod ändert Zugriffsrechte (symbolisch oder oktal), chown/chgrp ändern Besitzer bzw. Gruppe (als root).',
      ],
      relatedLessonIds: ['ch4-datei-verzeichnis', 'ch4-dateisystem-implementierung', 'ch1-benutzung-shell'],
      quiz: [
        {
          id: 'q-ch4-3-octal',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-rechte-benutzer',
          type: 'single-choice',
          question: 'Welche `ls -l`-Zeichenkette entspricht dem Befehl `chmod 750 deploy.sh`?',
          options: ['-rwxr-x---', '-rwxr-xr--', '-rw-r-x---', 'drwxr-x---'],
          correctIndex: 0,
          explanation:
            '7 = 4+2+1 (rwx), 5 = 4+1 (r-x), 0 = ---. Bei einer regulären Datei steht vorne `-`, also `-rwxr-x---`.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-3-dir-x',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-rechte-benutzer',
          type: 'single-choice',
          question:
            'Ein Verzeichnis `projekte` hat die Rechte `drw-r--r--` (`644`). Warum scheitert `cd projekte` selbst für den Besitzer?',
          options: [
            'Weil dem Verzeichnis das `x`-Bit (Execute / Durchqueren) fehlt.',
            'Weil `cd` immer `root`-Rechte erfordert.',
            'Weil `r` und `w` zusammen bei Verzeichnissen verboten sind.',
            'Weil Other mindestens `r-x` besitzen muss.',
          ],
          correctIndex: 0,
          explanation:
            'Bei Verzeichnissen erlaubt `x` das Durchqueren und Betreten per `cd`. Ohne `x` darf der Besitzer zwar Namen mit `ls` sehen (`r`), aber nicht in das Verzeichnis wechseln.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-3-symbolic',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-rechte-benutzer',
          type: 'single-choice',
          question:
            'Eine Datei besitzt die Rechte `-rw-r--r--` (`644`). Welche Oktalrechte hat sie nach `chmod u+x,o-r datei`?',
          options: ['740', '744', '650', '754'],
          correctIndex: 0,
          explanation:
            'User bekommt `x` dazu (`rw-` -> `rwx` = 7), Group bleibt unverändert (`r--` = 4), Other verliert `r` (`r--` -> `---` = 0). Ergebnis: `740`.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch4-dateisystem-implementierung',
      chapterId: 'ch4-dateisysteme',
      number: '4.4',
      title: 'Dateisystem-Implementierungen: FAT, Inodes, Journaling & VFS',
      subtitle: 'Cluster-Verkettung in FAT, Partitionslayout & Blockzeiger im Inode, Absturzsicherheit und POSIX-VFS',
      readingTimeMin: 9,
      tags: ['FAT', 'Inode', 'Blockzeiger', 'Super Block', 'Journaling', 'VFS'],
      summary:
        'Wie bildet ein Dateisystem den Namen einer Datei auf konkrete Datenblöcke ab? Während FAT eine globale Verkettungstabelle über alle Cluster führt, bündelt UNIX sämtliche Metadaten und mehrstufige Blockzeiger pro Datei in einem Inode — abgesichert durch Journaling und vereint unter dem Virtual File System (VFS).',
      sections: [
        {
          id: 'ch4-4-fat',
          heading: '1. File Allocation Table (FAT)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bei **FAT** (bekannt von USB-Sticks und früheren DOS-/Windows-Systemen) liegt am Anfang der Partition eine globale Tabelle: die **File Allocation Table**. Sie besitzt für jeden Cluster genau einen Eintrag, der auf die Nummer des **Nachfolge-Clusters** der Datei zeigt — sie realisiert also eine verkettete Liste über Cluster. Ein Verzeichniseintrag (fest 32 Byte) speichert Dateiname, Attribute, Größe und den **Start-Cluster**.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch4-4-fat',
title: 'Cluster-Verkettung über die globale FAT',
              ascii: `Verzeichniseintrag:  [ file.txt | Start-Cluster: 2 ]

Globale FAT-Tabelle:
  Index 2  ──▶  3
  Index 3  ──▶  4
  Index 4  ──▶ -1  (EOF / Ende der Cluster-Kette)`,
              caption:
                'Um Cluster 4 von file.txt zu finden, muss bei großem wahlfreiem Zugriff die Kette in der FAT ab Start-Cluster 2 durchlaufen werden.',
            },
            {
              type: 'bullets',
              title: 'Vor- und Nachteile von FAT',
              items: [
                '**Vorteil:** Extrem einfach zu implementieren und auf nahezu jedem Betriebssystem unterstützt.',
                '**Nachteil Performance:** Wahlfreier Zugriff (Random Access) in sehr großen Dateien ist ineffizient, wenn die FAT sequentiell abgelaufen werden muss.',
                '**Nachteil Sicherheit:** Keine integrierte UNIX-Rechteverwaltung oder differenzierte Zugriffskontrolle.',
              ],
            },
          ],
        },
        {
          id: 'ch4-4-inode',
          heading: '2. Das UNIX-Inode-System & Blockzeiger',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein klassisches UNIX-Dateisystem teilt seine Partition in vier klare Bereiche auf: **1. Boot Block** (Bootloader-Informationen), **2. Super Block** (globale Dateisystem-Metadaten wie Anzahl Inodes, freie Blöcke und FS-Status), **3. Inode-Tabelle** (Array fester Länge mit allen Inodes) und **4. Datenblöcke** (die eigentlichen Nutzdaten).',
            },
            {
              type: 'paragraph',
              text: 'Ein **Inode** speichert alle Metadaten einer Datei — **ausdrücklich mit Ausnahme des Dateinamens** (dieser steht im Verzeichnis!): Dateityp und die 9 Zugriffsbits, Owner- und Group-ID, Dateigröße, Zeitstempel, Hardlink-Counter sowie **Blockzeiger** auf die Nutzdatenblöcke.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch4-4-inode',
title: 'Aufbau eines Inodes mit direkten und indirekten Blockzeigern',
              ascii: `Inode
┌──────────────────────┐
│ Metadaten (Typ, rwx, │
│ UID/GID, Größe,      │
│ Zeitstempel, Links)  │
├──────────────────────┤
│ Direkt 0 .. 9        │──▶ [ Datenblock ]   (kleine Dateien sofort ohne Umweg)
├──────────────────────┤
│ Einfach indirekt     │──▶ [ Zeigerblock ] ──▶ [ Datenblock ]
├──────────────────────┤
│ Zweifach indirekt    │──▶ [ Zeigerblock ] ──▶ [ Zeigerblock ] ──▶ [ Datenblock ]
├──────────────────────┤
│ Dreifach indirekt    │──▶ [ Zeigerblock ] ──▶ [ Zeigerblock ] ──▶ [ Zeigerblock ] ──▶ [ Datenblock ]
└──────────────────────┘`,
              caption:
                'Typischer Aufbau: 10 direkte Adressen sowie je eine einfach, zweifach und dreifach indirekte Blockadresse.',
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Rechenbeispiel: Maximale Dateigröße mit indirekten Zeigern',
              body: 'Angenommen, die Blockgröße beträgt `B = 4 KiB = 4096 B` und eine Blockadresse ist `4 B` groß. Dann passen `K = 4096 / 4 = 1024` Zeiger in einen Indirektionsblock. Mit 10 direkten + 1 einfach + 1 zweifach + 1 dreifach indirektem Zeiger adressiert der Inode bis zu `10 + 1024 + 1024^2 + 1024^3` Datenblöcke — also rund `4 TiB` bei winziger Inode-Struktur!',
            },
          ],
        },
        {
          id: 'ch4-4-journaling-vfs',
          heading: '3. Journaling & Virtual File System (VFS)',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'Journaling File Systems',
              leftPoints: [
                '**Problem:** Ein Stromausfall oder Absturz mitten in mehreren Metadaten-Updates hinterlässt inkonsistente Dateisystemstrukturen.',
                '**Lösung:** Bevor Änderungen endgültig in Daten- und Inode-Strukturen geschrieben werden, protokolliert das System die geplante Transaktion in einem kurzlebigen **Journal**.',
                '**Vertreter:** Ext3/Ext4, NTFS, APFS, XFS.',
              ],
              rightTitle: 'Virtual File System (VFS)',
              rightPoints: [
                'Generische Abstraktionsschicht im Betriebssystemkern oberhalb der konkreten Dateisystemtreiber.',
                'Bietet Anwendungsprogrammen eine einheitliche **POSIX-Schnittstelle** (`open`, `read`, `write`, `close`).',
                'Programme nutzen Ext4, FAT oder NTFS identisch, ohne deren interne Implementierung zu kennen.',
              ],
            },
            {
              type: 'lab',
              labId: 'filesystem-raid',
              initialTab: 'inodes',
              title: 'Inode-Blockzeiger & maximale Dateigröße im Labor berechnen',
              intro:
                'Variiere Blockgröße und Zeigergröße im Labor und sieh sofort, wie viele Datenblöcke direkt sowie einfach, zweifach und dreifach indirekt adressierbar sind.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'FAT verkettet Cluster global in einer Tabelle; einfach und portabel, aber ohne UNIX-Rechte und langsam bei großen wahlfreien Zugriffen.',
        'Eine UNIX-Partition gliedert sich in Boot Block, Super Block, Inode-Tabelle und Datenblöcke.',
        'Der Inode hält alle Metadaten außer dem Dateinamen sowie direkte und einfach/zweifach/dreifach indirekte Blockzeiger.',
        'Journaling protokolliert Änderungen vorab, um Inkonsistenzen nach Abstürzen zu vermeiden (Ext3/Ext4, NTFS, APFS, XFS).',
        'Das Virtual File System (VFS) vereinheitlicht verschiedene Dateisysteme hinter der POSIX-API (open, read, write).',
      ],
      relatedLessonIds: ['ch4-datei-verzeichnis', 'ch4-rechte-benutzer', 'ch1-interrupts-shell'],
      quiz: [
        {
          id: 'q-ch4-4-inode-name',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-dateisystem-implementierung',
          type: 'single-choice',
          question: 'Welche Information wird in einem UNIX-Inode **nicht** gespeichert?',
          options: [
            'Der Dateiname',
            'Die Zugriffsrechte und Eigentümer-IDs',
            'Der Hardlink-Counter',
            'Die direkten und indirekten Blockzeiger',
          ],
          correctIndex: 0,
          explanation:
            'Der Dateiname liegt ausschließlich im Verzeichniseintrag (Name -> Inode-Nummer). Genau dadurch können mehrere Hard Links mit verschiedenen Namen auf denselben Inode zeigen.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-4-indirect-calc',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-dateisystem-implementierung',
          type: 'single-choice',
          question:
            'Ein Block ist `1024 Byte` groß und eine Blockadresse belegt `4 Byte` (also `256` Zeiger pro Indirektionsblock). Wie viele Datenblöcke adressiert ein **zweifach** indirekter Zeiger maximal?',
          options: ['256', '1024', '65.536 (256^2)', '16.777.216 (256^3)'],
          correctIndex: 2,
          explanation:
            'Der erste Indirektionsblock enthält 256 Zeiger auf weitere Indirektionsblöcke, die jeweils auf 256 Datenblöcke zeigen: 256 · 256 = 65.536 Datenblöcke.',
          difficulty: 'vertiefung',
        },
        {
          id: 'q-ch4-4-fat-vs-inode',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-dateisystem-implementierung',
          type: 'single-choice',
          question: 'Welchen Zweck erfüllt das **Journaling** in Dateisystemen wie Ext4, NTFS oder APFS?',
          options: [
            'Es komprimiert automatisch alle Dateien um 50 %.',
            'Es protokolliert anstehende Änderungen vorab, um nach einem Absturz konsistente Zustände wiederherzustellen.',
            'Es ersetzt den Super Block durch eine globale FAT-Tabelle.',
            'Es verschlüsselt den gesamten Bootloader.',
          ],
          correctIndex: 1,
          explanation:
            'Durch das Vorab-Protokollieren im Journal lassen sich angefangene Schreibvorgänge nach einem plötzlichen Absturz sauber nachvollziehen bzw. zurückrollen.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-4-vfs',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-dateisystem-implementierung',
          type: 'true-false',
          question:
            'Dank des Virtual File System (VFS) können Anwendungen über dieselben Systemaufrufe (`open`, `read`, `write`) auf unterschiedliche Dateisysteme wie Ext4 oder FAT zugreifen.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 0,
          explanation:
            'Wahr! Das VFS im Kernel kapselt die konkreten Dateisystemtreiber hinter einer einheitlichen POSIX-Schnittstelle.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch4-raid',
      chapterId: 'ch4-dateisysteme',
      number: '4.5',
      title: 'RAID-Systeme',
      subtitle: 'Ziele Performance/Redundanz/Kapazität, RAID 0, 1 und 5 sowie Hardware- vs. Software-RAID',
      readingTimeMin: 7,
      tags: ['RAID', 'Striping', 'Mirroring', 'Parität', 'Ausfallsicherheit'],
      summary:
        'RAID (Redundant Array of Inexpensive Disks) bündelt mehrere physische Festplatten zu einem einzigen logischen Laufwerk. Je nach RAID-Level lassen sich Durchsatz steigern, Daten spiegeln oder über verteilte Parität genau ein Plattenausfall bei deutlich geringeren Speicherkosten tolerieren.',
      sections: [
        {
          id: 'ch4-5-ziele',
          heading: '1. Ziele von RAID',
          blocks: [
            {
              type: 'paragraph',
              text: '**RAID** (Redundant Array of Inexpensive Disks) fasst mehrere physische Festplatten zu einem logischen Laufwerk zusammen. Dabei stehen drei zentrale Ziele im Vordergrund — die sich je nach Level unterschiedlich gewichten:',
            },
            {
              type: 'ordered',
              items: [
                '**Geschwindigkeitssteigerung (Performance):** Parallele Lese- und Schreibzugriffe über mehrere Platten hinweg.',
                '**Ausfallsicherheit (Redundanz):** Toleranz gegenüber dem Ausfall physischer Festplatten ohne Datenverlust.',
                '**Kapazitätsvergrößerung:** Zusammenfassung mehrerer einzelner Platten zu einem größeren logischen Speicherbereich.',
              ],
            },
          ],
        },
        {
          id: 'ch4-5-level',
          heading: '2. RAID 0, RAID 1 und RAID 5 im Vergleich',
          blocks: [
            {
              type: 'diagram',
                            diagramId: 'ch4-5-level',
title: 'Blockverteilung bei RAID 0, RAID 1 und RAID 5',
              ascii: `RAID 0 (Striping)        RAID 1 (Mirroring)        RAID 5 (Distributed Parity)
Disk 0     Disk 1        Disk 0     Disk 1         Disk 0   Disk 1   Disk 2
┌─────┐    ┌─────┐       ┌─────┐    ┌─────┐        ┌─────┐  ┌─────┐  ┌─────┐
│ A1  │    │ A2  │       │ A1  │    │ A1  │        │ A1  │  │ A2  │  │ Ap  │
│ A3  │    │ A4  │       │ A2  │    │ A2  │        │ B1  │  │ Bp  │  │ B2  │
└─────┘    └─────┘       └─────┘    └─────┘        └─────┘  └─────┘  └─────┘`,
              caption:
                'Bei RAID 5 rotieren die Paritätsblöcke (Ap, Bp) über alle Platten, um einen Flaschenhals auf einer einzelnen Paritätsplatte zu vermeiden.',
            },
            {
              type: 'table',
              title: 'Vergleich der wichtigsten RAID-Level (bei N gleich großen Platten)',
              headers: ['RAID-Level', 'Prinzip', 'Netto-Kapazität / Verlust', 'Ausfallsicherheit'],
              rows: [
                [
                  '**RAID 0**',
                  '**Striping** (Blöcke reihum auf alle Platten verteilt)',
                  '`100 %` (`N` Platten) — kein Speicherverlust',
                  '**Keine Redundanz!** Fällt eine Platte aus, sind alle Daten verloren.',
                ],
                [
                  '**RAID 1**',
                  '**Mirroring** (vollständige Spiegelung)',
                  '`50 %` (bei 2 Platten: `1` von `2` nutzbar)',
                  'Toleriert den Ausfall einer Platte; System läuft weiter.',
                ],
                [
                  '**RAID 5**',
                  '**Distributed Parity** (Blöcke + verteilte XOR-Parität, min. 3 Platten)',
                  '`N - 1` Platten (Verlust genau `1` Platte)',
                  'Toleriert den Ausfall von **genau 1 Platte**; fehlende Blöcke werden per XOR rekonstruiert.',
                ],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Wichtige Abgrenzung: RAID ersetzt kein Backup!',
              body: 'RAID schützt vor dem **Hardware-Ausfall** einer Festplatte — nicht vor versehentlichem Löschen (`rm -rf`), Dateikorruption, Malware oder einem Brand im Rechner. Ein reguläres Backup auf ein getrenntes Medium bleibt unverzichtbar.',
            },
          ],
        },
        {
          id: 'ch4-5-steuerung',
          heading: '3. Hardware-RAID vs. Software-RAID',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'Hardware-RAID',
              leftPoints: [
                'Ein dedizierter **RAID-Controller** (Steckkarte / Onboard-Chip) verwaltet das Array und berechnet Paritäten.',
                'Entlastet die Haupt-CPU und erscheint dem Betriebssystem oft als ein einzelnes Laufwerk.',
                'Nachteil: Höhere Anschaffungskosten und Abhängigkeit vom Controller-Modell bei Ausfall.',
              ],
              rightTitle: 'Software-RAID',
              rightPoints: [
                'Das **Betriebssystem** (z. B. Linux `mdadm`, ZFS) übernimmt Striping, Mirroring und Paritätsberechnung.',
                'Sehr kostengünstig und unabhängig von spezieller Controller-Hardware.',
                'Nutzt CPU-Ressourcen des Hosts, was bei moderner Hardware meist kaum ins Gewicht fällt.',
              ],
            },
            {
              type: 'lab',
              labId: 'filesystem-raid',
              initialTab: 'raid-lvm',
              title: 'RAID-Ausfallsimulation im Labor',
              intro:
                'Schalte im Labor zwischen RAID 0, 1 und 5 um, markiere eine Platte als ausgefallen und prüfe Kapazität, Redundanz und Schreib-/Lesebetrieb.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'RAID kombiniert physische Platten zu einem logischen Laufwerk für Performance, Redundanz und/oder größere Kapazität.',
        'RAID 0 (Striping): 100 % Kapazität, hohe Geschwindigkeit, aber keinerlei Ausfallsicherheit.',
        'RAID 1 (Mirroring): 50 % Kapazitätsverlust durch Spiegelung, überlebt den Ausfall einer Platte.',
        'RAID 5 (Distributed Parity): Verliert die Kapazität genau einer Platte (N - 1) und toleriert genau 1 Plattenausfall.',
        'Hardware-RAID entlastet die CPU per Controller; Software-RAID wird kostengünstig vom Betriebssystem umgesetzt.',
      ],
      relatedLessonIds: ['ch4-festplatten-partitionierung', 'ch4-lvm-verschluesselung'],
      quiz: [
        {
          id: 'q-ch4-5-raid5-cap',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-raid',
          type: 'single-choice',
          question:
            'Du betreibst `4` Festplatten mit je `2 TB` in einem **RAID 5**. Wie hoch ist die nutzbare Netto-Kapazität und wie viele Platten dürfen gleichzeitig ausfallen?',
          options: [
            '8 TB nutzbar, 1 Platte Ausfalltoleranz',
            '6 TB nutzbar, 1 Platte Ausfalltoleranz',
            '4 TB nutzbar, 2 Platten Ausfalltoleranz',
            '6 TB nutzbar, 0 Platten Ausfalltoleranz',
          ],
          correctIndex: 1,
          explanation:
            'Bei RAID 5 geht genau eine Plattenkapazität für die verteilte Parität verloren: (N - 1) · 2 TB = 3 · 2 TB = 6 TB. Es toleriert genau 1 Plattenausfall.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-5-raid0-fail',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-raid',
          type: 'single-choice',
          question:
            'In einem RAID-0-Verbund aus 3 Platten fällt eine einzige Platte aus. Was geschieht?',
          options: [
            'Die Daten bleiben komplett intakt, nur die Lesegeschwindigkeit sinkt.',
            'Alle Daten des gesamten RAID-0-Verbunds sind verloren, weil Blöcke ohne Redundanz gestriped wurden.',
            'Nur ein Drittel der Dateien ist beschädigt, die übrigen zwei Drittel bleiben vollständig lesbar.',
            'Das System schaltet automatisch in den RAID-1-Modus um.',
          ],
          correctIndex: 1,
          explanation:
            'RAID 0 verteilt Blöcke reihum ohne Redundanz (Striping). Fällt eine Platte aus, fehlen aus fast jeder Datei Stücke — das gesamte Array ist unbrauchbar.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-5-hw-sw',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-raid',
          type: 'single-choice',
          question: 'Worin liegt der Hauptvorteil eines Hardware-RAID gegenüber einem Software-RAID?',
          options: [
            'Ein Hardware-RAID braucht nur eine einzige Festplatte.',
            'Ein dedizierter RAID-Controller übernimmt die Paritätsberechnung und entlastet dadurch die CPU.',
            'Hardware-RAID ersetzt gleichzeitig jedes externe Backup.',
            'Hardware-RAID funktioniert ohne Stromversorgung.',
          ],
          correctIndex: 1,
          explanation:
            'Beim Hardware-RAID rechnet ein eigener Controller-Chip die Paritäten und steuert die Platten, wodurch die System-CPU entlastet wird.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch4-lvm-verschluesselung',
      chapterId: 'ch4-dateisysteme',
      number: '4.6',
      title: 'LVM & Festplattenverschlüsselung (FDE)',
      subtitle: 'Abstraktionsebenen PV → VG → LV, Physical/Logical Extents sowie LUKS, BitLocker & FileVault',
      readingTimeMin: 6,
      tags: ['LVM', 'PV', 'VG', 'LV', 'Extents', 'FDE', 'LUKS'],
      summary:
        'Starre Partitionen erschweren nachträgliche Größenänderungen. Das Logical Volume Management (LVM) schiebt eine flexible Pool-Abstraktion zwischen Platte und Dateisystem, während Full Disk Encryption (FDE) sämtliche Blöcke transparent für die Vertraulichkeit im Ruhezustand verschlüsselt.',
      sections: [
        {
          id: 'ch4-6-lvm',
          heading: '1. Logical Volume Management (LVM)',
          blocks: [
            {
              type: 'paragraph',
              text: '**LVM** führt eine zusätzliche Abstraktionsschicht zwischen physischen Partitionen und dem Dateisystem ein. Dadurch lassen sich mehrere Datenträger zu einem gemeinsamen Pool bündeln und Dateisystemgrößen sogar im laufenden Betrieb dynamisch vergrößern oder verschieben.',
            },
            {
              type: 'diagram',
                            diagramId: 'ch4-6-lvm',
title: 'Schichtenmodell von LVM: PV → VG → LV → Dateisystem',
              ascii: `[ Partition /dev/sda1 ] ──▶ Physical Volume (PV) ─┐
                                                  ├──▶ Volume Group (VG) ──▶ Logical Volume (LV) ──▶ Dateisystem
[ Partition /dev/sdb1 ] ──▶ Physical Volume (PV) ─┘`,
              caption:
                'Mehrere Physical Volumes bilden zusammen eine Volume Group (Pool), aus der beliebig viele Logical Volumes geschnitten werden.',
            },
            {
              type: 'ordered',
              title: 'Die drei LVM-Bausteine und Extents',
              items: [
                '**Physical Volume (PV):** Die reale physische Festplatte oder Partition (z. B. `/dev/sda1`), die für LVM initialisiert wurde.',
                '**Volume Group (VG):** Ein virtueller Speicher-Pool, der einen oder mehrere PVs zusammenfasst.',
                '**Logical Volume (LV):** Eine virtuelle Partition, die aus dem Pool der VG geschnitten wird und schließlich das Dateisystem (z. B. Ext4) aufnimmt.',
              ],
            },
            {
              type: 'bullets',
              title: 'Extents als kleinste Verwaltungseinheiten',
              items: [
                '**Physical Extent (PE):** Kleinste adressierbare Blockeinheit innerhalb einer Volume Group (Standardgröße typischerweise `4 MiB`).',
                '**Logical Extent (LE):** Das logische Gegenstück innerhalb eines Logical Volumes — genau `1 LE` wird auf `1 PE` abgebildet.',
              ],
            },
          ],
        },
        {
          id: 'ch4-6-fde',
          heading: '2. Festplattenverschlüsselung (Full Disk Encryption – FDE)',
          blocks: [
            {
              type: 'paragraph',
              text: '**Full Disk Encryption (FDE)** schützt das IT-Sicherheitsziel der **Vertraulichkeit** ruhender Daten (**Data at Rest**): Wird ein Laptop gestohlen oder ein Datenträger ausgebaut, sind ohne Schlüssel im ausgeschalteten Zustand sämtliche Blöcke unlesbar.',
            },
            {
              type: 'bullets',
              title: 'Funktionsweise und verbreitete Implementierungen',
              items: [
                '**Transparente Block-Verschlüsselung:** Jeder geschriebene Block wird direkt unterhalb des Dateisystems verschlüsselt und beim Lesen wieder entschlüsselt — Anwendungen und Dateisystem bemerken davon nichts.',
                '**Linux:** `dm-crypt` in Kombination mit **LUKS** (Linux Unified Key Setup).',
                '**Windows:** **BitLocker**.',
                '**macOS:** **FileVault**.',
              ],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Zusammenspiel von RAID, LVM, FDE und Dateisystem',
              body: 'Alle behandelten Schichten lassen sich sauber stapeln: Physische Festplatten können zuerst per **RAID** abgesichert werden, darauf liegt verschlüsselt per **LUKS** ein Container, darin arbeitet **LVM** (`PV -> VG -> LV`) und ganz oben wird das **Dateisystem** (z. B. Ext4) gemountet.',
            },
            {
              type: 'lab',
              labId: 'filesystem-raid',
              initialTab: 'raid-lvm',
              title: 'LVM-Schichtenarchitektur im Labor ansehen',
              intro:
                'Wechsle im Labor in die LVM-Übersicht, um die Zuordnung von Physical Volumes über die Volume Group bis zu Logical Volumes und Dateisystemen nachzuvollziehen.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'LVM trennt Dateisysteme von starren Partitionsgrenzen über drei Ebenen: PV (physisch) → VG (Pool) → LV (virtuelle Partition).',
        'Physical Extents (PE, Standard 4 MiB) bilden die Bausteine der VG; jedes Logical Extent (LE) entspricht einem PE.',
        'LVM erlaubt das Zusammenfassen mehrerer Datenträger und dynamische Größenänderungen im laufenden Betrieb.',
        'Full Disk Encryption (FDE) verschlüsselt alle Blöcke transparent unter dem Dateisystem und schützt die Vertraulichkeit im ausgeschalteten Zustand.',
        'Verbreitete FDE-Umsetzungen sind dm-crypt/LUKS (Linux), BitLocker (Windows) und FileVault (macOS).',
      ],
      relatedLessonIds: ['ch4-festplatten-partitionierung', 'ch4-raid', 'ch4-dateisystem-implementierung'],
      quiz: [
        {
          id: 'q-ch4-6-lvm-order',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-lvm-verschluesselung',
          type: 'single-choice',
          question:
            'In welcher Reihenfolge von unten (Hardware) nach oben (Dateisystem) bauen die LVM-Abstraktionen aufeinander auf?',
          options: [
            'LV → VG → PV → Dateisystem',
            'PV → VG → LV → Dateisystem',
            'VG → PV → LV → Dateisystem',
            'PV → LV → VG → Dateisystem',
          ],
          correctIndex: 1,
          explanation:
            'Reale Partitionen werden zu Physical Volumes (PV), diese bilden zusammen eine Volume Group (VG), und daraus werden Logical Volumes (LV) für Dateisysteme geschnitten.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-6-extents',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-lvm-verschluesselung',
          type: 'single-choice',
          question:
            'Welche Aussage zu Physical Extents (PE) und Logical Extents (LE) in LVM trifft zu?',
          options: [
            'Ein PE ist standardmäßig 4 MiB groß und 1 LE entspricht genau 1 PE.',
            'Extents sind immer exakt 512 Byte groß wie ein alter Sektor.',
            'Nur RAID-Controller kennen Extents; LVM nutzt ausschließlich Zylinder.',
            'Ein LE fasst immer genau 1024 Volume Groups zusammen.',
          ],
          correctIndex: 0,
          explanation:
            'Die kleinste Zuteilungseinheit einer Volume Group heißt Physical Extent (Standard: 4 MiB), und jedes Logical Extent im LV wird auf ein PE abgebildet.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-6-fde-goal',
          chapterId: 'ch4-dateisysteme',
          lessonId: 'ch4-lvm-verschluesselung',
          type: 'single-choice',
          question:
            'Welches Schutzziel steht bei Full Disk Encryption (LUKS, BitLocker, FileVault) primär im Vordergrund?',
          options: [
            'Steigerung der sequentiellen Leserate durch Striping',
            'Vertraulichkeit der gespeicherten Daten im ausgeschalteten Zustand (z. B. bei Gerätediebstahl)',
            'Schutz vor logischem Datenverlust nach versehentlichem `rm` im laufenden Betrieb',
            'Automatische Komprimierung der Inode-Tabelle',
          ],
          correctIndex: 1,
          explanation:
            'FDE schützt die Vertraulichkeit ruhender Daten auf dem Datenträger im ausgeschalteten bzw. gesperrten Zustand.',
          difficulty: 'basis',
        },
      ],
    },
  ],
};
