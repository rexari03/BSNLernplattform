import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type ShellTab = 'interrupts' | 'pipeline';
type InterruptScenarioId = 'syscall-read' | 'hw-timer' | 'hw-keyboard';
type PipelinePresetId = 'redirect' | 'pipe' | 'and-chain' | 'quoting' | 'exit-code';

interface InterruptStep {
  phase: string;
  mode: 'USER' | 'SYSTEM';
  triggerType: string;
  pc: string;
  savedPc: string;
  sp: string;
  registers: string;
  action: string;
  explanation: string;
  highlightBlock: 'user' | 'bus' | 'kernel' | 'hardware';
}

interface InterruptScenario {
  id: InterruptScenarioId;
  label: string;
  kindBadge: string;
  summary: string;
  steps: InterruptStep[];
}

const INTERRUPT_SCENARIOS: InterruptScenario[] = [
  {
    id: 'syscall-read',
    label: 'Systemaufruf read() (Software-Interrupt)',
    kindBadge: 'Synchron · Software-Interrupt',
    summary:
      'Ein Benutzerprogramm möchte aus einer Datei lesen. Da direkte Hardware-Zugriffe im User-Mode verboten sind, löst die Systemfunktion gezielt einen Software-Interrupt aus.',
    steps: [
      {
        phase: '1. Aufruf im User-Mode',
        mode: 'USER',
        triggerType: 'Programmcode (Bibliotheksfunktion)',
        pc: '0x00401080',
        savedPc: '—',
        sp: '0x7FFF8200 (User-Stack)',
        registers: 'R1=fd(3), R2=buf, R3=64',
        action: 'Programm ruft read(3, buf, 64) auf; Parameter werden geprüft und vorbereitet.',
        explanation:
          'Systemfunktionen prüfen zunächst die übergebenen Parameter und legen sie gemäß Aufrufkonvention in CPU-Registern bzw. auf dem Stack ab.',
        highlightBlock: 'user',
      },
      {
        phase: '2. Software-Interrupt auslösen',
        mode: 'USER',
        triggerType: 'Software-Interrupt (syscall / int 0x80)',
        pc: '0x00401084',
        savedPc: '0x00401088 (wird gesichert)',
        sp: '0x7FFF8200 (User-Stack)',
        registers: 'R0=SYS_READ(0), R1=3, R2=buf, R3=64',
        action: 'Spezieller Trap-/Software-Interrupt-Befehl wird ausgeführt.',
        explanation:
          'Ein Software-Interrupt ist eine gewollte Unterbrechung durch das Programm, um kontrolliert Kernel-Dienste anzufordern, ohne die Schutzgrenzen zu umgehen.',
        highlightBlock: 'user',
      },
      {
        phase: '3. Zustand sichern & Einsprung',
        mode: 'SYSTEM',
        triggerType: 'Hardware-Trap-Mechanismus',
        pc: '0xFFFFFFFF81004200 (Syscall-Handler)',
        savedPc: '0x00401088',
        sp: '0xFFFF88001A00 (Kernel-Stack)',
        registers: 'User-Register auf Kernel-Stack/PCB gesichert',
        action: 'Rücksprungadresse (0x00401088) und Register sichern; Mode-Bit auf System-Mode schalten; PC auf Einsprungadresse.',
        explanation:
          'Die CPU schaltet atomar in den System-Mode (Ring 0) und setzt den Programmzähler (PC) auf die im Interrupt-Vektor hinterlegte Kernel-Routine.',
        highlightBlock: 'bus',
      },
      {
        phase: '4. Kernel-Routine ausführen',
        mode: 'SYSTEM',
        triggerType: 'Kernel-Code (Dateisystem / Treiber)',
        pc: '0xFFFFFFFF810042B0 (sys_read)',
        savedPc: '0x00401088',
        sp: '0xFFFF88001A00 (Kernel-Stack)',
        registers: 'Kernel liest 64 Bytes in Kernel-Puffer',
        action: 'Kernel liest Parameter, prüft Zugriffsrechte auf fd=3 und fordert Daten vom Gerät/Cache an.',
        explanation:
          'Nur im System-Mode darf direkt auf Gerätetreiber, Kernel-Puffer und hardwarenahe Register zugegriffen werden (vertikale Schutz-Hierarchie).',
        highlightBlock: 'kernel',
      },
      {
        phase: '5. Ergebnis kopieren & Zustand laden',
        mode: 'SYSTEM',
        triggerType: 'Kernel-Rückkehr (sysret / iret)',
        pc: '0xFFFFFFFF81004310',
        savedPc: '0x00401088',
        sp: '0x7FFF8200 (User-Stack)',
        registers: 'R0=64 (gelesene Bytes), User-Register restauriert',
        action: 'Gelesene Daten werden in den User-Puffer buf kopiert; Rückgabewert (64) nach R0; alter CPU-Zustand wird wiederhergestellt.',
        explanation:
          'Alle gesicherten Register und der alte User-Stack-Pointer werden rekonstruiert, bevor die Kontrolle zurückgegeben wird.',
        highlightBlock: 'kernel',
      },
      {
        phase: '6. Zurück im User-Mode',
        mode: 'USER',
        triggerType: 'Normale Programmausführung',
        pc: '0x00401088',
        savedPc: '—',
        sp: '0x7FFF8200 (User-Stack)',
        registers: 'R0=64, übrige Register unverändert',
        action: 'PC = Rücksprungadresse (0x00401088), Mode-Bit zurück auf User-Mode; Programm verarbeitet die 64 Bytes.',
        explanation:
          'Das Programm läuft exakt nach dem read()-Aufruf weiter – mit den angeforderten Daten und ohne dass es jemals direkte Kernel-Rechte besaß.',
        highlightBlock: 'user',
      },
    ],
  },
  {
    id: 'hw-timer',
    label: 'Hardware-Timer-Interrupt (Zeitscheibe)',
    kindBadge: 'Asynchron · Hardware-Interrupt',
    summary:
      'Ein Prozess rechnet im User-Mode. Eine Hardware-Uhr (Timer) löst nach Ablauf der Zeitscheibe asynchron einen Interrupt aus – die Grundlage für präemptives Scheduling.',
    steps: [
      {
        phase: '1. Prozess rechnet im User-Mode',
        mode: 'USER',
        triggerType: 'Normale Befehlsfolge (PC++)',
        pc: '0x00402100',
        savedPc: '—',
        sp: '0x7FFF4000',
        registers: 'R1=12, R2=40, Flags=0x02',
        action: 'Prozess A führt eine Schleife im User-Mode aus; der Hardware-Timer zählt im Hintergrund herunter.',
        explanation:
          'Die CPU arbeitet ihren Von-Neumann-Zyklus (Befehl holen, ausführen, PC++) ab, ohne aktiv nach der Uhrzeit zu fragen.',
        highlightBlock: 'user',
      },
      {
        phase: '2. Timer erreicht 0 (Interrupt-Signal)',
        mode: 'USER',
        triggerType: 'Hardware-Timer-Signal (IRQ 0)',
        pc: '0x00402104',
        savedPc: '0x00402104 (unterbrochener Befehl)',
        sp: '0x7FFF4000',
        registers: 'R1=12, R2=41, Flags=0x02',
        action: 'Hardware-Timer meldet über die Interrupt-Leitung ein asynchrones Ereignis an die CPU.',
        explanation:
          'Im Gegensatz zum Syscall kommt dieses Ereignis völlig asynchron von außen – das laufende Programm hat es nicht angefordert.',
        highlightBlock: 'hardware',
      },
      {
        phase: '3. Rücksprungadresse & Register sichern',
        mode: 'SYSTEM',
        triggerType: 'CPU-Interrupt-Logik',
        pc: '0xFFFFFFFF81000800 (Timer-ISR)',
        savedPc: '0x00402104',
        sp: '0xFFFF88002400 (Kernel-Stack)',
        registers: 'R1, R2, Flags & PC im PCB/Kernel-Stack gesichert',
        action: 'CPU sichert Rücksprungadresse 0x00402104 und Register, schaltet in System-Mode und springt zur Timer-ISR.',
        explanation:
          'Ohne das Sichern aller Register könnte Prozess A später nicht an genau derselben Stelle fehlerfrei fortgesetzt werden.',
        highlightBlock: 'bus',
      },
      {
        phase: '4. Timer-ISR & Scheduler',
        mode: 'SYSTEM',
        triggerType: 'Interrupt-Service-Routine (Kernel)',
        pc: '0xFFFFFFFF81000890 (timer_tick)',
        savedPc: '0x00402104',
        sp: '0xFFFF88002400 (Kernel-Stack)',
        registers: 'Zeitscheibe dekrementiert, Tick-Zähler +1',
        action: 'Kernel behandelt das Timer-Ereignis: prüft, ob die Zeitscheibe von Prozess A abgelaufen ist.',
        explanation:
          'Genau dieser Timer-Interrupt verhindert, dass ein einzelner Prozess in einer Endlosschleife die CPU dauerhaft blockiert.',
        highlightBlock: 'kernel',
      },
      {
        phase: '5. Zustand wiederherstellen',
        mode: 'SYSTEM',
        triggerType: 'Dispatcher / iret',
        pc: '0xFFFFFFFF810008F0',
        savedPc: '0x00402104 (oder PCB von Prozess B)',
        sp: '0x7FFF4000',
        registers: 'Gesicherte Register & Flags geladen',
        action: 'CPU-Zustand (Register, Stack, Rücksprungadresse) wird aus dem Kernel-Stack bzw. PCB restauriert.',
        explanation:
          'Falls der Scheduler umschaltet, lädt der Dispatcher den gesicherten Zustand von Prozess B; sonst geht es bei Prozess A weiter.',
        highlightBlock: 'kernel',
      },
      {
        phase: '6. Weiter im User-Mode',
        mode: 'USER',
        triggerType: 'Normale Programmausführung',
        pc: '0x00402104',
        savedPc: '—',
        sp: '0x7FFF4000',
        registers: 'R1=12, R2=41, Flags=0x02',
        action: 'Mode-Bit wieder auf User-Mode; PC = Rücksprungadresse. Prozess merkt von der Unterbrechung nichts.',
        explanation:
          'Die Unterbrechung war für das Anwendungsprogramm vollständig transparent.',
        highlightBlock: 'user',
      },
    ],
  },
  {
    id: 'hw-keyboard',
    label: 'Tastatureingabe (Hardware-E/A)',
    kindBadge: 'Asynchron · Geräte-Interrupt',
    summary:
      'Ein Benutzer drückt eine Taste, während die CPU ein anderes Programm ausführt. Statt aktiv zu pollen, wird die CPU erst beim Tastendruck unterbrochen.',
    steps: [
      {
        phase: '1. CPU arbeitet produktiv',
        mode: 'USER',
        triggerType: 'Anwendung (z. B. Kompiler / Berechnung)',
        pc: '0x00405500',
        savedPc: '—',
        sp: '0x7FFF9100',
        registers: 'R1=0x1A, R2=0x04',
        action: 'Die CPU führt ungestört Berechnungen im User-Mode aus – kein unnötiges Abfragen der Tastatur.',
        explanation:
          'Im Interrupt-Modell verschwendet die CPU zwischen Tastendrücken keine einzige Instruktion mit Warten.',
        highlightBlock: 'user',
      },
      {
        phase: '2. Taste wird gedrückt',
        mode: 'USER',
        triggerType: 'Hardware-IRQ (Tastatur-Controller)',
        pc: '0x00405504',
        savedPc: '0x00405504',
        sp: '0x7FFF9100',
        registers: 'Scancode 0x1C (Enter) liegt im Controller',
        action: 'Tastatur-Controller legt Scancode 0x1C bereit und hebt die Interrupt-Leitung.',
        explanation:
          'Die CPU erfährt unmittelbar durch das Hardware-Signal vom Tastendruck.',
        highlightBlock: 'hardware',
      },
      {
        phase: '3. Sichern & Mode-Wechsel',
        mode: 'SYSTEM',
        triggerType: 'Interrupt-Vektor-Sprung',
        pc: '0xFFFFFFFF81002100 (kbd_isr)',
        savedPc: '0x00405504',
        sp: '0xFFFF88003100 (Kernel-Stack)',
        registers: 'User-Kontext gesichert',
        action: 'Rücksprungadresse 0x00405504 sichern, System-Mode aktivieren, PC auf Tastatur-ISR setzen.',
        explanation:
          'Die Hardware garantiert einen sicheren Übergang in die Kernel-Routine.',
        highlightBlock: 'bus',
      },
      {
        phase: '4. Tastatur-Treiber liest Zeichen',
        mode: 'SYSTEM',
        triggerType: 'Kernel-Gerätetreiber',
        pc: '0xFFFFFFFF81002144',
        savedPc: '0x00405504',
        sp: '0xFFFF88003100 (Kernel-Stack)',
        registers: 'Scancode 0x1C -> Zeichen "\\n" in Eingabepuffer',
        action: 'Tastatur-ISR liest den Scancode über den Bus aus, legt das Zeichen in den Eingabepuffer und weckt ggf. ein wartendes Terminal.',
        explanation:
          'Ein wartender Prozess (z. B. Shell in read()) kann nun vom Zustand „Blockiert“ nach „Bereit“ wechseln.',
        highlightBlock: 'kernel',
      },
      {
        phase: '5. Register wiederherstellen',
        mode: 'SYSTEM',
        triggerType: 'iret (Interrupt Return)',
        pc: '0xFFFFFFFF81002180',
        savedPc: '0x00405504',
        sp: '0x7FFF9100',
        registers: 'R1=0x1A, R2=0x04 restauriert',
        action: 'Alle gesicherten Register des unterbrochenen Programms werden wieder geladen.',
        explanation:
          'Saubere Trennung: Die Interrupt-Routine hinterlässt keine veränderten User-Register.',
        highlightBlock: 'bus',
      },
      {
        phase: '6. Rückkehr ins User-Programm',
        mode: 'USER',
        triggerType: 'Normale Befehlsfolge',
        pc: '0x00405504',
        savedPc: '—',
        sp: '0x7FFF9100',
        registers: 'R1=0x1A, R2=0x04',
        action: 'PC = 0x00405504, User-Mode aktiv. Das unterbrochene Programm rechnet nahtlos weiter.',
        explanation:
          'Erst bei Ereignissen wird kurz unterbrochen – maximale Auslastung der CPU für echte Arbeit.',
        highlightBlock: 'user',
      },
    ],
  },
];

