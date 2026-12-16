import { Chapter } from '../../types/course';

export const ch5Netze: Chapter = {
  id: 'ch5-netze',
  number: 5,
  title: 'Rechnernetze, OSI, IPv4/IPv6 & Layer 4',
  shortTitle: 'Netze & Layer',
  subtitle:
    'Klassifikation, Kenngrößen, OSI vs. TCP/IP, Layer 1–3 (IPv4/ARP), IPv6/Multicast/NDP & Layer 4 (TCP/UDP)',
  accentColor: '#be123c',
  iconName: 'Network',
  lectureRef: 'Vorlesung Kapitel 5–8 · Betriebssysteme und Netzwerke',
  learningGoals: [
    'Rechnernetze von verteilten Systemen abgrenzen sowie Netze nach Übertragungstechnik (Punkt-zu-Punkt vs. Broadcast) und logischem Bezug klassifizieren.',
    'Bandbreite (Hz), Signalfrequenz (Baud), Datenrate (Bit/s), Durchsatz, Latenz und RTT sauber unterscheiden und Übertragungszeiten berechnen.',
    'Schichtenarchitektur, Protokolle, Kapselung sowie den Unterschied zwischen dem 7-schichtigen ISO/OSI-Modell und dem 4-schichtigen TCP/IP-Stack erklären.',
    'Übertragungsmedien (Koax, Twisted Pair, Glasfaser, WLAN), Modulation (AM/FM) und Codierung (Manchester, 64b/66b) auf Layer 1 einordnen.',
    'Layer 2 (LLC/MAC, Framing, CSMA/CD vs. CSMA/CA, Ethernet/WLAN, Parität/CRC/Hamming-Distanz, Repeater/Hub/Bridge/Switch) beherrschen.',
    'IPv4-Subnetze/CIDR berechnen, das Zusammenspiel von IP, ARP und Routing (Longest Prefix Match) verstehen sowie ip addr, ip neigh und ip route lesen.',
    'Multicasting (IGMP, PIM, IGMP Snooping, Multicast-MACs), IPv6-Adressen/Präfixe, EUI-64-Autokonfiguration und Neighbor Discovery (NDP) sicher anwenden.',
    'Layer 4 als erste Ende-zu-Ende-Schicht verstehen: Ports, Sockets, TCP (Header, 3-Wege-Handshake, Phantom Byte, Seq/Ack, FIN, Slow Start) und UDP vergleichen.',
  ],
  labId: 'network-stack',
  labTitle: 'Netzwerk-Stack-, IPv4/IPv6- & TCP-Labor',
  labDescription:
    'Verfolge die Paketkapselung durch alle OSI-Schichten, berechne Satelliten-Latenz, teste IPv4-CIDR & ARP, erzeuge IPv6/EUI-64/Solicited-Node-Adressen und spiele den TCP 3-Wege-Handshake Schritt für Schritt durch.',
  lessons: [
    {
      id: 'ch5-motivation-klassifikation',
      chapterId: 'ch5-netze',
      number: '5.1',
      title: 'Motivation und Klassifikation von Rechnernetzen',
      subtitle: 'Autonome Rechner, Abgrenzung zu verteilten Systemen, Ziele, Punkt-zu-Punkt vs. Broadcast & P2P/Client-Server',
      readingTimeMin: 6,
      tags: ['Rechnernetz', 'Verteiltes System', 'Broadcast', 'Punkt-zu-Punkt', 'P2P', 'Client-Server'],
      summary:
        'Ein Rechnernetz verbindet mehrere autonome Computer so miteinander, dass die Verteilung für Nutzer und Anwendungen sichtbar bleibt. Netze lassen sich technisch nach der Art des Übertragungskanals und logisch nach der Rollenverteilung zwischen den Teilnehmern einordnen.',
      sections: [
        {
          id: 'ch5-1-definition',
          heading: '1. Was ist ein Rechnernetz — und was ein verteiltes System?',
          blocks: [
            {
              type: 'paragraph',
              text: 'Unter einem **Rechnernetz** versteht man mehrere **miteinander verbundene, autonome Computer**. **Verbunden** bedeutet, dass Kommunikation möglich ist (ein physisches Kabel ist nicht zwingend nötig — Funk oder Glasfaser genügen). **Autonom** bedeutet, dass die Rechner eigenständig und unabhängig arbeiten: Es besteht keine hierarchische Steuerungsbeziehung, bei der ein Rechner den anderen direkt kommandiert.',
            },
            {
              type: 'callout',
              variant: 'comparison',
              title: 'Abgrenzung: Rechnernetz vs. Verteiltes System',
              body: 'In einem **Rechnernetz** ist die Vernetzung und Verteilung ausdrücklich **sichtbar** (man adressiert gezielt entfernte Hosts oder Dienste). In einem **verteilten System** hingegen wird die Verteilung durch eine **Middleware** verborgen — für den Benutzer wirkt das Gesamtsystem transparent wie ein einziger Rechner.',
            },
            {
              type: 'table',
              title: 'Zweck und Ziele von Rechnernetzen',
              headers: ['Ziel', 'Bedeutung und Beispiele'],
              rows: [
                ['**Kommunikation**', 'Austausch von Nachrichten zwischen Menschen und Programmen (E-Mail, Web, Telefonie)'],
                ['**Leistungsverbund**', 'Die kombinierte Gesamtleistung vieler gekoppelter Rechner steht zur Verfügung'],
                ['**Erhöhte Zuverlässigkeit**', 'Ausweichmöglichkeiten auf andere Rechner bei Hardware-Ausfall oder Wartung'],
                ['**Dienstleistungsangebot**', 'Zentrale Server-Dienste stehen allen autorisierten Clients im Netz bereit'],
                ['**Kostenersparnis**', 'Gemeinsame Nutzung teurer Geräte, Drucker oder Speicherressourcen'],
              ],
            },
          ],
        },
        {
          id: 'ch5-1-klassifikation',
          heading: '2. Klassifikation nach Übertragungstechnik & logischem Bezug',
          blocks: [
            {
              type: 'comparison',
              leftTitle: 'Übertragungstechnik: Punkt-zu-Punkt',
              leftPoints: [
                'Dedizierte Übertragungskanäle verbinden jeweils Rechnerpaare.',
                'Nachrichten laufen meist über **Vermittlungsstationen (Router)**.',
                'Erfordert Verfahren zur **Wegfindung (Routing)**.',
              ],
              rightTitle: 'Übertragungstechnik: Broadcast-Netze',
              rightPoints: [
                'Alle Stationen teilen sich **einen einzigen Übertragungskanal**.',
                'Erfordert Protokolle zur **Medienzugriffskontrolle** (wer darf wann senden?).',
                'Unterstützt nativ **Broadcasting** (an alle) und **Multicasting** (an eine Gruppe).',
              ],
            },
            {
              type: 'bullets',
              title: 'Klassifikation nach logischem Bezug der Teilnehmer',
              items: [
                '**Peer-to-Peer (P2P):** Vollständige Gleichberechtigung aller beteiligten Rechner ohne feste Sonderrollen.',
                '**Client-Server:** Clients fordern Dienste an; spezialisierte Server bieten diese Dienste an und bearbeiten Anfragen.',
                '**Hybride Modelle:** Kombinieren beide Ansätze — z. B. ein zentraler Login-/Koordinationsserver oder Supernodes zum Auffinden von Peers, danach direkte P2P-Kommunikation.',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Ein Rechnernetz besteht aus verbundenen, autonomen Computern ohne hierarchische Steuerung.',
        'Im Rechnernetz ist die Verteilung sichtbar; im verteilten System verbirgt sie eine Middleware (Transparenz).',
        'Zentrale Ziele sind Kommunikation, Leistungsverbund, erhöhte Zuverlässigkeit, Dienstleistungsangebot und Kostenersparnis.',
        'Nach Übertragungstechnik unterscheidet man Punkt-zu-Punkt-Netze (Routing) und Broadcast-Netze (geteilter Kanal, Zugriffskontrolle).',
        'Nach logischem Bezug unterscheidet man Peer-to-Peer (gleichberechtigt), Client-Server (Anbieter/Nutzer) und hybride Modelle.',
      ],
      relatedLessonIds: ['ch5-netz-kenngroessen', 'ch5-osi-schichtenmodell'],
      quiz: [
        {
          id: 'q-ch5-1-distributed',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-motivation-klassifikation',
          type: 'single-choice',
          question: 'Worin liegt der wesentliche Unterschied zwischen einem Rechnernetz und einem verteilten System?',
          options: [
            'Ein Rechnernetz funktioniert nur per WLAN, ein verteiltes System nur per Kabel.',
            'Im Rechnernetz ist die Verteilung sichtbar; im verteilten System verbirgt eine Middleware die Verteilung vor dem Nutzer.',
            'Im Rechnernetz gibt es immer nur genau zwei Rechner.',
            'Ein verteiltes System darf keine Server enthalten.',
          ],
          correctIndex: 1,
          explanation:
            'In einem Rechnernetz weiß der Nutzer/die Anwendung von den getrennten Maschinen; ein verteiltes System abstrahiert mittels Middleware, sodass das Netz wie ein System wirkt.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-1-broadcast',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-motivation-klassifikation',
          type: 'single-choice',
          question:
            'Welche Herausforderung tritt typischerweise bei Broadcast-Netzen, nicht aber bei reinen Punkt-zu-Punkt-Leitungen auf?',
          options: [
            'Sie benötigen Protokolle zur Zugriffskontrolle auf das gemeinsam genutzte Medium.',
            'Sie können grundsätzlich keine Nachrichten an mehr als einen Empfänger senden.',
            'Sie besitzen keinerlei physikalische Übertragungsrate.',
            'Sie erfordern zwingend ein Client-Server-Modell.',
          ],
          correctIndex: 0,
          explanation:
            'Da sich bei Broadcast-Netzen alle Teilnehmer einen gemeinsamen Kanal teilen, muss die Medienzugriffskontrolle regeln, wer wann senden darf.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-1-hybrid',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-motivation-klassifikation',
          type: 'single-choice',
          question:
            'Wie arbeitet ein hybrides Netzmodell (Kombination aus Client-Server und Peer-to-Peer) typischerweise?',
          options: [
            'Alle Daten fließen dauerhaft über den zentralen Login-Server.',
            'Ein zentraler Server bzw. Supernodes helfen beim Finden von Peers, die eigentliche Kommunikation läuft danach direkt per P2P.',
            'Es nutzt ausschließlich leitungsvermittelte Telefonleitungen.',
            'Jeder Client darf nur genau ein Bit pro Sekunde senden.',
          ],
          correctIndex: 1,
          explanation:
            'Hybride Modelle verbinden zentrale Koordination (z. B. Login/Discovery) mit direktem Peer-to-Peer-Datenaustausch.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch5-netz-kenngroessen',
      chapterId: 'ch5-netze',
      number: '5.2',
      title: 'Kenngrößen von Netzen',
      subtitle: 'Bandbreite (Hz) vs. Signalfrequenz (Baud) vs. Datenrate (Bit/s), Synchronisation, Latenz, RTT & DSL',
      readingTimeMin: 8,
      tags: ['Bandbreite', 'Baud', 'Datenrate', 'Manchester', 'Latenz', 'RTT', 'Durchsatz', 'DSL'],
      summary:
        'Wer Netzwerkleistung bewertet, darf Frequenzbandbreite, Signaländerungsrate und Datenrate nicht verwechseln. Zusätzlich bestimmen Synchronisation, Codierung, reale Ausbreitungsgeschwindigkeit (Latenz/RTT) und physische Leitungsdämpfung (z. B. DSL mit Vectoring), wie schnell Daten wirklich ankommen.',
      sections: [
        {
          id: 'ch5-2-kenngroessen',
          heading: '1. Bandbreite, Signalfrequenz und Datenrate',
          blocks: [
            {
              type: 'table',
              title: 'Drei zentrale Begriffe sauber getrennt',
              headers: ['Kenngröße', 'Einheit', 'Bedeutung'],
              rows: [
                [
                  '**Bandbreite**',
                  '**Hertz (`Hz`)**',
                  'Breite des Frequenzbereichs (Frequenzdifferenz), den ein Medium ohne signifikante Verluste übertragen kann.',
                ],
                [
                  '**Signalfrequenz (Schrittgeschwindigkeit)**',
                  '**Baud**',
                  'Wie oft sich der physikalische Signalwert (Amplitude, Frequenz, Phase) pro Sekunde ändert.',
                ],
                [
                  '**Datenrate (Übertragungsgeschwindigkeit)**',
                  '**Bit/s (`bps`)**',
                  'Wie viele Informationsbits pro Sekunde übertragen werden (kann bei mehrstufiger Codierung > Baud sein).',
                ],
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: Bandbreite (Hz) ≠ Datenrate (Bit/s) ≠ Durchsatz',
              body: 'Im Alltag wird „Bandbreite“ oft synonym zu „Datenrate in MBit/s“ verwendet. Physikalisch und in der Prüfung bezeichnet **Bandbreite** jedoch eine Frequenzspanne in **Hz**, **Signalfrequenz** Signalwechsel in **Baud**, **Datenrate** die Brutto-Bitrate in **Bit/s** und **Durchsatz** die in der Praxis tatsächlich gemessene Netto-Übertragungsrate (z. B. beim File-Transfer).',
            },
          ],
        },
        {
          id: 'ch5-2-sync-codierung',
          heading: '2. Synchronisation und Leitungscodierung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Weichen die internen Takte von Sender und Empfänger auch nur minimal voneinander ab, droht bei langen Folgen identischer Bits (etwa einer Million Nullen hintereinander) ein **Taktverlust**: Der Empfänger zählt beispielsweise 999.999 oder 1.000.001 Nullen. Die Lösung besteht darin, genügend häufig **Flankenwechsel** im Signal zu erzwingen.',
            },
            {
              type: 'bullets',
              title: 'Ziele und Beispiele der Codierung',
              items: [
                '**Codierung** legt fest, welche Signaländerung bzw. welcher Signalzustand welches Bit repräsentiert.',
                '**Manchester-Codierung:** Jedes Bit erzwingt genau in der Bitmitte einen Flankenwechsel (`0` = Übergang tief → hoch, `1` = Übergang hoch → tief). Sehr taktsicher, benötigt aber doppelte Signalfrequenz (50 % Codier-Overhead).',
                '**Effiziente Blockcodes (z. B. `64b/66b` bei 10-Gigabit-Ethernet):** Erzwingen häufige Signalwechsel bei extrem geringem Overhead (`2` Zusatzbits pro `64` Nutzbits) und verringern magnetische Induktion/Übersprechen auf Nachbaradern.',
              ],
            },
          ],
        },
        {
          id: 'ch5-2-latenz-rtt-dsl',
          heading: '3. Durchsatz, Latenz, RTT und Praxisbeispiel DSL',
          blocks: [
            {
              type: 'bullets',
              title: 'Laufzeit- und Durchsatzmetriken',
              items: [
                '**Durchsatz:** Die real am Endgerät nutzbare Datenrate in der Praxis (beeinflusst durch Protokoll-Overhead, Paketverluste, Staus).',
                '**Latenz:** Zeitliche Verzögerung, bis ein Signal bzw. Datenpaket beim Empfänger eintrifft (bestimmt durch Ausbreitungsgeschwindigkeit im Medium und Zwischenstationen).',
                '**Round Trip Time (RTT):** Dauer einer vollständigen Kommunikationsrunde vom Absenden einer Nachricht bis zum Eintreffen der Antwort (`≈ 2 · einfache Laufzeit` bei symmetrischem Hin- und Rückweg).',
              ],
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Vorlesungs- & Übungsbeispiel: Geostationärer Satellit (40.000 km)',
              body: 'Bei einem geostationären Satelliten in `h = 40.000 km` Höhe legt das Funksignal den Weg Erde → Satellit → Erde zurück (`s = 2 · 40.000 km = 80.000.000 m`). Bei Lichtgeschwindigkeit `c = 3 · 10^8 m/s` beträgt die minimale Signallaufzeit bereits `t = s / c = 80.000.000 m / (3 · 10^8 m/s) ≈ 0,267 s = 267 ms` — eine komplette RTT (Anfrage + Antwort) liegt damit bei über `533 ms`!',
            },
            {
              type: 'paragraph',
              text: '**Praxisbeispiel DSL (Digital Subscriber Line):** DSL überträgt Daten über einfache verdrillte Kupferkabel (Twisted Pair). Leitungslänge und Aderquerschnitt bestimmen die Dämpfung und damit die maximal nutzbare Signalfrequenz (z. B. bis `30 MHz`). Um höhere Datenraten zu erreichen, verlegt man Glasfaser oft bis zum grauen Straßenverteiler (**FTTC** — Fiber to the Curb / Outdoor-DSLAM), sodass nur die letzten Meter über Kupfer laufen. Störungen durch elektromagnetisches Übersprechen in benachbarten Kabelbündeln werden durch **Vectoring** aktiv herausgerechnet.',
            },
            {
              type: 'lab',
              labId: 'network-stack',
              initialTab: 'metrics',
              title: 'Latenz-, Bandbreiten- & Durchsatz-Rechner im Labor',
              intro:
                'Lade im Labor die Vorlesungs-Presets (Satellit `267 ms`, `30 TB` über `100 MBit/s` vs. `72 h`-Paketdienst) oder verändere Datenmenge, Datenrate und Kabellänge frei.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Bandbreite (Hz) ≠ Signalfrequenz (Baud) ≠ Datenrate (Bit/s); Durchsatz ist die real gemessene Netto-Rate.',
        'Synchronisation erfordert regelmäßige Flankenwechsel, damit lange 0-/1-Folgen nicht falsch gezählt werden.',
        'Codierungen wie Manchester (tief→hoch = 0, hoch→tief = 1) oder 64b/66b verbinden Taktrückgewinnung mit unterschiedlichem Overhead.',
        'Latenz ist die einfache Verzögerung bis zum Empfänger; RTT die Dauer für Hin- und Rückweg.',
        'Bei DSL begrenzen Dämpfung und Kupferlänge die Frequenz; FTTC verkürzt den Kupferweg bis zum DSLAM und Vectoring kompensiert Übersprechen.',
      ],
      relatedLessonIds: ['ch5-layer1', 'ch5-motivation-klassifikation'],
      quiz: [
        {
          id: 'q-ch5-2-satellit',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-netz-kenngroessen',
          type: 'single-choice',
          question:
            'Ein Signal läuft über einen geostationären Satelliten (`h = 40.000 km`, Hinweg zum Satelliten + Rückweg zur Bodenstation, Lichtgeschwindigkeit `c = 3 · 10^8 m/s`). Wie groß ist die minimale einfache Signalverzögerung?',
          options: ['ca. 133 ms', 'ca. 267 ms', 'ca. 533 ms', 'ca. 26,7 ms'],
          correctIndex: 1,
          explanation:
            'Gesamtstrecke s = 2 · 40.000 km = 80.000.000 m. Damit gilt t = s / c = 80.000.000 / 300.000.000 s ≈ 0,267 s = 267 ms.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-2-30tb',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-netz-kenngroessen',
          type: 'single-choice',
          question:
            'Wie lange dauert die Übertragung von `3 TB` (`3 · 10^12 Byte = 2,4 · 10^13 Bit`) über eine `100 MBit/s`-Leitung (`10^8 Bit/s`)?',
          options: ['ca. 6,67 Stunden', 'ca. 24,0 Stunden', 'ca. 66,67 Stunden', 'ca. 240 Stunden'],
          correctIndex: 2,
          explanation:
            'Datenmenge = 2,4 · 10^13 Bit, Datenrate = 10^8 Bit/s. Daraus folgt t = 2,4 · 10^13 / 10^8 = 240.000 s, und 240.000 s / 3.600 s/h ≈ 66,67 Stunden.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-2-sync',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-netz-kenngroessen',
          type: 'single-choice',
          question:
            'Warum setzen Leitungscodierungen wie Manchester-Codierung oder `64b/66b` gezielt Flankenwechsel ein?',
          options: [
            'Um Daten verlustbehaftet zu komprimieren',
            'Damit Sender und Empfänger synchron bleiben und lange Folgen gleicher Bits nicht falsch gezählt werden',
            'Um IPv4-Adressen automatisch in MAC-Adressen umzuwandeln',
            'Um die Lichtgeschwindigkeit im Glasfaserkabel zu verdoppeln',
          ],
          correctIndex: 1,
          explanation:
            'Ohne regelmäßige Pegelwechsel driften die Takte von Sender und Empfänger auseinander, sodass lange 0- oder 1-Ketten verzählt werden.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-2-dsl-vectoring',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-netz-kenngroessen',
          type: 'single-choice',
          question: 'Welche Aufgabe übernimmt **Vectoring** bei modernen DSL-Anschlüssen?',
          options: [
            'Es wandelt Ethernet-Frames in UDP-Datagramme um.',
            'Es rechnet elektromagnetische Störungen (Übersprechen) zwischen benachbarten Kupferadern im Kabelbündel heraus.',
            'Es ersetzt das gesamte Kupferkabel durch WLAN.',
            'Es erhöht die maximale Länge einer IPv4-Adresse auf 128 Bit.',
          ],
          correctIndex: 1,
          explanation:
            'Durch Vectoring im Outdoor-DSLAM werden gegenseitige Störungen (Crosstalk/Übersprechen) zwischen benachbarten Doppeladern aktiv kompensiert.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch5-osi-schichtenmodell',
      chapterId: 'ch5-netze',
      number: '5.3',
      title: 'Schichtenarchitektur und ISO/OSI-Referenzmodell',
      subtitle: 'Dienste & Protokolle, logische vs. physische Kommunikation, Kapselung und OSI (7) vs. TCP/IP (4)',
      readingTimeMin: 8,
      tags: ['OSI', 'Schichtenmodell', 'Protokollstack', 'Kapselung', 'TCP/IP'],
      summary:
        'Globale Rechnernetze sind zu komplex für einen einzigen monolithischen Entwurf. Deshalb teilt man die Kommunikation in unabhängige Schichten auf: Jede Schicht kommuniziert logisch per Protokoll mit derselben Schicht der Gegenseite, reicht die Daten physisch jedoch über Kapselung Schritt für Schritt nach unten.',
      sections: [
        {
          id: 'ch5-3-prinzip',
          heading: '1. Prinzip der Schichtenarchitektur & Kommunikation',
          blocks: [
            {
              type: 'paragraph',
              text: 'In einer **Schichtenarchitektur** erbringt jede Schicht `i` der direkt darüberliegenden Schicht `i + 1` über eine definierte Schnittstelle (**Interface**) **Dienste** — ohne dass Schicht `i + 1` die internen Details kennen muss. Gleichzeitig kommuniziert Schicht `i` logisch mit genau der **gleichen Schicht `i`** auf dem Zielrechner über ein gemeinsames **Protokoll**. Die Gesamtheit aller Protokolle über die Schichten hinweg bildet den **Protokollstack**.',
            },
            {
              type: 'diagram',
              title: 'Logische Kommunikation (horizontal) vs. Physische Kommunikation (vertikal)',
              ascii: `Rechner A                                         Rechner B
┌──────────────────┐  ── Protokoll L7 ──▶  ┌──────────────────┐
│ L7 Application   │                       │ L7 Application   │
└────────┬─────────┘                       └────────▲─────────┘
         │ Schnittstelle                            │
┌────────▼─────────┐  ── Protokoll L4 ──▶  ┌────────┴─────────┐
│ L4 Transport     │                       │ L4 Transport     │
└────────┬─────────┘                       └────────▲─────────┘
         │ (Kapselung: Header voranstellen)         │ (Entkapselung)
┌────────▼─────────┐                       ┌────────┴─────────┐
│ L1 Physical      │═════ Medium (Bits) ══▶│ L1 Physical      │
└──────────────────┘                       └──────────────────┘`,
              caption:
                'Schichten dürfen im Protokollstack nicht übersprungen werden: Physisch wandern die Daten beim Sender hinab bis Layer 1 und beim Empfänger wieder hinauf.',
            },
            {
              type: 'bullets',
              title: 'Zentrale Entwurfskriterien für Schichtenmodelle',
              items: [
                '**Zuverlässigkeit:** Fehlererkennung und bei Bedarf Fehlerkorrektur bzw. Neuübertragung.',
                '**Wegfindung (Routing):** Navigation über Zwischenstationen durch verschiedene Teilnetze.',
                '**Erweiterbarkeit:** Verbergen von Implementierungsdetails mittels sauberer Adressierungsschemata.',
                '**Ressourcenzuweisung:** Überlastvermeidung und Quality of Service (QoS).',
                '**Sicherheit:** Vertraulichkeit, Integrität, Authentizität und Verfügbarkeit.',
              ],
            },
          ],
        },
        {
          id: 'ch5-3-osi-vs-tcpip',
          heading: '2. Die 7 Layer des ISO/OSI-Modells vs. TCP/IP-Stack (4 Schichten)',
          blocks: [
            {
              type: 'table',
              title: 'Zuordnung: ISO/OSI-Referenzmodell (7 Schichten) vs. IP-Stack (4 Schichten)',
              headers: ['OSI-Layer', 'OSI-Name', 'Kernaufgaben & typische Protokolle', 'Entsprechung im IP-Stack'],
              rows: [
                ['**Layer 7**', '**Application** (Anwendung)', 'Anwendungsprotokolle für Programme (`HTTP`, `SMTP`, `IMAP`, `FTP`, `DNS`)', '**Anwendungsschicht** (fasst L5–L7 zusammen)'],
                ['**Layer 6**', '**Presentation** (Darstellung)', 'Syntax/Semantik, Zeichencodierung (ASCII, Unicode), komplexe Datenstrukturen', '**Anwendungsschicht**'],
                ['**Layer 5**', '**Session** (Sitzung)', 'Sitzungsaufbau, Dialogsteuerung, Synchronisationspunkte (Wiederaufsetzen)', '**Anwendungsschicht**'],
                ['**Layer 4**', '**Transport**', 'Prozess-zu-Prozess-Übertragung, Verbindungsauf/-abbau, Segmentierung & Zuverlässigkeit (`TCP`, `UDP`)', '**Transportschicht**'],
                ['**Layer 3**', '**Network** (Vermittlung)', 'Logische Host-Adressierung (`IPv4`/`IPv6`), Wegfindung (Routing) über Netze hinweg, Überlast/QoS', '**Internetschicht**'],
                ['**Layer 2**', '**Data Link** (Sicherung)', 'Bits in **Frames** gruppieren, MAC-Adressen, Medienzugriff, Fehlererkennung (CRC)', '**Netzzugangsschicht**'],
                ['**Layer 1**', '**Physical** (Bitübertragung)', 'Rohe Bits übertragen, Signalart, Leitungscodierung, Simplex/Duplex, Stecker & Timing', '**Netzzugangsschicht**'],
              ],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Warum nutzt die Praxis den 4-schichtigen IP-Stack statt strengem OSI?',
              body: 'Das 7-schichtige **ISO/OSI-Modell** ist ein präzises theoretisches Referenz- und Lehrmodell. Der **IP-Stack (TCP/IP)** fasst die oberen drei Schichten (Session, Presentation, Application) zu einer einzigen **Anwendungsschicht** sowie Layer 1–2 zur **Netzzugangsschicht** zusammen — schlanker, praxisnah an realen Internet-Protokollen orientiert und auf funktionierende Interoperabilität optimiert. (Scherzhaft spricht man beim menschlichen Benutzer von „Layer 8“.)',
            },
            {
              type: 'lab',
              labId: 'network-stack',
              initialTab: 'osi',
              title: 'Kapselungs-Tracer & OSI vs. TCP/IP im Labor',
              intro:
                'Schicke eine Nachricht Schritt für Schritt von Layer 7 bis Layer 1 hinunter und beobachte, wie TCP-, IP- und MAC-Header samt FCS-Trailer um die Nutzdaten wachsen.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Jede Schicht bietet der darüberliegenden Dienste und kommuniziert logisch per Protokoll mit derselben Schicht der Gegenstation.',
        'Physisch werden Daten beim Senden Schicht für Schicht gekapselt nach unten gereicht und beim Empfänger wieder entkapselt.',
        'ISO/OSI besitzt 7 Schichten: Physical (1), Data Link (2), Network (3), Transport (4), Session (5), Presentation (6), Application (7).',
        'Der IP-Stack (TCP/IP) besitzt 4 Schichten und fasst Session, Presentation und Application zur Anwendungsschicht sowie L1–L2 zum Netzzugang zusammen.',
        'Layer 4 verbindet Prozesse (TCP/UDP), Layer 3 routet zwischen Netzen (IP), Layer 2 sichert Frames im lokalen Netz (MAC).',
      ],
      relatedLessonIds: ['ch5-layer1', 'ch5-layer2', 'ch5-layer3'],
      quiz: [
        {
          id: 'q-ch5-3-osi-layers',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-osi-schichtenmodell',
          type: 'single-choice',
          question:
            'Welche Schicht des ISO/OSI-Modells ist für die **Prozess-zu-Prozess**-Übertragung, das Zerlegen langer Nachrichten und ggf. Neuübertragung verlorener Segmente zuständig?',
          options: [
            'Layer 2 (Data Link)',
            'Layer 3 (Network)',
            'Layer 4 (Transport)',
            'Layer 6 (Presentation)',
          ],
          correctIndex: 2,
          explanation:
            'Layer 4 (Transport Layer, z. B. TCP/UDP) liefert Daten von Prozess zu Prozess, segmentiert große Nachrichten und sorgt bei TCP für Zuverlässigkeit.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-3-ip-stack',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-osi-schichtenmodell',
          type: 'single-choice',
          question:
            'Welche drei OSI-Schichten werden im 4-schichtigen TCP/IP-Stack zu einer einzigen Anwendungsschicht zusammengefasst?',
          options: [
            'Layer 1, 2 und 3',
            'Layer 3, 4 und 5',
            'Layer 5 (Session), Layer 6 (Presentation) und Layer 7 (Application)',
            'Layer 2, 4 und 7',
          ],
          correctIndex: 2,
          explanation:
            'Im TCP/IP-Stack bilden die oberen drei OSI-Schichten (Sitzung, Darstellung, Anwendung) gemeinsam die Anwendungsschicht.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-3-encap',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-osi-schichtenmodell',
          type: 'single-choice',
          question:
            'Wie verläuft der physische Datenfluss auf Senderseite beim Versenden einer HTTP-Anfrage durch die Schichten?',
          options: [
            'Von Layer 7 direkt zu Layer 1 unter Überspringen der Zwischenschichten',
            'Von Layer 7 schrittweise über Layer 6, 5, 4, 3, 2 bis Layer 1, wobei jede Schicht eigene Kontrollinformationen (Header) hinzufügt',
            'Von Layer 1 aufwärts nach Layer 7',
            'Ausschließlich innerhalb von Layer 3',
          ],
          correctIndex: 1,
          explanation:
            'Schichten können im Protokollstack nicht übersprungen werden: Beim Sender kapselt jede Schicht die Daten der darüberliegenden Schicht und reicht sie nach unten weiter.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch5-layer1',
      chapterId: 'ch5-netze',
      number: '5.4',
      title: 'Layer 1 – Physical Layer & Übertragungsmedien',
      subtitle: 'Übertragung roher Bits, Koaxialkabel, Twisted Pair (CAT), Glasfaser, WLAN (802.11) und AM/FM-Modulation',
      readingTimeMin: 7,
      tags: ['Layer 1', 'Koaxial', 'Twisted Pair', 'Glasfaser', 'WLAN', 'Modulation', 'Modem'],
      summary:
        'Der Physical Layer bildet das Fundament jedes Netzes: Er überträgt rohe Bits über elektrische, optische oder Funkkanäle. Je nach Anwendungsfall kommen Koaxialkabel, Twisted-Pair-Kupferkabel, Glasfasern oder WLAN zum Einsatz — ergänzt um Modulation von Trägersignalen.',
      sections: [
        {
          id: 'ch5-4-aufgaben',
          heading: '1. Aufgaben von Layer 1 (Bitübertragungsschicht)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Layer 1 kennt noch keine Pakete, Adressen oder Prüfsummen — seine einzige Aufgabe ist das **Senden roher Bits** über einen physikalischen Kommunikationskanal. Dazu definiert er:',
            },
            {
              type: 'bullets',
              items: [
                '**Signalart:** elektrisch (Spannung/Strom), optisch (Lichtimpulse) oder elektromagnetisch (Funkwellen).',
                '**Leitungscodierung:** eindeutige Festlegung, welches Signalmuster einer `0` und welches einer `1` entspricht.',
                '**Übertragungsrichtung:** Simplex (nur eine Richtung), Halbduplex (abwechselnd) oder Vollduplex (gleichzeitig in beide Richtungen).',
                '**Mechanische, elektrische und zeitliche Eigenschaften:** z. B. Steckertypen (`RJ45`, `GG45`), Spannungspegel und Bitdauer (Timing).',
              ],
            },
          ],
        },
        {
          id: 'ch5-4-medien',
          heading: '2. Übertragungsmedien im Überblick',
          blocks: [
            {
              type: 'table',
              title: 'Kabelgebundene und drahtlose Medien auf Layer 1',
              headers: ['Medium', 'Aufbau / Prinzip', 'Typische Kennwerte & Einsatz'],
              rows: [
                [
                  '**Kupferkoaxialkabel**',
                  'Dicker Innenleiter, Isolierung, Schirmung/Ummantelung',
                  'Hochfrequente Signale bis `1 GHz` auf mehreren Kanälen, Reichweite mehrere Kilometer, gute Schirmung; teuer, großer Biegeradius (z. B. Kabelfernsehen).',
                ],
                [
                  '**Twisted Pair (TP)**',
                  'Paarweise verdrillte isolierte Kupferadern (meist `4` Paare), Schirmung z. B. `S/STP`',
                  'Geringer Biegeradius, Standard für Telefon & Ethernet (`RJ45` bis 1 GBit/s, `GG45` > 1 GBit/s). **CAT 5/5e:** bis `100 MBit/s` (100 MHz); **CAT 6/6A:** bis `10 GBit/s`; **CAT 7/8:** > `10 GBit/s`.',
                ],
                [
                  '**Lichtwellenleiter (Glasfaser)**',
                  'Lichtquelle (LED/Laser) → dünner Glasfaserkern + Mantel (Totalreflexion durch unterschiedlichen Brechungsindex) → Fotodiode',
                  'Datenraten `> 1 TBit/s`, sehr hohe Reichweite, Signalfrequenz `10^14 – 10^15 Hz`, kaum abhörbar; aufwendig zu verlegen und zu spleißen.',
                ],
                [
                  '**WLAN (IEEE 802.11)**',
                  'Elektromagnetische Funkwellen im geteilten **Broadcast-Medium**',
                  '`802.11g` (`54 MBit/s`, 2,4 GHz), `802.11n` (`> 100 MBit/s`, 2,4/5 GHz), `802.11ac` (`> 500 MBit/s`, 5 GHz), `802.11ax` (`> 1000 MBit/s`, 5/6 GHz). Herausforderungen: Medienzugriff, Sicherheit.',
                ],
              ],
            },
          ],
        },
        {
          id: 'ch5-4-modulation',
          heading: '3. Modulation & Modem',
          blocks: [
            {
              type: 'paragraph',
              text: 'Viele Übertragungsmedien (etwa Funkkanäle oder analoge Leitungen) transportieren kein reines Rechtecksignal direkt, sondern ein kontinuierliches **Trägersignal**. Abhängig vom digitalen Datensignal wird dieses Trägersignal gezielt verändert (**Modulation**):',
            },
            {
              type: 'bullets',
              items: [
                '**Amplitudenmodulation (AM):** Die Signalstärke (Amplitude) des Trägers codiert die Datenbits.',
                '**Frequenzmodulation (FM):** Die Frequenz des Trägers ändert sich abhängig vom Datensignal.',
                '**Mehrstufige Modulation:** Durch Kombination mehrerer Amplituden-, Frequenz- oder Phasenstufen lassen sich **mehr als 1 Bit pro Abtastschritt** (Baud) übertragen — genau deshalb ist die Datenrate (Bit/s) oft größer als die Signalfrequenz (Baud).',
                '**Modem (Modulator / Demodulator):** Gerät am Leitungsübergang, das beim Senden moduliert und beim Empfänger wieder in Bits demoduliert.',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Layer 1 überträgt rohe Bits und definiert Signalart, Codierung, Übertragungsrichtung sowie Stecker und Timing.',
        'Twisted Pair ist Standard im LAN (CAT 5/5e bis 100 MBit/s, CAT 6/6A bis 10 GBit/s, CAT 7/8 darüber); RJ45 bzw. GG45.',
        'Glasfaser nutzt Totalreflexion zwischen Kern und Mantel (LED/Laser -> Fotodiode) für > 1 TBit/s und große Distanzen.',
        'WLAN (IEEE 802.11g/n/ac/ax) funkt auf einem offenen Broadcast-Medium mit besonderen Anforderungen an Zugriffskontrolle und Sicherheit.',
        'Modulation (AM, FM) prägt Daten auf ein Trägersignal auf; ein Modem moduliert und demoduliert.',
      ],
      relatedLessonIds: ['ch5-netz-kenngroessen', 'ch5-layer2', 'ch5-osi-schichtenmodell'],
      quiz: [
        {
          id: 'q-ch5-4-tp-cat',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer1',
          type: 'single-choice',
          question:
            'Welche Twisted-Pair-Kabelkategorie wird in der Vorlesung typischerweise für Datenraten bis **10 GBit/s** (bei geeigneter Installation) angegeben?',
          options: ['CAT 3', 'CAT 5', 'CAT 6 / CAT 6A', 'RG-58 Koaxialkabel'],
          correctIndex: 2,
          explanation:
            'CAT 5/5e deckt klassisch bis 100 MBit/s (100 MHz) ab, CAT 6/6A bis 10 GBit/s und CAT 7/8 darüber (mit speziellen Steckern wie GG45).',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-4-fiber',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer1',
          type: 'single-choice',
          question: 'Auf welchem physikalischen Prinzip beruht die Lichtleitung innerhalb einer Glasfaser?',
          options: [
            'Elektromagnetische Induktion zwischen verdrillten Kupferadern',
            'Reflexion des Lichtstrahls an der Grenze zwischen Kern und Mantel durch unterschiedliche Brechungsindizes',
            'Amplitudenmodulation eines elektrischen Gleichstroms',
            'CSMA/CD-Kollisionserkennung im Mantel',
          ],
          correctIndex: 1,
          explanation:
            'Kern und Mantel der Glasfaser besitzen unterschiedliche Brechungsindizes, sodass der Lichtstrahl im Inneren reflektiert wird.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-4-modem',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer1',
          type: 'single-choice',
          question:
            'Wie erreicht man mithilfe von Modulation, dass pro Signalwechsel (Baud) **mehr als 1 Bit** übertragen wird?',
          options: [
            'Indem man mehr als zwei diskrete Amplituden-, Frequenz- oder Phasenstufen verwendet',
            'Indem man auf das Trägersignal verzichtet und gar kein Taktsignal nutzt',
            'Indem man den Router durch einen Repeater ersetzt',
            'Indem man die Netzmaske verkürzt',
          ],
          correctIndex: 0,
          explanation:
            'Werden z. B. 4 oder 16 unterscheidbare Amplituden-/Frequenzzustände genutzt, repräsentiert ein einziger Signalschritt 2 bzw. 4 Bit.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch5-layer2',
      chapterId: 'ch5-netze',
      number: '5.5',
      title: 'Layer 2 – Sicherungsschicht, MAC und LLC',
      subtitle: 'Frames & Bit-Stuffing, Leitungs- vs. Paketvermittlung, CSMA/CD & CSMA/CA, Ethernet/WLAN, CRC/Hamming & Switches',
      readingTimeMin: 11,
      tags: ['Layer 2', 'LLC', 'MAC', 'Frames', 'CSMA/CD', 'CSMA/CA', 'CRC', 'Hamming', 'Switch'],
      summary:
        'Layer 2 organisiert die Kommunikation zwischen Geräten im selben lokalen Netz: LLC bildet die Brücke zu Layer 3 und prüft Frames per CRC-32, während MAC Rahmengrenzen setzt, Hardware-Adressen vergibt und mit CSMA/CD bzw. CSMA/CA den Zugriff auf geteilte Medien regelt.',
      sections: [
        {
          id: 'ch5-5-llc-mac-vermittlung',
          heading: '1. LLC, MAC und Leitungs- vs. Paketvermittlung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Layer 2 (Data Link Layer / Sicherungsschicht) gliedert sich in zwei Teilschichten: Die obere **LLC** (Logical Link Control) bietet Layer 3 einen hardwareunabhängigen Netzzugang, verpackt Pakete in **Frames** und sichert sie mit einer **32-Bit-CRC-Prüfsumme**. Die untere **MAC** (Media Access Control) kümmert sich um hardwareabhängige Adressen (MAC-Adressen), Rahmengrenzen und den geregelten Zugriff aufs Übertragungsmedium.',
            },
            {
              type: 'comparison',
              leftTitle: 'Leitungsvermittlung (Circuit Switching)',
              leftPoints: [
                'Schaltet beim Verbindungsaufbau eine **dedizierte Leitung** exklusiv für diese Verbindung (klassisches Telefonnetz).',
                '**Vorteil:** Nach Aufbau schnelle Übertragung und garantierte Bandbreite.',
                '**Nachteil:** Aufbau komplex („Besetzt“ möglich); ungenutzte Kapazität bleibt blockiert.',
              ],
              rightTitle: 'Paketvermittlung (Packet Switching)',
              rightPoints: [
                'Datenstrom wird in **einzelne Pakete** zerteilt; jedes Paket sucht seinen Weg selbst (Internet).',
                '**Vorteil:** Kein Verbindungsaufbau nötig, Umwege bei Störungen, parallele Weiterleitung und gute Auslastung.',
                '**Nachteil:** Pakete können verloren gehen oder sich überholen; jedes Paket benötigt Zieladresse.',
              ],
            },
          ],
        },
        {
          id: 'ch5-5-framing-mac',
          heading: '2. Rahmengrenzen (Framing) & Medienzugriff (CSMA/CD vs. CSMA/CA)',
          blocks: [
            {
              type: 'bullets',
              title: 'Vier Verfahren zur Abgrenzung von Frames im Bitstrom',
              items: [
                '**Begrenzungslücke:** Eine definierte Sendepause trennt zwei Frames.',
                '**Längenfeld:** Ein Feld im Frame-Kopf nennt die exakte Zeichen-/Bytezahl.',
                '**Byte Stuffing:** Spezielles `FLAG`-Byte markiert Start und Ende; kommt `FLAG` in den Nutzdaten vor, wird es mit einem `ESC`-Byte maskiert.',
                '**Bit Stuffing:** Flag ist `01111110` (`0x7E`). Nach **fünf** aufeinanderfolgenden `1`-Bits in den Nutzdaten fügt der Sender automatisch ein `0`-Bit ein; der Empfänger entfernt dieses Zusatzbit wieder.',
              ],
            },
            {
              type: 'paragraph',
              text: 'Auf gemeinsam genutzten Medien regelt die MAC-Schicht den Sendezugriff entweder durch feste Aufteilung (**FDM** Frequenzen / **TDM** Zeitscheiben), zyklische Zuteilung (**Token** wandert reihum) oder durch **Zufallszugriff** (**CSMA/CD** bzw. **CSMA/CA**):',
            },
            {
              type: 'comparison',
              leftTitle: 'CSMA/CD (Kabel-Ethernet, geteiltes Medium)',
              leftPoints: [
                '1. Medium abhören (**Carrier Sense**); erst senden, wenn frei.',
                '2. Während des Sendens **weiter mithören** (**Collision Detection**).',
                '3. Bei Kollision abbrechen und **exponentiellen Backoff** warten (`k · Sendezeit von 512 B`, bei Kollision `m` ist `k ∈ {0, …, 2^m - 1}`, ab `m = 10` max. `1023`).',
                'Mindest-Sendezeit muss mindestens `2 · τ` (Hin- und Rücklaufzeit) betragen, daher Mindest-Ethernet-Frame `64 Byte`!',
                'Kollisionen normal bis ca. `70 %` Auslastung in einer **Kollisionsdomäne**.',
              ],
              rightTitle: 'CSMA/CA (WLAN / Funk)',
              rightPoints: [
                'WLAN-Karten können meist nicht gleichzeitig senden und empfangen; zudem droht das **Hidden-Station-Problem** (zwei Stationen hören einander nicht, aber den Access Point).',
                '1. Warten bis Medium frei, dann zufällige **Backoff-Zeit** abwarten (**Collision Avoidance**).',
                '2. Frame senden und auf **ACK** (Bestätigung) warten.',
                'Optional **RTS / CTS** (Request/Clear to Send): Reserviert das Medium rund um Sender und Access Point für die angekündigte Sendezeit.',
              ],
            },
          ],
        },
        {
          id: 'ch5-5-ethernet-fehler-komponenten',
          heading: '3. Ethernet/WLAN, Fehlererkennung (Parität, CRC, Hamming) & Netzkomponenten',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **Ethernet-Frame (IEEE 802.3)** beginnt mit einer **8-Byte-Präambel** zur Synchronisierung, gefolgt von **6-Byte-Ziel- und Absender-MAC-Adressen** (z. B. `00:15:c5:60:7c:8a`, erste 3 Byte Hersteller, letzte 3 Byte Karte; erstes Bit `0` = Unicast, `1` = Multicast/Gruppe; alle Bits `1` = Broadcast `ff:ff:ff:ff:ff:ff`). Zu kurze Frames werden per **Padding** auf mindestens **64 Byte** gebracht (Maximalgröße Ethernet `1518 Byte`, WLAN bis `2346 Byte`). Bekannte Standards reichen von `10BASE-T` (10 MBit/s), `100BASE-TX` (100 MBit/s) und `1000BASE-T/LX` (1 GBit/s Kupfer/Glasfaser) bis `10GBASE-T/SR` (10 GBit/s).',
            },
            {
              type: 'table',
              title: 'Fehlererkennung und -korrektur auf Layer 2',
              headers: ['Verfahren', 'Funktionsprinzip', 'Fähigkeit'],
              rows: [
                ['**Eindimensionale Parität**', '1 Prüfbit ergänzt Anzahl der `1`-Bits auf gerade Anzahl', 'Erkennt 1 Bitfehler; **2** Bitfehler heben sich auf (nicht erkannt).'],
                ['**Zweidimensionale Parität**', 'Matrix aus Zeilen- und Spaltenparitäten', 'Lokalisiert und **korrigiert** 1 Bitfehler am Schnittpunkt von Zeile/Spalte.'],
                ['**CRC (z. B. CRC-32)**', 'Polynomdivision (binär mit XOR) durch vereinbartes Generatorpolynom `G(x)`; Rest bildet Prüfsumme', 'Erkennt zuverlässig 1-Bit-, zwei isolierte 1-Bit- und ungerade Fehlerzahlen direkt in Hardware.'],
                ['**Hamming-Code / Distanz**', 'Kleinste Anzahl unterschiedlicher Bits zwischen zwei gültigen Codewörtern (`XOR` + `1`-Bits zählen); Prüfbits an Position `1, 2, 4, 8, …`', '**`d` Fehler erkennen:** Mindestdistanz `d + 1`. **`d` Fehler korrigieren:** Mindestdistanz `2d + 1`.'],
              ],
            },
            {
              type: 'table',
              title: 'Aktive Netzkomponenten von Layer 1 bis Layer 7',
              headers: ['Komponente', 'OSI-Layer', 'Aufgabe und Verhalten'],
              rows: [
                ['**Repeater**', 'Layer 1', 'Frischt elektrische/optische Signale auf (inkl. Störungen), um Dämpfung auszugleichen.'],
                ['**Hub**', 'Layer 1', 'Sternförmiger Verteiler für Bus-Ethernet; sendet jedes Signal blind an **alle** Ports (eine gemeinsame Kollisionsdomäne).'],
                ['**Bridge**', 'Layer 2', 'Empfängt ganze Frames, prüft Prüfsummen und leitet nur fehlerfreie Frames selektiv weiter (trennt Kollisionsdomänen).'],
                ['**Switch**', 'Layer 2', 'Multiport-Bridge: Lernt Absender-MAC → Port in einer Tabelle und sendet gezielt nur an den Zielport (Vollduplex ohne Kollisionen; Broadcast geht an alle).'],
                ['**Layer-3 / 4 / 4–7-Switch**', 'Layer 3–7', 'Kombiniert Switching mit IP-Routing (L3), TCP/UDP-Priorisierung (L4) oder URL-/Lastverteilung (L4–7).'],
              ],
            },
            {
              type: 'lab',
              labId: 'network-stack',
              initialTab: 'osi',
              title: 'MAC-Header, FCS-Trailer & Komponenten-Zuordnung im Labor',
              intro:
                'Sieh dir im OSI-Tracer an, an welcher Stelle Layer 2 den MAC-Header und die 32-Bit-CRC-Prüfsumme (FCS) um das IP-Paket legt und welche Geräte auf Layer 1, 2 und 3 arbeiten.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'LLC bietet Layer 3 hardwareunabhängigen Zugang (inkl. 32-Bit-CRC); MAC regelt Adressen, Rahmengrenzen und Medienzugriff.',
        'Bit Stuffing fügt nach fünf 1-Bits ein 0-Bit ein, damit das Flag 01111110 (0x7E) eindeutig bleibt.',
        'CSMA/CD erkennt Kollisionen während des Sendens (exponentieller Backoff); CSMA/CA im WLAN vermeidet sie vorab per Backoff, ACK und RTS/CTS (Hidden Station).',
        'Hamming-Distanz: d Fehler erkennen erfordert Mindestdistanz d + 1; d Fehler korrigieren erfordert 2d + 1.',
        'Repeater/Hub arbeiten auf Layer 1 (an alle Ports); Bridge und Switch arbeiten auf Layer 2 anhand gelernter MAC-Adressen und eliminieren Kollisionen pro Port.',
      ],
      relatedLessonIds: ['ch5-layer1', 'ch5-layer3', 'ch5-osi-schichtenmodell'],
      quiz: [
        {
          id: 'q-ch5-5-hamming',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer2',
          type: 'single-choice',
          question:
            'Ein gültiger Blockcode besitzt eine minimale **Hamming-Distanz von 5** (wie im Vorlesungsbeispiel). Wie viele Bitfehler lassen sich damit garantiert erkennen bzw. korrigieren?',
          options: [
            'Bis zu 5 Fehler erkennen, bis zu 3 Fehler korrigieren',
            'Bis zu 4 Fehler erkennen (`d + 1 = 5`), bis zu 2 Fehler korrigieren (`2d + 1 = 5`)',
            'Bis zu 2 Fehler erkennen, bis zu 4 Fehler korrigieren',
            'Nur genau 1 Fehler erkennen, keine Korrektur möglich',
          ],
          correctIndex: 1,
          explanation:
            'Erkennen: d + 1 <= 5 -> d = 4 Fehler. Korrigieren: 2d + 1 <= 5 -> d = 2 Fehler.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-5-csmaca',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer2',
          type: 'single-choice',
          question: 'Warum verwendet WLAN **CSMA/CA** (mit RTS/CTS) statt CSMA/CD?',
          options: [
            'Weil WLAN-Karten meist nicht gleichzeitig senden und empfangen können und beim Hidden-Station-Problem nicht alle Stationen einander hören.',
            'Weil im WLAN keine MAC-Adressen existieren.',
            'Weil WLAN ausschließlich Punkt-zu-Punkt-Kabel verwendet.',
            'Weil CSMA/CD nur für IPv6 definiert ist.',
          ],
          correctIndex: 0,
          explanation:
            'Auf Funkmedien ist gleichzeitiges Senden/Mithören technisch schwierig und versteckte Stationen (Hidden Stations) bleiben unhörbar — daher vermeidet CSMA/CA Kollisionen vorab.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-5-bitstuffing',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer2',
          type: 'single-choice',
          question:
            'Beim Bit Stuffing lautet das Rahmen-Flag `01111110`. Welche Bitfolge entsteht beim Sender aus den Nutzdaten `01111111`?',
          options: ['011111011', '011110111', '011111101', '101111111'],
          correctIndex: 0,
          explanation:
            'Nach fünf aufeinanderfolgenden 1-Bits in den Nutzdaten fügt der Sender genau eine 0 ein: aus `0 11111 11` wird `0 11111 0 11`.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-5-switch-hub',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer2',
          type: 'single-choice',
          question:
            'Wie unterscheidet sich ein Layer-2-Switch bei bekanntem Ziel von einem Hub?',
          options: [
            'Der Hub leitet Pakete nur nach IP-Adressen weiter, der Switch ignoriert MAC-Adressen.',
            'Der Hub sendet eingehende Signale an alle Ports (Layer 1), der Switch lernt MAC-Adressen pro Port und sendet gezielt nur an den passenden Zielport.',
            'Ein Switch erzeugt doppelt so viele Kollisionen wie ein Hub.',
            'Ein Hub arbeitet auf Layer 7 und terminiert HTTP-Verbindungen.',
          ],
          correctIndex: 1,
          explanation:
            'Ein Switch speichert in einer MAC-Tabelle, welche Absender-MAC an welchem Port hängt, und leitet bekannte Unicast-Frames gezielt weiter.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch5-layer3',
      chapterId: 'ch5-netze',
      number: '5.6',
      title: 'Layer 3 – Vermittlungsschicht, IPv4, ARP & Routing',
      subtitle: 'IPv4/CIDR-Subnetze, Paketheader & TTL, ARP-Auflösung im LAN, Longest Prefix Match, NAT, ICMP & ip-Befehle',
      readingTimeMin: 12,
      tags: ['Layer 3', 'IPv4', 'CIDR', 'ARP', 'Routing', 'NAT', 'ICMP', 'ip'],
      summary:
        'Während MAC-Adressen nur bis zum nächsten Nachbarn im selben lokalen Netz reichen, verbindet Layer 3 Teilnetze weltweit mithilfe logischer IP-Adressen. Router verpacken IP-Pakete von Hop zu Hop in neue Layer-2-Frames, ARP löst lokale MAC-Adressen auf und Longest Prefix Match entscheidet die Route.',
      sections: [
        {
          id: 'ch5-6-rolle-ipv4',
          heading: '1. Rolle von Layer 3, IPv4-Adressen & CIDR-Subnetze',
          blocks: [
            {
              type: 'paragraph',
              text: 'Layer 3 (Network Layer / Vermittlungsschicht) liefert **einheitliche logische Adressen** unabhängig von der Netzwerkkarte und sorgt für die **Wegfindung über mehrere Netze hinweg**. Das Internet Protocol (**IP**) arbeitet **verbindungslos**: Jedes Paket (Datagramm) wird unabhängig zugestellt, ohne vorherigen Verbindungsaufbau und ohne eingebaute Garantie für Ankunft oder Reihenfolge.',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Merksatz für die Klausur: IP-Zieladresse vs. MAC-Zieladresse',
              body: 'Bei einem Paket zu einem entfernten Server im Internet bleibt die **IP-Zieladresse** über alle Hops die Adresse des endgültigen Servers. Die **MAC-Zieladresse** im umschließenden Ethernet-Frame zeigt jedoch immer nur auf das nächste Gerät im **aktuellen lokalen Netz** (also zunächst auf das **Default Gateway / den Router**)!',
            },
            {
              type: 'paragraph',
              text: 'Eine **IPv4-Adresse** ist **32 Bit** lang und wird als vier Dezimalbytes (`0–255`) notiert, z. B. `141.71.31.220`. Eine **Netzmaske** bzw. **CIDR-Notation** (`/n`) trennt sie in **Netzanteil** (die vorderen `n` Bits, in der Maske als `1`) und **Hostanteil** (die übrigen `32 - n` Bits, in der Maske als `0`). Im Gegensatz zu den veralteten starren Netzklassen erlaubt CIDR jede beliebige Bitgrenze.',
            },
            {
              type: 'code',
              language: 'text',
              title: 'Subnetz-Rechnung: 100.200.66.10 mit Maske 255.255.192.0 (/18)',
              code: `IP-Adresse : 100.200. 66.10    -> 3. Oktett binär: 0100 0010 (66)
Netzmaske  : 255.255.192.0     -> /18 (8+8+2 Bits), 3. Oktett: 1100 0000 (192)
------------------------------------------------------------------------------
Netzadresse: IP AND Maske      -> 66 AND 192 = 64 -> 100.200.64.0  (Hostbits = 0)
Broadcast  : alle Hostbits = 1 -> 64 + 63 = 127   -> 100.200.127.255
Nutzbare Hosts: 100.200.64.1 bis 100.200.127.254  (2^14 - 2 = 16.382 Hosts)`,
              caption:
                'Zwei IPv4-Adressen mit derselben Maske liegen genau dann im selben Subnetz, wenn (IP AND Maske) identisch ist.',
            },
            {
              type: 'table',
              title: 'Private IPv4-Adressbereiche & NAT',
              headers: ['Privater Bereich', 'CIDR-Präfix', 'Ungefähre Anzahl Adressen'],
              rows: [
                ['`10.0.0.0 – 10.255.255.255`', '`10.0.0.0/8`', 'rund `16,8 Mio.` Adressen'],
                ['`172.16.0.0 – 172.31.255.255`', '`172.16.0.0/12`', 'rund `1,05 Mio.` Adressen'],
                ['`192.168.0.0 – 192.168.255.255`', '`192.168.0.0/16`', 'rund `65.536` Adressen'],
              ],
            },
            {
              type: 'paragraph',
              text: 'Da private Adressen im öffentlichen Internet nicht geroutet werden, übersetzt ein Grenz-Router per **NAT** (Network Address Translation): Bei **SNAT (Source NAT)** ersetzt er beim Hinaussenden die private Quell-IP (samt Port) durch seine öffentliche Adresse; bei **DNAT (Destination NAT)** leitet er eingehende Dienstanfragen an einen internen Server um.',
            },
          ],
        },
        {
          id: 'ch5-6-header-arp',
          heading: '2. IPv4-Header, TTL & ARP im lokalen Netz',
          blocks: [
            {
              type: 'bullets',
              title: 'Wichtige Felder im IPv4-Paketkopf',
              items: [
                '**Version & IHL:** IPv4 und Header-Länge in 32-Bit-Wörtern; **Total Length** in Bytes.',
                '**Identification, Flags, Fragment Offset:** Ordnen fragmentierte Teile wieder demselben Paket zu.',
                '**TTL (Time to Live):** Zähler maximaler Router-Hops. Jeder Router verringert die TTL um 1; erreicht sie `0`, wird das Paket verworfen (Schutz vor Endlosschleifen) und die **Header Checksum** muss angepasst werden.',
                '**Protocol:** Kennzeichnet das Nutzdatenprotokoll, z. B. TCP (`6`) oder UDP (`17`).',
                '**Source / Destination Address:** Ursprünglicher Absender und endgültiges IP-Ziel.',
              ],
            },
            {
              type: 'paragraph',
              text: 'Vor dem Senden prüft der Rechner anhand seiner Netzmaske, ob das Ziel im **selben Subnetz** liegt (dann direkte Layer-2-Zustellung an die Ziel-MAC) oder in einem **anderen Netz** (dann Layer-2-Zustellung an das **Default Gateway**). Fehlt die zugehörige MAC-Adresse, ermittelt sie das **Address Resolution Protocol (ARP)** lokal im Broadcast-Verfahren:',
            },
            {
              type: 'ordered',
              title: 'Ablauf von ARP (nur innerhalb des lokalen LANs!)',
              items: [
                'Der Absender schickt einen **ARP-Request** als Layer-2-Broadcast („Wer hat diese IP-Adresse?“).',
                'Das Gerät mit der gesuchten IP antwortet direkt per **ARP-Reply** mit seiner MAC-Adresse.',
                'Der Absender merkt sich das Paar im **ARP-Cache** zeitlich begrenzt. (Achtung: Da ARP unauthentifiziert ist, ermöglicht es im selben LAN **ARP-Spoofing**.)',
              ],
            },
          ],
        },
        {
          id: 'ch5-6-routing-icmp-ip',
          heading: '3. Routing (Longest Prefix Match), ICMP & Linux ip-Befehle',
          blocks: [
            {
              type: 'paragraph',
              text: 'Router (und auch Endgeräte) wählen anhand ihrer **Routingtabelle** den nächsten Schritt. Passen mehrere Einträge auf eine Ziel-IP, gewinnt stets die spezifischste Route mit dem **längsten Präfix (Longest Prefix Match)**. Nur wenn keine spezifische Route greift, springt die Standardroute **`0.0.0.0/0` (Default Route)** über das Default Gateway ein.',
            },
            {
              type: 'bullets',
              title: 'ICMP und Diagnosewerkzeuge',
              items: [
                '**ICMP (Internet Control Message Protocol):** Transportiert Fehlermeldungen und Diagnosen in IP-Paketen, u. a. `Destination unreachable`, `Time exceeded` (`TTL == 0`), `Echo Request / Echo Reply` sowie `Redirect`.',
                '**`ping`:** Sendet ICMP Echo Requests und misst die Round Trip Time (keine Antwort kann auch an einer Firewall liegen).',
                '**`traceroute` / `tracert`:** Erhöht die TTL schrittweise (`1, 2, 3, …`), sodass jeder Router entlang des Pfads mit `Time exceeded` antwortet.',
              ],
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Netzwerkkonfiguration in Linux prüfen (Übung 7: ip addr, ip neigh, ip route)',
              code: `# 1. Eigene IPv4-Adresse und Präfixlänge anzeigen (/24 = 255.255.255.0)
ip addr
# -> inet 192.168.178.107/24 brd 192.168.178.255 scope global eno1

# 2. ARP-Cache (IP -> lokale MAC-Adresse & Zustand) anzeigen
ip neigh show
# -> 192.168.178.1 dev eno1 lladdr 48:7f:80:25:ba:8d REACHABLE
#    (INCOMPLETE = ARP-Anfrage läuft, noch keine MAC-Antwort erhalten)

# 3. Routingtabelle anzeigen (lokales Subnetz + Standardroute)
ip route
# -> default via 192.168.178.1 dev eno1
# -> 192.168.178.0/24 dev eno1 proto kernel scope link src 192.168.178.107`,
              caption:
                'Für eine funktionsfähige IPv4-Konfiguration braucht ein Host IP-Adresse, Netzmaske/Präfix und Default Gateway (manuell oder per DHCP).',
            },
            {
              type: 'lab',
              labId: 'network-stack',
              initialTab: 'ipv4-arp',
              title: 'IPv4/CIDR-Subnetz-, Routing- & ARP-Simulator im Labor',
              intro:
                'Teste `192.168.178.107/24` oder eigene CIDR-Netze, berechne Netz-/Broadcastadresse und simuliere, ob ein Ziel direkt per ARP im LAN oder über das Default Gateway zugestellt wird.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'IPv4-Adressen sind 32 Bit lang; CIDR (/n) teilt sie flexibel in Netzanteil (n Bits) und Hostanteil (32 - n Bits).',
        'Netzadresse = IP AND Netzmaske (Hostbits 0); Broadcastadresse = alle Hostbits 1.',
        'IP-Zieladresse bleibt bis zum Endziel gleich; die MAC-Zieladresse adressiert stets nur den nächsten lokalen Hop (Router/Gateway).',
        'ARP löst im lokalen LAN per Broadcast IP-Adressen zu MAC-Adressen auf (ip neigh show).',
        'Router wählen nach Longest Prefix Match; 0.0.0.0/0 ist die Default Route, TTL verhindert Routingschleifen und ICMP liefert Diagnose (ping, traceroute).',
      ],
      relatedLessonIds: ['ch5-layer2', 'ch5-ipv6-multicast-ndp', 'ch5-layer4-tcp-udp'],
      quiz: [
        {
          id: 'q-ch5-6-cidr',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer3',
          type: 'single-choice',
          question:
            'Gegeben ist der Host `192.168.178.107/24`. Wie lauten Netzmaske, Netzadresse und Broadcastadresse?',
          options: [
            'Maske 255.255.0.0, Netz 192.168.0.0, Broadcast 192.168.255.255',
            'Maske 255.255.255.0, Netz 192.168.178.0, Broadcast 192.168.178.255',
            'Maske 255.255.255.128, Netz 192.168.178.0, Broadcast 192.168.178.127',
            'Maske 255.255.255.0, Netz 192.168.178.1, Broadcast 192.168.178.254',
          ],
          correctIndex: 1,
          explanation:
            '/24 bedeutet 24 Netzbits (255.255.255.0). Damit bleibt das letzte Oktett Hostanteil: Netzadresse = 192.168.178.0, Broadcast = 192.168.178.255.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-6-arp-mac',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer3',
          type: 'single-choice',
          question:
            'Dein Rechner (`192.168.178.107/24`, Gateway `192.168.178.1`) sendet ein IP-Paket an den Webserver `93.184.216.34`. Welche **MAC-Zieladresse** steht im ausgehenden Ethernet-Frame?',
          options: [
            'Die MAC-Adresse des entfernten Webservers 93.184.216.34',
            'Die MAC-Adresse des Default Gateways (192.168.178.1), aufgelöst per ARP im lokalen LAN',
            'Immer die Broadcast-MAC ff:ff:ff:ff:ff:ff',
            'Gar keine MAC-Adresse, weil Layer 3 ohne Layer 2 sendet',
          ],
          correctIndex: 1,
          explanation:
            'ARP wirkt nur im eigenen lokalen LAN. Für entfernte Subnetze geht der Layer-2-Frame an die MAC-Adresse des Default Gateways, während die IP-Zieladresse auf 93.184.216.34 gesetzt bleibt.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-6-lpm',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer3',
          type: 'single-choice',
          question:
            'Eine Routingtabelle enthält `3.4.5.0/24` (`eth0`), `3.4.7.0/24` (`eth2`) und `0.0.0.0/0` (`eth1`). Über welches Interface wird ein Paket an `3.4.7.55` gesendet?',
          options: [
            'eth0',
            'eth1 (Default Route)',
            'eth2 (Longest Prefix Match)',
            'Das Paket wird verworfen',
          ],
          correctIndex: 2,
          explanation:
            'Sowohl 3.4.7.0/24 als auch 0.0.0.0/0 passen, aber /24 ist länger (spezifischer) als /0 — nach Longest Prefix Match gewinnt eth2.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-6-ip-neigh',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer3',
          type: 'single-choice',
          question: 'Was bedeutet der Status `INCOMPLETE` in der Ausgabe von `ip neigh show`?',
          options: [
            'Die Netzwerkkarte hat einen physischen Kabelbruch.',
            'Es wurde eine ARP-Anfrage abgesetzt, aber es liegt noch keine MAC-Antwort für diese IP vor.',
            'Die TTL des IPv4-Pakets beträgt exakt 255.',
            'Der DHCP-Server hat ein privates `/8`-Netz zugewiesen.',
          ],
          correctIndex: 1,
          explanation:
            '`INCOMPLETE` im ARP-Cache zeigt an, dass der Host per ARP nach der MAC-Adresse gefragt hat, jedoch noch keine Antwort eingetroffen ist.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch5-ipv6-multicast-ndp',
      chapterId: 'ch5-netze',
      number: '5.7',
      title: 'IPv6, Multicasting & Neighbor Discovery (NDP)',
      subtitle: 'Multicast statt Broadcast (IGMP/PIM/Snooping), 128-Bit-IPv6-Header & Präfixe, EUI-64-Autokonfiguration & NDP',
      readingTimeMin: 12,
      tags: ['IPv6', 'Multicast', 'IGMP', 'PIM', 'EUI-64', 'NDP', 'Solicited-Node'],
      summary:
        'IPv6 löst die IPv4-Adressknappheit mit 128-Bit-Adressen, einem schlanken 40-Byte-Header und Autokonfiguration (EUI-64). Gleichzeitig schafft IPv6 Broadcast komplett ab und ersetzt ihn – auch bei der MAC-Auflösung über NDP – durch gezielten Multicast.',
      sections: [
        {
          id: 'ch5-7-multicast',
          heading: '1. Versandarten & Multicasting (IGMP, PIM, IGMP Snooping)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bei **Unicast** (One to One) muss ein Sender bei vielen Empfängern (z. B. Videostream) für jeden einzelnen Empfänger ein eigenes Paket schicken – das erzeugt hohe Redundanz. Bei **Broadcast** (One to All, Ethernet `FF:FF:FF:FF:FF:FF`) muss jeder Teilnehmer im LAN jedes Paket auswerten, auch wenn es ihn nicht betrifft (wie bei ARP). In großen IPv6-Netzen skaliert Broadcast nicht mehr – deshalb verzichtet IPv6 vollständig darauf und setzt auf **Multicast** (One to Many) sowie **Anycast** (One to Any, Zustellung an ein Interface einer Gruppe).',
            },
            {
              type: 'table',
              title: 'Multicast-Steuerung und Layer-2-Abbildung',
              headers: ['Mechanismus', 'Ebene / Partner', 'Aufgabe'],
              rows: [
                ['**IGMP** (Internet Group Management Protocol)', 'Client ↔ Router', 'Clients melden ihren Gruppenbeitritt per **Host Membership Report**; Router prüfen periodisch mit **Host Membership Query**, ob noch aktive Mitglieder existieren, und entfernen „tote“ Clients.'],
                ['**PIM** (Protocol Independent Multicast)', 'Router ↔ Router', 'Baut auf Basis des Unicast-Routings (z. B. RIPv2) einen zyklenfreien Routing-Baum auf. Pakete fließen nur in Netze mit mindestens einem Gruppenmitglied.'],
                ['**IGMP Snooping**', 'Layer-2-Switch (liest L3-IGMP mit)', 'Da Clients ihren Beitritt nur dem Router melden, belauscht der Switch die IGMP-Nachrichten an seinen Ports und leitet Multicast gezielt nur an interessierte Ports weiter.'],
                ['**Multicast-MAC (Layer 2)**', 'Hardware-Filter der NIC', '**IPv6:** `33:33:xx:xx:xx:xx` (letzte **32 Bit** der Multicast-IP, z. B. `FF02::1:FF0A:1` → `33:33:FF:0A:00:01`). **IPv4:** `01:00:5e:xx:xx:xx` (letzte **23 Bit**).'],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Nachteile von Multicast',
              body: 'Multicast funktioniert nur mit **verbindungslosen** Protokollen (wie UDP) und bietet nur **Best Effort Service**: keine Versandgarantie, keine Überlastbehandlung, keine Reihenfolgeerhaltung und keine Duplikatverhinderung.',
            },
          ],
        },
        {
          id: 'ch5-7-ipv6-header-notation',
          heading: '2. IPv6: Ziele, 40-Byte-Header, Schreibweise & Präfixe',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die Gründe für IPv6 sind vor allem die **IPv4-Adressknappheit** (IoT), Probleme von privaten Adressen + NAT bei direkter Host-zu-Host-Kommunikation, fehlende ursprünglich mitgedachte Sicherheit sowie wachsende Kernrouter-Routingtabellen. (Versionsnummer 5 war bereits für ein experimentelles Protokoll vergeben.) IPv6 bietet **128 Bit** Adressraum (`2^128 ≈ 3,4 · 10^38` Adressen, rund `7,3 · 10^23` pro m² Erdoberfläche): standardmäßig **64 Bit Netzanteil** (`2^64` Netze) + **64 Bit Host-Anteil / Interface ID** (`2^64` Hosts pro Netz).',
            },
            {
              type: 'table',
              title: 'Der feste 40-Byte-IPv6-Header (optionale Angaben in Extension Headers)',
              headers: ['Feld', 'Größe', 'Funktion'],
              rows: [
                ['**Version**', '4 Bit', 'Immer `6`.'],
                ['**Diff. Services**', '8 Bit', 'Priorisierung / Quality of Service (QoS).'],
                ['**Flow Label**', '20 Bit', 'Markiert zusammengehörige Pakete eines Datenstroms.'],
                ['**Payload Length**', '16 Bit', 'Länge der Nutzlast in Bytes (max. 64 KB, ohne 40-Byte-Header).'],
                ['**Next Header**', '8 Bit', 'Folgeprotokoll (z. B. TCP, UDP) oder Verweis auf einen Extension Header.'],
                ['**Hop Limit**', '8 Bit', 'Entspricht IPv4-TTL: jeder Router dekrementiert um 1; bei `0` verworfen.'],
                ['**Source & Destination Address**', 'je 128 Bit (16 B)', 'Absender- und Ziel-IPv6-Adresse.'],
              ],
            },
            {
              type: 'code',
              language: 'text',
              title: 'IPv6-Schreibweise (8 × 16-Bit-Hex-Blöcke) & Verkürzungsregeln',
              code: `Vollständig : ADCF:0005:0000:0000:0000:0000:0600:FEDC
Schritt 1   : ADCF:5:0:0:0:0:600:FEDC        (führende Nullen je Block weglassen)
Schritt 2   : ADCF:5::600:FEDC               (0-Blöcke EINMALIG durch :: ersetzen!)

Praxisbeispiel Präfixe (64-Bit-Netzanteil = Global Routing Prefix + Subnet ID):
- HsH gesamt          : /48 -> 2^(64 - 48) = 2^16 = 65.536 Subnetze
- Abteilung Informatik: /56 -> 2^(64 - 56) = 2^8  = 256 Subnetze`,
              caption: 'Die Kurzform :: darf höchstens einmal pro IPv6-Adresse vorkommen, da die Position sonst mehrdeutig wäre.',
            },
            {
              type: 'table',
              title: 'Wichtige IPv6-Präfixe, Scopes (Global vs. Link Local) & Sonderadressen',
              headers: ['Präfix / Adresse', 'Binärer Beginn', 'Bedeutung'],
              rows: [
                ['`2000::/3`', '`001`', '**Global Unicast Address** (weltweit eindeutig, im Internet geroutet)'],
                ['`FC00::/7`', '`1111 110`', '**Unique Local Unicast** (privat, intern geroutet, im Internet ungültig)'],
                ['`FE80::/10`', '`1111 1110 10`', '**Link Local Unicast** (nur im lokalen LAN, kein Routing)'],
                ['`FF00::/8`', '`1111 1111`', '**Multicast** (allgemein)'],
                ['`FF02::/16`', '`1111 1111 0000 0010`', '**Link Local Multicast** (nur im lokalen LAN)'],
                ['`::` / `::1`', 'alle 0 / `0…01`', '**Nicht spezifizierte Adresse** / **Loopback** (analog `127.0.0.1`)'],
              ],
            },
          ],
        },
        {
          id: 'ch5-7-eui64-ndp',
          heading: '3. EUI-64-Autokonfiguration & Neighbor Discovery Protocol (NDP)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Für die automatische Vergabe einer 64-Bit-**Interface ID** aus der 48-Bit-MAC-Adresse (z. B. für die Link-Local-Adresse `fe80::/64`) nutzt IPv6 das **EUI-64-Verfahren**: Man schiebt genau in der Mitte der MAC-Adresse (zwischen Byte 3 und Byte 4) **`FF-FE`** ein und invertiert das **7. Bit von links** (U/L-Bit, entspricht Bitwert `0x02` im ersten Byte: `00` wird zu `02`).',
            },
            {
              type: 'code',
              language: 'text',
              title: 'EUI-64-Beispiel & Solicited Node Multicast (NDP)',
              code: `1) EUI-64 Autokonfiguration:
   MAC-Adresse : 00-12-7F-EB-6B-40
   + FF-FE     : 00-12-7F-FF-FE-EB-6B-40
   U/L-Bit flip: 02-12-7F-FF-FE-EB-6B-40   (00 hex = 0000 0000 -> 0000 0010 = 02 hex)
   Link-Local  : FE80::0212:7FFF:FEEB:6B40

2) NDP statt ARP – Solicited Node Multicast (FF02::1:FF00:0000/104):
   Ziel-IPv6   : 2001:638:614:1700::ABCD:E001  -> letzte 24 Bit: CD E001
   Multicast-IP: FF02::1:FFCD:E001             (2^24 = 16,78 Mio. Gruppen -> kaum Overhead!)
   L2-Ziel-MAC : 33:33:FF:CD:E0:01             (33:33 + letzte 32 Bit der Multicast-IP)`,
              caption: 'NDP ersetzt ARP vollständig: Statt an alle Knoten (FF02::1) geht die Neighbor Solicitation nur an die Solicited-Node-Multicast-Gruppe.',
            },
            {
              type: 'ordered',
              title: 'Ablauf des Neighbor Discovery Protocol (NDP)',
              items: [
                '**Neighbor Solicitation (NS):** Host A sucht die MAC-Adresse von Host B (`FE80::260:97FF:FE02:6EA5`) und sendet eine NS-Nachricht per Multicast an `FF02::1:FF02:6EA5` (Ethernet-Ziel-MAC `33:33:FF:02:6E:A5`, Hop Limit `255`), inklusive eigener MAC-Adresse als Source Link-Layer Address.',
                '**Neighbor Advertisement (NA):** Nur der gesuchte Host B ist Mitglied dieser Solicited-Node-Gruppe und antwortet per **Unicast** direkt an Host A mit seiner MAC-Adresse.',
              ],
            },
            {
              type: 'lab',
              labId: 'network-stack',
              initialTab: 'ipv6-tcp',
              title: 'Interaktiver IPv6-Kürzer, EUI-64- & Solicited-Node-Rechner',
              intro:
                'Gib eine beliebige MAC-Adresse oder IPv6-Adresse ein und berechne sofort EUI-64, Link-Local-Adresse, Solicited Node Multicast und Layer-2-Multicast-MAC.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'IPv6 verzichtet auf Broadcast und nutzt Multicast: IGMP (Client <-> Router), PIM (Router <-> Router) und IGMP Snooping auf Switches.',
        'Layer-2-Multicast-MAC: 33:33 + letzte 32 Bit der IPv6-Multicast-IP (bei IPv4: 01:00:5e + letzte 23 Bit).',
        'IPv6 hat 128-Bit-Adressen (64 Bit Netz + 64 Bit Interface ID) und einen festen 40-Byte-Header (Hop Limit statt TTL, Next Header).',
        'Verkürzung: führende Nullen je Block streichen und :: höchstens einmal für zusammenhängende 0-Blöcke verwenden.',
        'EUI-64 fügt FF-FE mittig in die 48-Bit-MAC ein und invertiert das 7. Bit von links (U/L-Bit, 0x02 im 1. Byte).',
        'NDP ersetzt ARP durch Neighbor Solicitation an die Solicited Node Multicast Address (FF02::1:FF + letzte 24 Bit) und Unicast-Neighbor-Advertisement.',
      ],
      relatedLessonIds: ['ch5-layer3', 'ch5-layer4-tcp-udp', 'ch5-layer2'],
      quiz: [
        {
          id: 'q-ch5-7-ipv6-shorten',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-ipv6-multicast-ndp',
          type: 'single-choice',
          question:
            'Welche verkürzte Schreibweise entspricht korrekt der IPv6-Adresse `ADCF:0005:0000:0000:0000:0000:0600:FEDC`?',
          options: [
            'ADCF:5::6:FEDC',
            'ADCF:5::600:FEDC',
            'ADCF::5::600:FEDC',
            'ADCF:0005::600:FEDC::',
          ],
          correctIndex: 1,
          explanation:
            'Nur führende Nullen dürfen entfallen (aus 0600 wird 600, nicht 6!), und :: darf höchstens einmal pro Adresse verwendet werden.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-7-eui64',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-ipv6-multicast-ndp',
          type: 'single-choice',
          question:
            'Welche Link-Local-IPv6-Adresse entsteht per **EUI-64** aus der MAC-Adresse `00-12-7F-EB-6B-40`?',
          options: [
            'FE80::0012:7FFF:FEEB:6B40',
            'FE80::0212:7FFF:FEEB:6B40',
            'FE80::0212:7FFE:FFEB:6B40',
            'FF02::0212:7FFF:FEEB:6B40',
          ],
          correctIndex: 1,
          explanation:
            'Mittig FF-FE einschieben ergibt 00-12-7F-FF-FE-EB-6B-40; das Invertieren des 7. Bits (U/L-Bit, 0x02) macht aus 00 -> 02: FE80::0212:7FFF:FEEB:6B40.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-7-solicited-node',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-ipv6-multicast-ndp',
          type: 'single-choice',
          question:
            'An welche **Solicited Node Multicast Address** und welche **Ethernet-MAC** sendet NDP eine Neighbor Solicitation für das Ziel `2001:638:614:1700::ABCD:E001`?',
          options: [
            'IPv6 FF02::1 und MAC FF:FF:FF:FF:FF:FF',
            'IPv6 FF02::1:FFCD:E001 und MAC 33:33:FF:CD:E0:01',
            'IPv6 FE80::1:FFCD:E001 und MAC 01:00:5E:CD:E0:01',
            'IPv6 FF02::1:FFAB:CD01 und MAC 33:33:FF:AB:CD:01',
          ],
          correctIndex: 1,
          explanation:
            'Solicited Node Multicast hängt die letzten 24 Bit (CD E001) an FF02::1:FF00:0000/104 -> FF02::1:FFCD:E001. Die IPv6-Multicast-MAC übernimmt die letzten 32 Bit nach 33:33 -> 33:33:FF:CD:E0:01.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-7-igmp-snooping',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-ipv6-multicast-ndp',
          type: 'single-choice',
          question:
            'Welches Zusammenspiel sorgt bei Multicast dafür, dass Pakete nur interessierte Netze und Switch-Ports erreichen?',
          options: [
            'ARP zwischen Routern und DHCP Snooping auf dem Client',
            'IGMP (Client ↔ Router), PIM (Router ↔ Router) und IGMP Snooping auf dem Layer-2-Switch',
            'ICMP Echo Request zwischen allen Switches im LAN',
            'NAT auf Layer 1 in Kombination mit Broadcast',
          ],
          correctIndex: 1,
          explanation:
            'IGMP meldet Gruppenbeitritte vom Client an den Router, PIM baut den zyklenfreien Routing-Baum zwischen Routern auf, und IGMP Snooping lässt Switches selektiv an interessierte Ports senden.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch5-layer4-tcp-udp',
      chapterId: 'ch5-netze',
      number: '5.8',
      title: 'Layer 4 – Transportschicht (TCP und UDP)',
      subtitle: 'Erste Ende-zu-Ende-Schicht, Ports & Sockets, TCP-Header, 3-Wege-Handshake & Phantom Byte, FIN-Abbau & UDP',
      readingTimeMin: 12,
      tags: ['Layer 4', 'TCP', 'UDP', 'Ports', 'Sockets', '3-Wege-Handshake', 'Phantom Byte'],
      summary:
        'Layer 4 ist die erste reine Ende-zu-Ende-Schicht: Sie adressiert über 16-Bit-Ports konkrete Prozesse auf Client und Server und liefert mit TCP einen zuverlässigen, verbindungsorientierten Datenstrom (3-Wege-Handshake, Seq/Ack, FIN) bzw. mit UDP einen schlanken, verbindungslosen Paketversand.',
      sections: [
        {
          id: 'ch5-8-rolle-ports',
          heading: '1. Aufgaben von Layer 4, Ports, Sockets & Segmente',
          blocks: [
            {
              type: 'paragraph',
              text: 'Layer 3 (IP) transportiert Pakete lediglich **von Host zu Host** – unzuverlässig (Verlust, Verfälschung, Überholen, Router-Überlast) und ohne zu wissen, welches Programm die Daten erhalten soll. **Layer 4 (Transport Layer)** löst genau das: Als **erste reine Ende-zu-Ende-Schicht** läuft sie ausschließlich auf den Endpunkten (Client/Server), nicht auf Zwischenroutern (diese enden bei Layer 3).',
            },
            {
              type: 'bullets',
              title: 'Zentrale Begriffe der Prozessadressierung',
              items: [
                '**Portnummer (16 Bit, `0`–`65.535`):** Identifiziert den sendenden bzw. empfangenden Prozess auf einem Rechner.',
                '**Well-known Ports (`1`–`1023`, teils bis `1024`):** Standardisierte Server-Ports, z. B. **`25` = SMTP**, **`80` = HTTP**, **`110` = POP3**. Kurzlebige Client-Quellports liegen typischerweise in `1024`–`5000` (oder `> 5000`).',
                '**Socket & Verbindung:** Ein **Socket** ist das Paar aus `IP-Adresse + Portnummer`. Eine **TCP-Verbindung** ist eindeutig durch das **Socket-Paar** (Sender-Socket + Empfänger-Socket) bestimmt.',
                '**Segment:** Die Protokolldateneinheit auf Layer 4 heißt **Segment** und wird als Payload in ein IP-Paket (und dieses in einen Layer-2-Frame) verpackt.',
              ],
            },
          ],
        },
        {
          id: 'ch5-8-tcp-handshake',
          heading: '2. TCP: Header, 3-Wege-Handshake, Sequenznummern & FIN-Abbau',
          blocks: [
            {
              type: 'paragraph',
              text: '**TCP (Transmission Control Protocol, RFC 793)** ist **verbindungsorientiert** (Aufbau → Datenübertragung → Abbau) und liefert einen **zuverlässigen, geordneten Datenstrom** über ein unzuverlässiges Netz: **Sequence Numbers** ordnen überholte Segmente wieder ein, **Acknowledgement Numbers** erkennen Paketverluste und lösen Neuübertragungen aus, und **Window Size** sowie **Slow Start** steuern Fluss und Überlast.',
            },
            {
              type: 'table',
              title: 'Der TCP-Header (mindestens 20 Bytes, bei Optionen länger)',
              headers: ['Feld', 'Größe', 'Aufgabe'],
              rows: [
                ['**Source / Destination Port**', 'je 16 Bit', 'Adressierung von Quell- und Zielprozess.'],
                ['**Sequence Number**', '32 Bit', 'Nummer des **ersten Nutzdaten-Bytes** dieses Segments (in der Praxis `ISN + Byte-Offset`).'],
                ['**Acknowledgement Number**', '32 Bit', 'Nummer des **nächsten erwarteten Bytes** vom Partner (quittiert alle Bytes davor).'],
                ['**TCP Header Length**', '4 Bit', 'Header-Länge in 32-Bit-Wörtern (Standard `5` = 20 Bytes).'],
                ['**Flags**', '8 Bit', 'Steuerbits: `CWR`, `ECE`, `URG`, **`ACK`**, `PSH`, `RST`, **`SYN`**, **`FIN`**.'],
                ['**Window Size / Checksum / Urgent**', 'je 16 Bit', 'Empfangsfenster (Flusskontrolle), Prüfsumme und Dringlichkeitszeiger (+ optionale Options).'],
              ],
            },
            {
              type: 'code',
              language: 'text',
              title: 'TCP 3-Wege-Handshake, Datenstrom-Segmentierung & FIN-Abbau',
              code: `Client                                                Server
  | --- 1. SYN=1, ACK=0, FIN=0 | Seq=x,   Ack=0   --> |  (Client wählt zufällige ISN x)
  | <-- 2. SYN=1, ACK=1, FIN=0 | Seq=y,   Ack=x+1 --- |  (Server wählt ISN y, quittiert SYN: x+1)
  | --- 3. SYN=0, ACK=1, FIN=0 | Seq=x+1, Ack=y+1 --> |  (Client quittiert SYN: y+1 -> Verbindung steht!)
  |                                                   |
  | --- Daten (Bytes 0..1459)  | Seq=0   (+ISN)   --> |  Server antwortet mit Ack=1460 (+ISN)
  | --- Daten (Bytes 1460..2919)| Seq=1460 (+ISN) --> |  Server antwortet mit Ack=2920 (+ISN)
  |                                                   |
  | --- FIN=1 (halb geschlossen) -------------------> |  Server quittiert FIN mit ACK (Seq+1),
  | <-- Server sendet ggf. Restdaten + eigenes FIN=1  |  danach schließt finales ACK komplett.`,
              caption: 'Beide Richtungen werden unabhängig per FIN beendet; dazwischen ist die Verbindung halb geschlossen.',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurklassiker: Warum +1 bei SYN und FIN („Phantom Byte“)?',
              body: 'Obwohl ein reines `SYN`- oder `FIN`-Segment 0 Bytes Nutzdaten trägt, belegt es in der Sequenznummerierung **1 logisches Byte** (das *Phantom Byte*). Dadurch kann die Gegenseite den Empfang von `SYN` bzw. `FIN` eindeutig über `Ack = Seq + 1` bestätigen, sodass verlorene Steuersegmente zuverlässig erkannt und erneut gesendet werden.',
            },
          ],
        },
        {
          id: 'ch5-8-udp-vergleich',
          heading: '3. UDP (8-Byte-Header) & Vergleich TCP vs. UDP',
          blocks: [
            {
              type: 'paragraph',
              text: '**UDP (User Datagram Protocol)** verzichtet auf Verbindungsaufbau, Zuverlässigkeit und Fluss-/Überlastkontrolle. Sein Header ist fest **8 Bytes** kurz und besteht lediglich aus vier 16-Bit-Feldern: **Source Port**, **Destination Port**, **UDP Length** (Header + Nutzlast in Bytes) und optionaler **UDP Checksum**.',
            },
            {
              type: 'comparison',
              leftTitle: 'TCP (verbindungsorientiert & zuverlässig)',
              leftPoints: [
                '**Header:** mindestens **20 Bytes** (mit Optionen größer).',
                '**Stärken:** Zuverlässiger, geordneter Datenstrom; Prozessadressierung per Ports; passt Senderate automatisch bis zum Paketverlust an.',
                '**Schwächen:** Verbindungsaufbau-Overhead (3-Wege-Handshake), höhere Latenz, beginnt langsam (**Slow Start**).',
                '**Einsatz:** HTTP/HTTPS, SMTP, POP3, Dateiübertragungen.',
              ],
              rightTitle: 'UDP (verbindungslos & leichtgewichtig)',
              rightPoints: [
                '**Header:** fest **8 Bytes** (`Src Port`, `Dst Port`, `Length`, optionale `Checksum`).',
                '**Stärken:** Extrem einfach, kein Verbindungsaufbau, minimale Latenz, Prozess-zu-Prozess per Ports, unterstützt **Multicast**.',
                '**Schwächen:** Unzuverlässig (verlorene Pakete bleiben weg), keine Reihenfolgegarantie, keine Fluss- oder Überlastkontrolle.',
                '**Einsatz:** Multimedia (**VoIP**, **Videostreaming**), Echtzeitdaten, DNS.',
              ],
            },
            {
              type: 'lab',
              labId: 'network-stack',
              initialTab: 'ipv6-tcp',
              title: 'TCP 3-Wege-Handshake & FIN-Abbau im Labor durchspielen',
              intro:
                'Schalte Schritt für Schritt durch SYN, SYN-ACK, ACK, Datensegment und FIN-Abbau und beobachte, wie sich Seq, Ack und das Phantom Byte verändern.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Layer 4 ist die erste Ende-zu-Ende-Schicht (nicht auf Zwischenroutern) und adressiert Prozesse über 16-Bit-Ports (0–65.535).',
        'Well-known Ports: 1–1023 (z. B. 25 SMTP, 80 HTTP, 110 POP3). Socket = IP + Port; TCP-Verbindung = Socket-Paar.',
        'TCP (Header >= 20 B) sichert Zuverlässigkeit und Reihenfolge über Sequence Numbers, Acknowledgement Numbers, Window Size und Slow Start.',
        '3-Wege-Handshake: SYN (Seq=x) -> SYN-ACK (Seq=y, Ack=x+1) -> ACK (Seq=x+1, Ack=y+1); +1 durch das Phantom Byte bei SYN und FIN.',
        'Beim Abbau führt ein einzelnes FIN zur halb geschlossenen Verbindung, bis auch die Gegenseite ihr FIN sendet.',
        'UDP (Header fest 8 B) ist verbindungslos und unzuverlässig ohne Überlastkontrolle – ideal für VoIP, Videostreaming und Multicast.',
      ],
      relatedLessonIds: ['ch5-ipv6-multicast-ndp', 'ch5-layer3', 'ch5-osi-schichtenmodell'],
      quiz: [
        {
          id: 'q-ch5-8-handshake',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer4-tcp-udp',
          type: 'single-choice',
          question:
            'Ein Client startet einen TCP 3-Wege-Handshake mit `SYN=1, Seq=1000`. Der Server wählt `ISN=5000`. Welche Werte stehen im **2. Segment (Server → Client)**?',
          options: [
            'SYN=0, ACK=1, Seq=5000, Ack=1000',
            'SYN=1, ACK=1, Seq=5000, Ack=1001',
            'SYN=1, ACK=0, Seq=5001, Ack=1001',
            'SYN=1, ACK=1, Seq=1001, Ack=5001',
          ],
          correctIndex: 1,
          explanation:
            'Der Server sendet SYN=1 und ACK=1, seine eigene Startnummer Seq=5000 und bestätigt das Client-SYN (Phantom Byte +1) mit Ack=1001.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-8-phantom-byte',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer4-tcp-udp',
          type: 'single-choice',
          question:
            'Warum wird die Acknowledgement Number nach einem `SYN`- oder `FIN`-Segment um `+1` erhöht, obwohl keine Nutzdaten enthalten sind?',
          options: [
            'Weil jedes TCP-Segment zwingend mindestens 1 Byte Padding benötigt.',
            'Damit das SYN- bzw. FIN-Steuerbit selbst (als Phantom Byte) eindeutig quittiert und bei Verlust neu übertragen werden kann.',
            'Um die IPv4-TTL auf Zwischenroutern auszugleichen.',
            'Weil UDP-Ports immer ungerade Zahlen sind.',
          ],
          correctIndex: 1,
          explanation:
            'Das Phantom Byte gibt SYN und FIN eine eigene Position im Sequenznummernraum, sodass ihre Ankunft eindeutig per Ack bestätigt wird.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch5-8-end-to-end',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer4-tcp-udp',
          type: 'single-choice',
          question:
            'Warum bezeichnet man Layer 4 (TCP/UDP) als erste **Ende-zu-Ende-Schicht**?',
          options: [
            'Weil Layer 4 nur in lokalen Ethernet-Switches läuft.',
            'Weil TCP/UDP nur auf den kommunizierenden Endpunkten (Client/Server) arbeitet, während Zwischenrouter Pakete bis Layer 3 (IP) vermitteln.',
            'Weil Layer 4 als einzige Schicht MAC-Adressen verwendet.',
            'Weil Layer 4 direkt Lichtimpulse in Glasfaserkabel einspeist.',
          ],
          correctIndex: 1,
          explanation:
            'Router arbeiten bis Layer 3 (IP). Erst ab Layer 4 kommunizieren die Prozesse auf Sender- und Empfängergerät logisch direkt Ende-zu-Ende.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch5-8-udp-vs-tcp',
          chapterId: 'ch5-netze',
          lessonId: 'ch5-layer4-tcp-udp',
          type: 'single-choice',
          question:
            'Welche Aussage beschreibt **UDP** korrekt?',
          options: [
            'UDP hat einen mindestens 20 Byte großen Header und nutzt einen 3-Wege-Handshake.',
            'UDP hat einen festen 8-Byte-Header, arbeitet verbindungslos ohne Fluss-/Überlastkontrolle und eignet sich für VoIP, Videostreaming und Multicast.',
            'UDP garantiert die korrekte Reihenfolge aller Pakete durch Sequence Numbers.',
            'UDP besitzt keine Portnummern und kann keine Prozesse unterscheiden.',
          ],
          correctIndex: 1,
          explanation:
            'UDP ergänzt IP im Wesentlichen um 16-Bit-Quell-/Zielports, Länge und optionale Checksum (fest 8 Bytes) – schnell und ideal für latenzkritische Anwendungen.',
          difficulty: 'basis',
        },
      ],
    },
  ],
};
