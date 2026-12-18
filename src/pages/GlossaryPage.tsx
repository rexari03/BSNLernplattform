import React, { useMemo, useState } from 'react';
import { ArrowRight, BookMarked, FileSpreadsheet, Search } from 'lucide-react';
import { allGlossaryEntries } from '../data';
import { GlossaryEntry } from '../types/course';
import { RichText } from '../components/RichText';
import { CodeBlock } from '../components/CodeBlock';

interface GlossaryPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: Array<'Alle' | GlossaryEntry['category']> = [
  'Alle',
  'OS & Shell',
  'Prozesse & Scheduling',
  'Hauptspeicher',
  'Dateisysteme & RAID',
  'Netze & Layer',
  'Werkzeuge',
];

type CheatSheetTab =
  | 'shell-unix'
  | 'scheduling'
  | 'paging-ram'
  | 'fs-chmod-raid'
  | 'net-osi-ip'
  | 'net-services-fw';

export const GlossaryPage: React.FC<GlossaryPageProps> = ({ onNavigate }) => {
  const [mainTab, setMainTab] = useState<'glossary' | 'cheatsheets'>('glossary');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Alle' | GlossaryEntry['category']>('Alle');
  const [cheatTab, setCheatTab] = useState<CheatSheetTab>('shell-unix');

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allGlossaryEntries
      .filter((e) => {
        if (category !== 'Alle' && e.category !== category) return false;
        if (!q) return true;
        return (
          e.term.toLowerCase().includes(q) ||
          e.shortDef.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.term.localeCompare(b.term, 'de'));
  }, [query, category]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div className="page-eyebrow">
          <BookMarked size={14} />
          <span>Nachschlagewerk</span>
        </div>
        <h1 className="page-title">Glossar &amp; Klausur-Spickzettel</h1>
        <p className="page-subtitle">
          Durchsuche alle Fachbegriffe aus BSN oder nutze die 6 kompakten Spickzettel-Tabellen
          für Shell &amp; UNIX, Scheduling &amp; Signale, Paging &amp; RAM, Dateisysteme/RAID, OSI &amp; IPv4/IPv6/TCP sowie DNS, DHCP, Telnet &amp; Firewalls.
        </p>
      </div>

      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn${mainTab === 'glossary' ? ' active' : ''}`}
          onClick={() => setMainTab('glossary')}
        >
          Fachbegriffe ({allGlossaryEntries.length})
        </button>
        <button
          type="button"
          className={`tab-btn${mainTab === 'cheatsheets' ? ' active' : ''}`}
          onClick={() => setMainTab('cheatsheets')}
        >
          Spickzettel-Tabellen (6)
        </button>
      </div>

      {mainTab === 'glossary' && (
        <>
          <div className="toolbar-strip">
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.8rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-tertiary)',
                }}
              />
              <input
                type="text"
                className="input"
                style={{ paddingLeft: '2.35rem' }}
                placeholder="Begriff oder Definition filtern..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="pill-row">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill${category === cat ? ' active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <h2 style={{ fontSize: '1.06rem' }}>
                      <RichText text={entry.term} />
                    </h2>
                    <span className="badge">{entry.category}</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    <RichText text={entry.shortDef} />
                  </p>
                  {entry.example && (
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8rem',
                        padding: '0.5rem 0.7rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--code-bg)',
                        color: 'var(--code-text)',
                        overflowX: 'auto',
                      }}
                    >
                      {entry.example}
                    </div>
                  )}
                </div>

                {entry.relatedLessonId && (
                  <div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onNavigate(`/lektion/${entry.relatedLessonId}`)}
                    >
                      <span>Zur Lektion</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      {mainTab === 'cheatsheets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="pill-row">
            {(
              [
                { id: 'shell-unix', label: 'Shell & UNIX' },
                { id: 'scheduling', label: 'Prozesse & Scheduling' },
                { id: 'paging-ram', label: 'Paging & RAM' },
                { id: 'fs-chmod-raid', label: 'chmod, Links & RAID' },
                { id: 'net-osi-ip', label: 'OSI, IPv4/IPv6 & TCP/UDP' },
                { id: 'net-services-fw', label: 'DNS, DHCP, Telnet & Firewalls' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`filter-pill${cheatTab === t.id ? ' active' : ''}`}
                onClick={() => setCheatTab(t.id)}
              >
                <FileSpreadsheet size={13} style={{ marginRight: '0.3rem', verticalAlign: '-2px' }} />
                {t.label}
              </button>
            ))}
          </div>

          {cheatTab === 'shell-unix' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">Dateideskriptoren, Umleitungen &amp; Exit-Codes</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Syntax / ID</th>
                        <th>Bedeutung</th>
                        <th>Beispiel / Hinweis</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><code className="inline-code">0</code> / <code className="inline-code">1</code> / <code className="inline-code">2</code></td>
                        <td><code className="inline-code">stdin</code> / <code className="inline-code">stdout</code> / <code className="inline-code">stderr</code></td>
                        <td>Standard-Eingabe, Standard-Ausgabe, Fehlerkanal (getrennt umleitbar).</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">&gt;</code> vs. <code className="inline-code">&gt;&gt;</code></td>
                        <td><code className="inline-code">stdout</code> überschreiben vs. anhängen</td>
                        <td><code className="inline-code">ls &gt; out.txt 2&gt; err.txt</code> trennt reguläre Ausgabe und Fehler.</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">2&gt;&amp;1</code> / <code className="inline-code">&amp;&gt;</code></td>
                        <td><code className="inline-code">stderr</code> in <code className="inline-code">stdout</code> umlenken</td>
                        <td>Reihenfolge beachten: erst <code className="inline-code">&gt; log.txt</code>, dann <code className="inline-code">2&gt;&amp;1</code>!</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">cmd1 | cmd2</code></td>
                        <td>Pipe: <code className="inline-code">stdout</code> von cmd1 → <code className="inline-code">stdin</code> von cmd2</td>
                        <td><code className="inline-code">cat log.txt | grep ERROR | wc -l</code></td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">$?</code> / <code className="inline-code">&amp;&amp;</code> / <code className="inline-code">||</code></td>
                        <td>Exit-Code (<code className="inline-code">0</code> = Erfolg, <code className="inline-code">≥ 1</code> = Fehler)</td>
                        <td><code className="inline-code">&amp;&amp;</code> läuft nur bei <code className="inline-code">0</code>; <code className="inline-code">||</code> nur bei Fehler.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <CodeBlock
                language="bash"
                title="Wichtige UNIX-Kommandos (find, du, sort, Quoting)"
                code={`# 1. Große Dateien im Verzeichnisbaum finden & numerisch absteigend sortieren
du -sh * | sort -hr

# 2. Dateien nach Name oder Größe suchen
find /var/log -type f -name "*.log" -size +10M

# 3. Quoting: "..." expandiert Variablen, '...' behält Literaltext
echo "Hallo $USER"   # Ausgabe: Hallo student
echo 'Hallo $USER'   # Ausgabe: Hallo $USER`}
              />
            </div>
          )}

          {cheatTab === 'scheduling' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">Prozesszustände &amp; CPU-Scheduling-Verfahren</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Verfahren / Konzept</th>
                        <th>Eigenschaft / Regel</th>
                        <th>Vor- / Nachteil &amp; Klausurhinweis</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>5 Zustände</strong></td>
                        <td>Neu → Bereit ↔ Rechnend → Blockiert → Beendet</td>
                        <td><strong>Verboten:</strong> <code className="inline-code">Bereit → Blockiert</code> (ein wartender Prozess ohne CPU kann keine E/A auslösen!).</td>
                      </tr>
                      <tr>
                        <td><strong>FCFS / FIFO</strong></td>
                        <td>Nicht-verdrängend, Reihenfolge der Ankunft</td>
                        <td>Einfach, aber <strong>Convoy-Effekt</strong> (kurze Prozesse warten hinter langen CPU-Bursts).</td>
                      </tr>
                      <tr>
                        <td><strong>SJF / SRTF</strong></td>
                        <td>Kürzester CPU-Burst zuerst (mit/ohne Verdrängung)</td>
                        <td>Minimaler Ø-Durchsatz/Wartezeit, aber Laufzeit im Voraus unbekannt; Starvation langer Jobs.</td>
                      </tr>
                      <tr>
                        <td><strong>Round Robin (RR)</strong></td>
                        <td>Verdrängend mit Zeitscheibe (Quantum <code className="inline-code">q</code>)</td>
                        <td>Fair, gute Antwortzeit; Dispatcher-Overhead = <code className="inline-code">t_switch / (q + t_switch)</code>.</td>
                      </tr>
                      <tr>
                        <td><strong>Priority Scheduling</strong></td>
                        <td>Höchste Priorität zuerst (statisch / dynamisch)</td>
                        <td>Aging verhindert Verhungern (Starvation) niedriger Prioritäten.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="table-card">
                <div className="table-title">Wichtige UNIX-Signale &amp; Job-Control</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Signal / Taste</th>
                        <th>Nummer</th>
                        <th>Wirkung</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><code className="inline-code">SIGINT</code> (<code className="inline-code">Strg+C</code>)</td>
                        <td>2</td>
                        <td>Unterbricht Vordergrundprozess (kann abgefangen werden).</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">SIGKILL</code> (<code className="inline-code">kill -9</code>)</td>
                        <td>9</td>
                        <td>Sofortiges Beenden durch den Kernel (nicht abfangbar/ignorierbar!).</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">SIGTERM</code> (<code className="inline-code">kill</code>)</td>
                        <td>15</td>
                        <td>Sauberes Beenden anfordern (Prozess darf aufräumen).</td>
                      </tr>
                      <tr>
                        <td><code className="inline-code">SIGSTOP</code> / <code className="inline-code">SIGTSTP</code> (<code className="inline-code">Strg+Z</code>)</td>
                        <td>19 / 20</td>
                        <td>Prozess anhalten; mit <code className="inline-code">bg</code> im Hintergrund oder <code className="inline-code">fg</code> im Vordergrund fortsetzen.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {cheatTab === 'paging-ram' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">Paging-Formeln, Fit-Strategien &amp; Seitenersetzung</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Bereich</th>
                        <th>Formel / Algorithmus</th>
                        <th>Bedeutung &amp; Stolperfalle</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Paging-Zerlegung</strong></td>
                        <td><code className="inline-code">p = a div G</code>, <code className="inline-code">d = a mod G</code></td>
                        <td>Bei Seitengröße <code className="inline-code">G = 2^k</code> Bytes: die unteren <code className="inline-code">k</code> Bits sind der Offset <code className="inline-code">d</code>, die oberen die Seitennummer <code className="inline-code">p</code>.</td>
                      </tr>
                      <tr>
                        <td><strong>Physische Adresse</strong></td>
                        <td><code className="inline-code">a_phys = f · G + d</code></td>
                        <td>Rahmennummer <code className="inline-code">f</code> aus der Seitentabelle ersetzt <code className="inline-code">p</code>; Offset <code className="inline-code">d</code> bleibt unverändert!</td>
                      </tr>
                      <tr>
                        <td><strong>First / Best / Next / Worst-Fit</strong></td>
                        <td>Vergabe freier RAM-Lücken</td>
                        <td><strong>First-Fit</strong> (schnell), <strong>Best-Fit</strong> (kleinste Restlücken → Split-Müll), <strong>Next-Fit</strong> (ab letzter Position). Externe Fragmentierung → Kompaktierung.</td>
                      </tr>
                      <tr>
                        <td><strong>FIFO</strong></td>
                        <td>Älteste geladene Seite verdrängen</td>
                        <td>Leidet unter <strong>Belady-Anomalie</strong> (mehr Frames können mehr Page Faults erzeugen!).</td>
                      </tr>
                      <tr>
                        <td><strong>LRU / Optimal</strong></td>
                        <td>Am längsten unbenutzt vs. am längsten in Zukunft unbenutzt</td>
                        <td>Beide sind Stack-Algorithmen (keine Belady-Anomalie); Optimal dient als theoretische Untergrenze.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {cheatTab === 'fs-chmod-raid' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">UNIX-Rechte (Oktal 4/2/1), Links, RAID &amp; Partitionierung</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Thema</th>
                        <th>Regeln / Werte</th>
                        <th>Klausur-Unterschied / Besonderheit</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Rechtewerte</strong></td>
                        <td><code className="inline-code">r = 4</code>, <code className="inline-code">w = 2</code>, <code className="inline-code">x = 1</code></td>
                        <td>Reihenfolge: <strong>User (u)</strong>, <strong>Group (g)</strong>, <strong>Other (o)</strong>. Bsp.: <code className="inline-code">chmod 750</code> = <code className="inline-code">rwxr-x---</code>.</td>
                      </tr>
                      <tr>
                        <td><strong>Datei vs. Verzeichnis</strong></td>
                        <td><code className="inline-code">r</code> lesen, <code className="inline-code">w</code> schreiben, <code className="inline-code">x</code> ausführen/betreten</td>
                        <td>Auf Verzeichnissen: <code className="inline-code">x</code> erlaubt Betreten (<code className="inline-code">cd</code>) &amp; Inode-Zugriff, <code className="inline-code">r</code> listet Namen, <code className="inline-code">w</code> legt/löscht Einträge!</td>
                      </tr>
                      <tr>
                        <td><strong>Hard Link vs. Soft Link</strong></td>
                        <td><code className="inline-code">ln ziel link</code> vs. <code className="inline-code">ln -s ziel link</code></td>
                        <td>Hard Link teilt dieselbe Inode-Nummer (nur gleiches FS, löschsicher bis Link-Count = 0). Soft Link speichert Pfad (über FS-Grenzen, bricht beim Verschieben/Löschen des Ziels).</td>
                      </tr>
                      <tr>
                        <td><strong>RAID 0 / 1 / 5</strong></td>
                        <td>0: Striping · 1: Mirror · 5: Striping + Parität</td>
                        <td>Netto bei N Platten: RAID 0 = <code className="inline-code">N</code> (0 Fehlertoleranz), RAID 1 = <code className="inline-code">N/2</code> (1 Ausfall), RAID 5 = <code className="inline-code">(N-1)</code> (min. 3 Platten, 1 Ausfall).</td>
                      </tr>
                      <tr>
                        <td><strong>MBR vs. GPT</strong></td>
                        <td>Max. 2 TiB / 4 primäre Partitionen vs. 64-Bit LBA / 128+ Partitionen</td>
                        <td>GPT speichert Backup-Partitionstabelle am Datenträgerende und nutzt CRC32-Prüfsummen.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {cheatTab === 'net-osi-ip' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">7 OSI-Schichten, TCP/IP &amp; Netzkomponenten</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>OSI-Schicht</th>
                        <th>TCP/IP-Schicht</th>
                        <th>PDU / Adresse / Gerät</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>7–5: Anwendung, Darstellung, Sitzung</td>
                        <td>Anwendungsschicht</td>
                        <td>Daten / HTTP, DNS, SSH, TLS</td>
                      </tr>
                      <tr>
                        <td>4: Transportschicht</td>
                        <td>Transportschicht</td>
                        <td>Segment/Datagramm / Ports / TCP, UDP</td>
                      </tr>
                      <tr>
                        <td>3: Vermittlungsschicht (Network)</td>
                        <td>Internetschicht</td>
                        <td>Paket / IPv4, IPv6 / <strong>Router</strong> (Longest Prefix Match)</td>
                      </tr>
                      <tr>
                        <td>2: Sicherungsschicht (Data Link)</td>
                        <td>Netzzugangsschicht</td>
                        <td>Frame / MAC-Adresse (48 Bit) / <strong>Bridge, Switch</strong></td>
                      </tr>
                      <tr>
                        <td>1: Bitübertragungsschicht (Physical)</td>
                        <td>Netzzugangsschicht</td>
                        <td>Bits / Spannung, Licht, Funk / <strong>Repeater, Hub</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="table-card">
                <div className="table-title">Netzmetriken, Codierung &amp; IPv4/ARP-Befehle</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Formel / Befehl</th>
                        <th>Berechnung / Ausgabe</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Ausbreitungszeit &amp; RTT</strong></td>
                        <td><code className="inline-code">t_prop = s / v</code> (Glas/Funk ≈ <code className="inline-code">2·10^8 .. 3·10^8 m/s</code>); <code className="inline-code">RTT = 2 · t_prop</code>.</td>
                      </tr>
                      <tr>
                        <td><strong>Übertragungszeit</strong></td>
                        <td><code className="inline-code">t_trans = Datenmenge / Datenrate</code> (Achtung: <strong>1 Byte = 8 Bit</strong>, SI-Präfixe <code className="inline-code">10^3</code> vs. Binär <code className="inline-code">2^10</code>!).</td>
                      </tr>
                      <tr>
                        <td><strong>IPv4 / CIDR</strong></td>
                        <td>Prefix <code className="inline-code">/p</code> → <code className="inline-code">2^(32-p) - 2</code> nutzbare Hosts (Netzadresse + Broadcast abziehen).</td>
                      </tr>
                      <tr>
                        <td><strong>Linux Netz-Tools</strong></td>
                        <td><code className="inline-code">ip addr</code> (IPs/CIDR), <code className="inline-code">ip neigh show</code> (ARP-Cache IP ↔ MAC), <code className="inline-code">ip route</code> (Routingtabelle &amp; Gateway).</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="table-card">
                <div className="table-title">IPv6-Präfixe, EUI-64, NDP &amp; Layer 4 (TCP vs. UDP)</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Thema</th>
                        <th>Regel / Werte</th>
                        <th>Klausur-Merksatz</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>IPv6-Präfixe</strong></td>
                        <td><code className="inline-code">2000::/3</code> Global · <code className="inline-code">FC00::/7</code> ULA · <code className="inline-code">FE80::/10</code> Link Local · <code className="inline-code">FF00::/8</code> Multicast</td>
                        <td>128 Bit (64 Netz + 64 Interface ID), fester 40-B-Header, <code className="inline-code">::</code> höchstens einmal.</td>
                      </tr>
                      <tr>
                        <td><strong>EUI-64 &amp; NDP</strong></td>
                        <td>MAC + <code className="inline-code">FF-FE</code> mittig + 7. Bit invertieren · Solicited Node <code className="inline-code">FF02::1:FF</code> + letzte 24 Bit</td>
                        <td>IPv6-Multicast-MAC: <code className="inline-code">33:33:</code> + letzte 32 Bit; kein Broadcast nötig.</td>
                      </tr>
                      <tr>
                        <td><strong>TCP (Header ≥ 20 B)</strong></td>
                        <td>3-Wege-Handshake: <code className="inline-code">SYN(x)</code> → <code className="inline-code">SYN-ACK(y, x+1)</code> → <code className="inline-code">ACK(x+1, y+1)</code></td>
                        <td>Verbindungsorientiert, zuverlässig (Seq/Ack), Phantom Byte <code className="inline-code">+1</code> bei SYN/FIN, Slow Start.</td>
                      </tr>
                      <tr>
                        <td><strong>UDP (Header 8 B) &amp; Ports</strong></td>
                        <td>Src/Dst Port (16 Bit), Length, Checksum · Well-known: <code className="inline-code">25</code> SMTP, <code className="inline-code">80</code> HTTP, <code className="inline-code">110</code> POP3</td>
                        <td>Verbindungslos, keine Überlastkontrolle — optimal für VoIP, Videostreaming &amp; Multicast.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {cheatTab === 'net-services-fw' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="table-card">
                <div className="table-title">DNS (Kap. 9) &amp; DHCP / DHCPv6 (Kap. 10)</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Thema</th>
                        <th>Fakten / Ablauf / Ports</th>
                        <th>Klausur-Merksatz</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>DNS Basis &amp; Namen</strong></td>
                        <td><code className="inline-code">UDP Port 53</code> · Baum (Root <code className="inline-code">.</code> → TLD → 2LD → Host)</td>
                        <td><strong>FQDN</strong> endet auf <code className="inline-code">.</code> (absolut), <strong>PQDN</strong> ist relativ; <strong>Zone</strong> = Verwaltungsbereich eines NS (Zonendatei).</td>
                      </tr>
                      <tr>
                        <td><strong>DNS Auflösung &amp; Records</strong></td>
                        <td><strong>Rekursiv</strong> (komplette Antwort) vs. <strong>Iterativ</strong> (Verweis) · <code className="inline-code">A</code>, <code className="inline-code">AAAA</code>, <code className="inline-code">NS</code>, <code className="inline-code">MX</code>, <code className="inline-code">CNAME</code></td>
                        <td><code className="inline-code">Non-authoritative</code> = Antwort aus Cache; Resolver prüft UDP-Antworten standardmäßig nicht gegen Spoofing.</td>
                      </tr>
                      <tr>
                        <td><strong>DHCP (IPv4)</strong></td>
                        <td>Server <code className="inline-code">UDP 67</code>, Client <code className="inline-code">UDP 68</code> · <strong>DORA</strong>: <code className="inline-code">DISCOVER</code> → <code className="inline-code">OFFER</code> → <code className="inline-code">REQUEST</code> → <code className="inline-code">ACK</code></td>
                        <td>Ohne IP über MAC (<code className="inline-code">FF-FF-FF-FF-FF-FF</code> Broadcast bei DISCOVER/REQUEST); 3 Arten: automatisch, dynamisch (Lease), manuell.</td>
                      </tr>
                      <tr>
                        <td><strong>IPv6: SLAAC &amp; DHCPv6</strong></td>
                        <td><strong>Stateless:</strong> RS/RA + SLAAC (aus MAC) + DAD · <strong>Stateful:</strong> Multicast <code className="inline-code">FF02::1:2</code> (4-Msg: Solicit/Advertise/Request/Reply)</td>
                        <td>2-Message Exchange (<code className="inline-code">FF02::1:3</code>) liefert nur Zusatzinfos (DNS/Routen), keine IP-Adresse!</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="table-card">
                <div className="table-title">Telnet (Kap. 11) &amp; Sicherheit durch Firewalls (Kap. 12)</div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Thema</th>
                        <th>Eigenschaften / Regeln</th>
                        <th>Klausur-Merksatz</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Telnet &amp; netcat</strong></td>
                        <td><code className="inline-code">TCP Port 23</code> · <strong>NVT</strong> (ASCII/EBCDIC, half/full duplex) · Alternative: <code className="inline-code">nc</code></td>
                        <td>Klartext &amp; keine Authentisierung → abgelöst durch <strong>SSH</strong>; heute nur zum Testen von Textprotokollen (Kopf + Leerzeile + Rumpf).</td>
                      </tr>
                      <tr>
                        <td><strong>Firewall Grundlagen</strong></td>
                        <td>Aktionen: <code className="inline-code">allow/pass</code>, <code className="inline-code">reject</code> (RST/ICMP), <code className="inline-code">drop</code>, verändern</td>
                        <td><strong>Router:</strong> „Wohin?“ · <strong>Firewall:</strong> „Überhaupt?“ · Praxis: <strong>pessimistisch</strong> (explizit erlauben, Rest verbieten) &amp; niedrigste Ebene.</td>
                      </tr>
                      <tr>
                        <td><strong>Stateless vs. Stateful</strong></td>
                        <td>Stateless: isolierte Header (L2–L4), Hin- &amp; Rückweg-Regeln · Stateful: Verbindungstabelle (<code className="inline-code">inner</code>, <code className="inline-code">outer</code>, <code className="inline-code">proto</code>, <code className="inline-code">state</code>)</td>
                        <td>Bei Stateful genügen Regeln für Verbindungsaufbau (<code className="inline-code">SYN</code>/<code className="inline-code">NEW</code>); UDP/ICMP erhalten temporäre Timeout-Einträge.</td>
                      </tr>
                      <tr>
                        <td><strong>iptables, Proxy &amp; DMZ</strong></td>
                        <td>Gruppen: <strong>Filter / NAT / Mangle</strong> · Ketten: <code className="inline-code">INPUT</code>, <code className="inline-code">OUTPUT</code>, <code className="inline-code">FORWARD</code> · Proxy (L7, z. B. <code className="inline-code">squid</code>)</td>
                        <td><strong>IP-Spoofing</strong> auf L2 über Interface (<code className="inline-code">-i</code>) blocken. <strong>DMZ (Screened Subnet):</strong> 2 Paketfilter (verschiedene OS/SW) vs. 1 Filter mit 3 Interfaces (Single Point of Failure).</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <CodeBlock
                language="bash"
                title="Wichtige Kommandos für DNS, Telnet/nc & iptables"
                code={`# DNS-Abfragen (A, NS, MX, AAAA)
nslookup -query=MX hs-hannover.de
nslookup -query=A hekate.inform.hs-hannover.de dns-1.dfn.de

# Textbasierte Protokolle testen (Alternative zu telnet)
nc example.org 80

# iptables: Pessimistische Policy, IP-Spoofing-Schutz & Stateful-Regeln
iptables -F FORWARD
iptables -P FORWARD DROP
iptables -A FORWARD -i eth0 -s 141.71.30.0/23 -j DROP
iptables -A FORWARD -i eth1 -s !141.71.30.0/23 -j DROP
iptables -A FORWARD -p tcp -d 10.2.0.1 --dport 22 -m state --state NEW -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT`}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