const INITIAL_LOG_LINES = [
  '2026-12-16 09:01:12 INFO  Kernel initialisiert',
  '2026-12-16 09:01:15 ERROR Gerät /dev/sda1 antwortet nicht',
  '2026-12-16 09:02:01 INFO  Benutzer tux angemeldet',
  '2026-12-16 09:03:44 ERROR Page Fault Timeout auf Swap',
  '2026-12-16 09:04:10 WARN  Hohe CPU-Last erkannt',
];

const EXIT_CODE_SAMPLES = [
  {
    id: 'true',
    cmd: 'true',
    desc: 'Liefert immer Erfolg',
    stdout: '(leer)',
    stderr: '(leer)',
    exitCode: 0,
    detail: 'Rückgabewert 0 signalisiert in UNIX/Linux immer erfolgreiche Ausführung.',
  },
  {
    id: 'ls-ok',
    cmd: 'ls /etc/hostname',
    desc: 'Existierende Datei auflisten',
    stdout: '/etc/hostname',
    stderr: '(leer)',
    exitCode: 0,
    detail: 'Datei gefunden, Ausgabe landet auf stdout (FD 1), Exit-Code $? ist 0.',
  },
  {
    id: 'ls-fail',
    cmd: 'ls /existiert_nicht',
    desc: 'Nicht vorhandener Pfad',
    stdout: '(leer)',
    stderr: 'ls: Zugriff auf "/existiert_nicht" nicht möglich: Datei oder Verzeichnis nicht gefunden',
    exitCode: 2,
    detail: 'Fehlertext geht an stderr (FD 2), Exit-Code $? >= 1 (bei GNU ls: 2 für schweren Fehler).',
  },
  {
    id: 'grep-miss',
    cmd: 'grep "FEHLER" syslog.txt',
    desc: 'Suchmuster nicht gefunden',
    stdout: '(leer)',
    stderr: '(leer)',
    exitCode: 1,
    detail: 'Kein Fehler auf stderr, aber kein Treffer gefunden -> grep beendet sich mit Exit-Code 1.',
  },
  {
    id: 'not-found',
    cmd: 'gibtsnicht --help',
    desc: 'Kommando nicht im $PATH',
    stdout: '(leer)',
    stderr: 'bash: gibtsnicht: Kommando nicht gefunden',
    exitCode: 127,
    detail: 'Wird ein Programm im $PATH nicht gefunden, meldet die Shell typischerweise Exit-Code 127.',
  },
];

export const ShellSyscallLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): ShellTab => (t === 'pipeline' ? 'pipeline' : 'interrupts');
  const [activeTab, setActiveTab] = useState<ShellTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // --- Tab 1: Interrupt & User/System-Mode Stepper + Polling vs Interrupt ---
  const [scenarioId, setScenarioId] = useState<InterruptScenarioId>('syscall-read');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [ioCompareMode, setIoCompareMode] = useState<'polling' | 'interrupt'>('interrupt');
  const [eventSlot, setEventSlot] = useState<number>(7); // 1..10

  const scenario = useMemo(
    () => INTERRUPT_SCENARIOS.find((s) => s.id === scenarioId) ?? INTERRUPT_SCENARIOS[0],
    [scenarioId]
  );
  const currentStep = scenario.steps[stepIdx] ?? scenario.steps[0];

  const handleSelectScenario = (id: InterruptScenarioId) => {
    setScenarioId(id);
    setStepIdx(0);
  };

  // --- Tab 2: Pipeline & Data Streams Workbench ---
  const [preset, setPreset] = useState<PipelinePresetId>('redirect');
  const [combineStderr, setCombineStderr] = useState<boolean>(false);
  const [logLines, setLogLines] = useState<string[]>(INITIAL_LOG_LINES);
  const [cmd1Success, setCmd1Success] = useState<boolean>(true);
  const [chainOp, setChainOp] = useState<'&&' | ';'>('&&');
  const [userVar, setUserVar] = useState<string>('tux');
  const [selectedExitId, setSelectedExitId] = useState<string>('ls-fail');

  const toggleLogLineError = (index: number) => {
    setLogLines((prev) =>
      prev.map((line, i) => {
        if (i !== index) return line;
        if (line.includes('ERROR')) {
          return line.replace('ERROR', 'INFO ');
        }
        return line.replace('INFO ', 'ERROR').replace('WARN ', 'ERROR');
      })
    );
  };

  const errorMatches = useMemo(() => logLines.filter((l) => l.includes('ERROR')), [logLines]);
  const selectedExitSample = useMemo(
    () => EXIT_CODE_SAMPLES.find((s) => s.id === selectedExitId) ?? EXIT_CODE_SAMPLES[0],
    [selectedExitId]
  );

  // Compute FD summary & output for active pipeline preset
  const pipelineResult = useMemo(() => {
    if (preset === 'redirect') {
      const cmd = combineStderr
        ? 'ls /existiert /fehlt > all.txt 2>&1'
        : 'ls /existiert /fehlt > out.txt 2> err.txt';
      const stdoutLines = ['/existiert:', 'README.md  skript.sh'];
      const stderrLines = ['ls: Zugriff auf "/fehlt" nicht möglich: Datei oder Verzeichnis nicht gefunden'];
      return {
        cmd,
        exitCode: 2,
        stdinDesc: 'Nicht genutzt (Argumente kommen über argv)',
        stdoutDesc: combineStderr ? 'Umgeleitet in all.txt (> all.txt)' : 'Umgeleitet in out.txt (> out.txt)',
        stderrDesc: combineStderr
          ? 'Auf FD 1 umgeleitet (2>&1) -> landet ebenfalls in all.txt!'
          : 'Umgeleitet in err.txt (2> err.txt)',
        stdoutStream: combineStderr ? [...stdoutLines, ...stderrLines] : stdoutLines,
        stderrStream: combineStderr ? ['(leer – wurde über 2>&1 auf stdout gelenkt)'] : stderrLines,
        note: combineStderr
          ? 'Reihenfolge wichtig: Erst "> all.txt" setzt FD 1 auf die Datei, danach kopiert "2>&1" FD 2 auf dasselbe Ziel wie FD 1.'
          : 'stdout (1) und stderr (2) bleiben strikt getrennt: Reguläre Ergebnisse landen in out.txt, Fehlermeldungen separat in err.txt.',
      };
    }

    if (preset === 'pipe') {
      return {
        cmd: 'cat log.txt | grep ERROR | wc -l',
        exitCode: 0,
        stdinDesc: 'cat liest aus log.txt; grep & wc erhalten Daten über Pipe (stdout -> stdin)',
        stdoutDesc: 'Terminal (Endausgabe von wc -l)',
        stderrDesc: 'Terminal (Fehler der Teilschritte würden weiterhin sichtbar erscheinen)',
        stdoutStream: [`${errorMatches.length}`],
        stderrStream: ['(keine Fehler auf stderr)'],
        note: 'Eine Pipe "|" verknüpft ausschließlich stdout (FD 1) eines Kommandos mit stdin (FD 0) des nächsten. stderr (FD 2) läuft nicht durch die Pipe!',
      };
    }

    if (preset === 'and-chain') {
      const cmd = `make ${chainOp} ./programm`;
      const cmd1Exit = cmd1Success ? 0 : 2;
      const cmd2Runs = chainOp === ';' || cmd1Success;
      const finalExit = cmd2Runs ? 0 : cmd1Exit;
      const out: string[] = [];
      const err: string[] = [];
      if (cmd1Success) {
        out.push('[make] gcc -Wall main.c -o programm -> Build OK (Exit 0)');
      } else {
        err.push('[make] main.c:12: error: expected ";" before "}" -> Build fehlgeschlagen (Exit 2)');
      }
      if (cmd2Runs) {
        out.push('[./programm] Programm gestartet -> Ausgabe: Hallo BSN!');
      } else {
        out.push('( ./programm wurde NICHT ausgeführt, da cmd1 Exit-Code != 0 lieferte )');
      }
      return {
        cmd,
        exitCode: finalExit,
        stdinDesc: 'Tastatur (Standard)',
        stdoutDesc: 'Terminal (FD 1)',
        stderrDesc: 'Terminal (FD 2)',
        stdoutStream: out,
        stderrStream: err.length > 0 ? err : ['(keine Fehler)'],
        note:
          chainOp === '&&'
            ? '&& ist bedingte Ausführung: Kommando 2 startet NUR, wenn Kommando 1 den Exit-Code 0 ($? = 0) zurückgibt.'
            : '; ist rein sequentielle Ausführung: Kommando 2 läuft immer nach Kommando 1 – auch wenn Kommando 1 scheitert!',
      };
    }

    if (preset === 'quoting') {
      const safeUser = userVar.trim() || 'gast';
      return {
        cmd: `USER="${safeUser}"; echo "Hallo $USER" ; echo 'Hallo $USER' ; echo "Heute: $(date +%F)"`,
        exitCode: 0,
        stdinDesc: 'Nicht genutzt',
        stdoutDesc: 'Terminal (FD 1)',
        stderrDesc: 'Terminal (FD 2)',
        stdoutStream: [
          `Doppelte "..." : Hallo ${safeUser}    (Variable $USER wird ersetzt!)`,
          `Einfache '...' : Hallo $USER          (Alles wörtlich, keine Substitution!)`,
          `Kommando $(...) : Heute: 2026-12-16   (Befehl ausgeführt, Ausgabe eingesetzt)`,
        ],
        stderrStream: ['(keine Fehler)'],
        note: 'Im Shell-Verarbeitungszyklus wertet die Shell "..." noch für $Variablen und $(...) aus, während \'...\' jede Metazeichen-Ersetzung abschaltet.',
      };
    }

    return {
      cmd: `${selectedExitSample.cmd}; echo "Exit-Code: $?"`,
      exitCode: selectedExitSample.exitCode,
      stdinDesc: 'Standard (Tastatur / Datei)',
      stdoutDesc: 'Terminal (FD 1)',
      stderrDesc: 'Terminal (FD 2)',
      stdoutStream: [selectedExitSample.stdout, `Exit-Code: ${selectedExitSample.exitCode}`],
      stderrStream: [selectedExitSample.stderr],
      note: selectedExitSample.detail,
    };
  }, [preset, combineStderr, errorMatches.length, chainOp, cmd1Success, userVar, selectedExitSample]);

  const slotItems = useMemo(() => {
    return Array.from({ length: 10 }, (_, idx) => {
      const slot = idx + 1;
      if (ioCompareMode === 'polling') {
        if (slot < eventSlot) return { slot, kind: 'poll-miss' as const, label: 'Poll?' };
        if (slot === eventSlot) return { slot, kind: 'poll-hit' as const, label: 'Taste!' };
        return { slot, kind: 'work' as const, label: 'Rechnen' };
      }
      if (slot === eventSlot) return { slot, kind: 'isr' as const, label: 'IRQ!' };
      return { slot, kind: 'work' as const, label: 'Rechnen' };
    });
  }, [ioCompareMode, eventSlot]);

  return (
    <div className="lab-container">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Terminal size={18} />
            <span>Labor 1: Interrupts, Systemaufrufe &amp; Shell-Datenströme</span>
          </div>
          {!compact && (
            <div className="lab-subtitle">
              User-/System-Mode-Wechsel schrittweise verfolgen und Shell-Pipes, FD 0/1/2 sowie Exit-Codes live testen.
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 1</span>
      </div>

      <div className="lab-tabs" role="tablist" aria-label="Shell & Systemaufrufe Tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'interrupts'}
          className={`lab-tab ${activeTab === 'interrupts' ? 'active' : ''}`}
          onClick={() => setActiveTab('interrupts')}
        >
          <Cpu size={15} />
          User-/System-Mode &amp; Interrupts
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pipeline'}
          className={`lab-tab ${activeTab === 'pipeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('pipeline')}
        >
          <FileText size={15} />
          Shell-Pipeline &amp; Datenströme (FD 0/1/2)
        </button>
      </div>

      {activeTab === 'interrupts' ? (
        <div key="interrupts" className="lab-body lab-tab-panel">
          {/* Scenario selector */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '0.92rem' }}>Auslöser-Szenario wählen</strong>
              <span className="badge">{scenario.kindBadge}</span>
            </div>
            <div className="pill-row">
              {INTERRUPT_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`filter-pill ${sc.id === scenarioId ? 'active' : ''}`}
                  onClick={() => handleSelectScenario(sc.id)}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>{scenario.summary}</p>
          </div>

          {/* Stepper Controls + CPU Mode Badge */}
          <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
            <div className="lab-controls">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                disabled={stepIdx === 0}
              >
                <ChevronLeft size={15} />
                Zurück
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setStepIdx((s) => Math.min(scenario.steps.length - 1, s + 1))}
                disabled={stepIdx === scenario.steps.length - 1}
              >
                Nächster Schritt
                <ChevronRight size={15} />
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStepIdx(0)}>
                <RotateCcw size={14} />
                Reset
              </button>
            </div>

            <div key={`${scenarioId}-${stepIdx}`} className="token-pop" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                className={`badge ${currentStep.mode === 'SYSTEM' ? 'badge-warning' : 'badge-accent'}`}
                style={{ fontSize: '0.8rem', padding: '0.28rem 0.65rem' }}
              >
                {currentStep.mode === 'SYSTEM' ? <ShieldAlert size={14} /> : <ShieldCheck size={14} />}
                {currentStep.mode === 'SYSTEM'
                  ? 'SYSTEM-MODE (Kernel / Ring 0)'
                  : 'USER-MODE (Eingeschränkt / Ring 3)'}
              </span>
              <span className="badge">
                Schritt {stepIdx + 1} / {scenario.steps.length}
              </span>
            </div>
          </div>

          {/* 6-Phase Clickable Track */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '0.45rem' }}>
            {scenario.steps.map((st, idx) => {
              const isCurrent = idx === stepIdx;
              const isDone = idx < stepIdx;
              return (
                <button
                  key={st.phase}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '0.55rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: isCurrent
                      ? '1.5px solid var(--border-ink)'
                      : '1.5px solid var(--border-subtle)',
                    background: isCurrent
                      ? st.mode === 'SYSTEM'
                        ? 'var(--warning-soft)'
                        : 'var(--accent-soft)'
                      : isDone
                        ? 'var(--bg-subtle)'
                        : 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem' }}>
                    <span style={{ fontWeight: 700, color: st.mode === 'SYSTEM' ? 'var(--warning)' : 'var(--accent)' }}>
                      {st.mode}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>#{idx + 1}</span>
                  </div>
                  <span style={{ fontSize: '0.78rem', fontWeight: isCurrent ? 700 : 500, lineHeight: 1.25 }}>
                    {st.phase.replace(/^\d+\.\s*/, '')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Architecture + Register Snapshot */}
          <div className="lab-grid-2">
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              <strong style={{ fontSize: '0.88rem' }}>CPU &amp; Schutzmodus-Übergang</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <div
                  style={{
                    padding: '0.7rem',
                    borderRadius: 'var(--radius-sm)',
                    border:
                      currentStep.highlightBlock === 'user'
                        ? '1.5px solid var(--accent)'
                        : '1.5px solid var(--border-subtle)',
                    background: currentStep.highlightBlock === 'user' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent)' }}>User-Mode</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    Anwendungscode, eigener Adressraum, kein direkter Hardware-Zugriff
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.7rem',
                    borderRadius: 'var(--radius-sm)',
                    border:
                      currentStep.highlightBlock === 'kernel'
                        ? '1.5px solid var(--warning)'
                        : '1.5px solid var(--border-subtle)',
                    background: currentStep.highlightBlock === 'kernel' ? 'var(--warning-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--warning)' }}>System-Mode (Kernel)</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    Interrupt-Routine / Treiber, voller Zugriff auf CPU, RAM &amp; E/A
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <div
                  style={{
                    padding: '0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border:
                      currentStep.highlightBlock === 'bus'
                        ? '1.5px solid var(--playful)'
                        : '1.5px solid var(--border-subtle)',
                    background: currentStep.highlightBlock === 'bus' ? 'var(--playful-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--playful)' }}>Interrupt-Vektor &amp; Stack</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                    Sichert Rücksprungadresse (PC) &amp; Register vor Moduswechsel
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border:
                      currentStep.highlightBlock === 'hardware'
                        ? '1.5px solid var(--info)'
                        : '1.5px solid var(--border-subtle)',
                    background: currentStep.highlightBlock === 'hardware' ? 'var(--info-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--info)' }}>Transportbus &amp; Geräte</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                    Timer, Tastatur &amp; Platte melden asynchrone Ereignisse
                  </div>
                </div>
              </div>
            </div>

            <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ color: 'var(--code-muted)', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                CPU-Register-Zustand ({currentStep.triggerType})
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>Mode-Bit   : </span>
                <strong style={{ color: currentStep.mode === 'SYSTEM' ? 'var(--syn-preproc)' : 'var(--syn-type)' }}>
                  {currentStep.mode === 'SYSTEM' ? '1 (System-Mode)' : '0 (User-Mode)'}
                </strong>
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>PC         : </span>
                <span style={{ color: 'var(--syn-number)' }}>{currentStep.pc}</span>
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>Saved PC   : </span>
                <span style={{ color: 'var(--syn-string)' }}>{currentStep.savedPc}</span>
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>SP         : </span>
                <span>{currentStep.sp}</span>
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>Register   : </span>
                <span style={{ color: 'var(--syn-func)' }}>{currentStep.registers}</span>
              </div>
            </div>
          </div>

          <div className={`lab-status-banner reveal-soft ${currentStep.mode === 'SYSTEM' ? 'warning' : 'info'}`} key={`banner-${scenarioId}-${stepIdx}`}>
            <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{currentStep.action}</div>
            <div style={{ color: 'var(--text-secondary)' }}>{currentStep.explanation}</div>
          </div>

          {/* Polling vs. Interrupt Mini-Comparison */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
              <div>
                <strong style={{ fontSize: '0.9rem' }}>Vergleich: Polling vs. Interrupts</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Tastendruck trifft erst in Zeitslot {eventSlot} ein. Wie nutzt die CPU die Zeit davor?
                </div>
              </div>
              <div className="pill-row">
                <button
                  type="button"
                  className={`filter-pill ${ioCompareMode === 'polling' ? 'active' : ''}`}
                  onClick={() => setIoCompareMode('polling')}
                >
                  Polling (aktives Warten)
                </button>
                <button
                  type="button"
                  className={`filter-pill ${ioCompareMode === 'interrupt' ? 'active' : ''}`}
                  onClick={() => setIoCompareMode('interrupt')}
                >
                  Interrupt-gesteuert
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem', fontSize: '0.82rem' }}>
              <label htmlFor="event-slot-range" style={{ fontWeight: 600 }}>
                Ereignis-Zeitpunkt (Slot {eventSlot}/10):
              </label>
              <input
                id="event-slot-range"
                type="range"
                min={2}
                max={9}
                value={eventSlot}
                onChange={(e) => setEventSlot(Number(e.target.value))}
                style={{ width: '160px' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, minmax(0, 1fr))', gap: '0.35rem' }}>
              {slotItems.map((item) => {
                const bg =
                  item.kind === 'work'
                    ? 'var(--success-soft)'
                    : item.kind === 'poll-miss'
                      ? 'var(--danger-soft)'
                      : 'var(--warning-soft)';
                const border =
                  item.kind === 'work'
                    ? 'var(--success-border)'
                    : item.kind === 'poll-miss'
                      ? 'var(--danger-border)'
                      : 'var(--warning-border)';
                const color =
                  item.kind === 'work'
                    ? 'var(--success)'
                    : item.kind === 'poll-miss'
                      ? 'var(--danger)'
                      : 'var(--warning)';
                return (
                  <div
                    key={item.slot}
                    style={{
                      padding: '0.45rem 0.25rem',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${border}`,
                      background: bg,
                      textAlign: 'center',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color,
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', opacity: 0.8 }}>t{item.slot}</div>
                    <div>{item.label}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              {ioCompareMode === 'polling' ? (
                <span>
                  <strong style={{ color: 'var(--danger)' }}>Polling:</strong> Slots 1–{eventSlot - 1} werden mit
                  wiederholtem Nachfragen („Ereignis da?“) verschwendet — nur {10 - eventSlot} von 10 Slots bleiben für
                  echte Arbeit!
                </span>
              ) : (
                <span>
                  <strong style={{ color: 'var(--success)' }}>Interrupts:</strong> Die CPU rechnet in 9 von 10 Slots
                  produktiv und wird erst in Slot {eventSlot} gezielt für die Interrupt-Routine unterbrochen.
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div key="pipeline" className="lab-body lab-tab-panel">
          {/* Preset Picker */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>Shell-Szenario auswählen</strong>
            <div className="pill-row">
              <button
                type="button"
                className={`filter-pill ${preset === 'redirect' ? 'active' : ''}`}
                onClick={() => setPreset('redirect')}
              >
                ls &gt; out.txt 2&gt; err.txt
              </button>
              <button
                type="button"
                className={`filter-pill ${preset === 'pipe' ? 'active' : ''}`}
                onClick={() => setPreset('pipe')}
              >
                cat log.txt | grep ERROR | wc -l
              </button>
              <button
                type="button"
                className={`filter-pill ${preset === 'and-chain' ? 'active' : ''}`}
                onClick={() => setPreset('and-chain')}
              >
                cmd1 &amp;&amp; cmd2 vs. ;
              </button>
              <button
                type="button"
                className={`filter-pill ${preset === 'quoting' ? 'active' : ''}`}
                onClick={() => setPreset('quoting')}
              >
                &quot;$USER&quot; vs. &apos;$USER&apos;
              </button>
              <button
                type="button"
                className={`filter-pill ${preset === 'exit-code' ? 'active' : ''}`}
                onClick={() => setPreset('exit-code')}
              >
                Exit-Code $? Tester
              </button>
            </div>
          </div>

          {/* Preset-specific Interactive Controls */}
          {preset === 'redirect' && (
            <div className="lab-panel lab-controls" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <code>/existiert</code> liefert Treffer auf <strong>stdout (1)</strong>, <code>/fehlt</code> meldet Fehler auf{' '}
                <strong>stderr (2)</strong>.
              </span>
              <button
                type="button"
                className={`btn btn-sm ${combineStderr ? 'btn-primary' : ''}`}
                onClick={() => setCombineStderr((v) => !v)}
              >
                {combineStderr ? 'Aktiv: > all.txt 2>&1 (kombiniert)' : 'Umschalten auf 2>&1 (zusammenführen)'}
              </button>
            </div>
          )}

          {preset === 'pipe' && (
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ fontSize: '0.86rem' }}>Eingabedatei log.txt (Zeilen anklicken, um ERROR an/aus zu schalten):</strong>
                <span className="badge badge-accent">Treffer: {errorMatches.length} ERROR-Zeilen</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {logLines.map((line, idx) => {
                  const isErr = line.includes('ERROR');
                  return (
                    <button
                      key={`${idx}-${line}`}
                      type="button"
                      onClick={() => toggleLogLineError(idx)}
                      style={{
                        textAlign: 'left',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.79rem',
                        padding: '0.38rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        border: isErr ? '1.5px solid var(--danger-border)' : '1.5px solid var(--border-subtle)',
                        background: isErr ? 'var(--danger-soft)' : 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      {line}
                    </button>
                  );
                })}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem' }}>
                <span className="badge">cat log.txt (5 Zeilen)</span>
                <ArrowRight size={14} />
                <span className="badge badge-accent">grep ERROR ({errorMatches.length} Zeilen)</span>
                <ArrowRight size={14} />
                <span className="badge badge-success">wc -l (Ergebnis: {errorMatches.length})</span>
              </div>
            </div>
          )}

          {preset === 'and-chain' && (
            <div className="lab-panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Status von cmd1 (make):</span>
                <button
                  type="button"
                  className={`filter-pill ${cmd1Success ? 'active' : ''}`}
                  onClick={() => setCmd1Success(true)}
                >
                  Erfolg ($? = 0)
                </button>
                <button
                  type="button"
                  className={`filter-pill ${!cmd1Success ? 'active' : ''}`}
                  onClick={() => setCmd1Success(false)}
                >
                  Fehler ($? = 2)
                </button>
              </div>
              <div className="lab-controls">
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Operator:</span>
                <button
                  type="button"
                  className={`filter-pill ${chainOp === '&&' ? 'active' : ''}`}
                  onClick={() => setChainOp('&&')}
                >
                  &amp;&amp; (bedingt)
                </button>
                <button
                  type="button"
                  className={`filter-pill ${chainOp === ';' ? 'active' : ''}`}
                  onClick={() => setChainOp(';')}
                >
                  ; (sequentiell)
                </button>
              </div>
            </div>
          )}

          {preset === 'quoting' && (
            <div className="lab-panel lab-controls">
              <label htmlFor="shell-user-var" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Variable <code>USER=</code>
              </label>
              <input
                id="shell-user-var"
                type="text"
                className="input"
                value={userVar}
                onChange={(e) => setUserVar(e.target.value)}
                style={{ maxWidth: '210px' }}
                placeholder="z. B. tux"
              />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Vergleiche doppelte Anführungszeichen, einfache Anführungszeichen und <code>$(...)</code>.
              </span>
            </div>
          )}

          {preset === 'exit-code' && (
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <strong style={{ fontSize: '0.86rem' }}>Kommando zum Testen wählen:</strong>
              <div className="pill-row">
                {EXIT_CODE_SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`filter-pill ${s.id === selectedExitId ? 'active' : ''}`}
                    onClick={() => setSelectedExitId(s.id)}
                  >
                    <code>{s.cmd}</code>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Command & Exit Code Banner */}
          <div className="lab-mono-box" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <div>
              <span style={{ color: 'var(--syn-func)' }}>$ </span>
              <span>{pipelineResult.cmd}</span>
            </div>
            <div key={`${preset}-${pipelineResult.exitCode}-${errorMatches.length}`} className="token-pop">
              <span className={`badge ${pipelineResult.exitCode === 0 ? 'badge-success' : 'badge-danger'}`}>
                {pipelineResult.exitCode === 0 ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                Exit-Code $? = {pipelineResult.exitCode} ({pipelineResult.exitCode === 0 ? 'Erfolg' : 'Fehler >= 1'})
              </span>
            </div>
          </div>

          {/* 3 Standard File Descriptors */}
          <div className="lab-grid-3">
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge">FD 0 · stdin</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Standardeingabe</span>
              </div>
              <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{pipelineResult.stdinDesc}</div>
            </div>

            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-success">FD 1 · stdout</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{pipelineResult.stdoutDesc}</span>
              </div>
              <div className="lab-mono-box" style={{ padding: '0.55rem 0.7rem', fontSize: '0.78rem' }}>
                {pipelineResult.stdoutStream.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            </div>

            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-danger">FD 2 · stderr</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{pipelineResult.stderrDesc}</span>
              </div>
              <div className="lab-mono-box" style={{ padding: '0.55rem 0.7rem', fontSize: '0.78rem' }}>
                {pipelineResult.stderrStream.map((line, i) => (
                  <div key={i} style={{ color: line.startsWith('(') ? 'var(--code-muted)' : 'var(--syn-string)' }}>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lab-status-banner info reveal-soft" key={`pipe-note-${preset}-${combineStderr}-${cmd1Success}-${chainOp}-${selectedExitId}`}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--info)' }} />
              <span>{pipelineResult.note}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
