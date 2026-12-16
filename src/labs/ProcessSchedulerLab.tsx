import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GitBranch,
  Play,
  RotateCcw,
  SkipForward,
  Terminal,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type SchedulerTab = 'states' | 'scheduling' | 'fork';
type ProcessState = 'Neu' | 'Bereit' | 'Rechnend' | 'Blockiert' | 'Beendet';
type AlgoId = 'fcfs' | 'sjf' | 'rr' | 'priority';
type ForkScenarioId = 'fork-tree' | 'sleep-sync' | 'sleep-async' | 'ctrl-z-bg';

interface TransitionLog {
  id: number;
  event: string;
  from: ProcessState;
  to: ProcessState;
  ok: boolean;
  message: string;
}

interface SimProcess {
  id: string;
  name: string;
  burst: number;
  priority: number; // kleiner = höhere Priorität (1 = hoch, 4 = niedrig)
  colorVar: string;
}

interface GanttSlice {
  label: string;
  processId: string | 'CS';
  start: number;
  end: number;
  duration: number;
  colorVar: string;
  queueAfter: string[];
  detail: string;
}

const DEFAULT_PROCESSES: SimProcess[] = [
  { id: 'P1', name: 'Compiler', burst: 80, priority: 2, colorVar: 'var(--accent)' },
  { id: 'P2', name: 'Editor', burst: 20, priority: 1, colorVar: 'var(--playful)' },
  { id: 'P3', name: 'Backup', burst: 40, priority: 3, colorVar: 'var(--info)' },
  { id: 'P4', name: 'Logger', burst: 10, priority: 4, colorVar: 'var(--success)' },
];

const STATE_ORDER: ProcessState[] = ['Neu', 'Bereit', 'Rechnend', 'Blockiert', 'Beendet'];

const STATE_META: Record<ProcessState, { listName: string; desc: string; tone: string }> = {
  Neu: {
    listName: 'Erzeugungs-Phase (noch nicht in Bereit-Liste)',
    desc: 'Prozess wird gerade über fork() erzeugt und sein PCB initialisiert.',
    tone: 'var(--info)',
  },
  Bereit: {
    listName: 'Bereit-Liste (Ready Queue)',
    desc: 'Ausführbar, führt aber keinen Code aus — wartet auf CPU-Zuteilung durch Scheduler/Dispatcher.',
    tone: 'var(--accent)',
  },
  Rechnend: {
    listName: 'Rechnend-Liste (1 Prozess je CPU-Kern)',
    desc: 'Befehle laufen aktiv auf der CPU. Nur hier können Syscalls oder E/A-Anfragen ausgelöst werden!',
    tone: 'var(--playful)',
  },
  Blockiert: {
    listName: 'Blockiert-Liste (pro Ereignistyp eine Liste)',
    desc: 'Wartet auf externes Ereignis (z. B. Platte, Tastatur, Page Fault) und kann nicht weiterrechnen.',
    tone: 'var(--warning)',
  },
  Beendet: {
    listName: 'Terminiert (Exit-Code im PCB)',
    desc: 'Ausführung abgeschlossen; Ressourcen werden freigegeben.',
    tone: 'var(--success)',
  },
};

function computeSchedule(
  processes: SimProcess[],
  algo: AlgoId,
  quantum: number,
  dispatchTime: number
): {
  slices: GanttSlice[];
  metrics: {
    id: string;
    name: string;
    burst: number;
    priority: number;
    completion: number;
    waiting: number;
    turnaround: number;
  }[];
  totalTime: number;
  totalDispatchTime: number;
  avgWaiting: number;
} {
  const remaining = new Map<string, number>();
  const completion = new Map<string, number>();
  processes.forEach((p) => remaining.set(p.id, p.burst));

  const slices: GanttSlice[] = [];
  let time = 0;

  const pushDispatch = (nextId: string, queueNames: string[]) => {
    if (dispatchTime <= 0) return;
    slices.push({
      label: 'CS',
      processId: 'CS',
      start: time,
      end: time + dispatchTime,
      duration: dispatchTime,
      colorVar: 'var(--border-strong)',
      queueAfter: queueNames,
      detail: `Dispatcher sichert PCB und lädt Kontext von ${nextId} (${dispatchTime} ms Umschaltzeit).`,
    });
    time += dispatchTime;
  };

  if (algo === 'fcfs' || algo === 'sjf') {
    const ordered =
      algo === 'sjf'
        ? [...processes].sort((a, b) => a.burst - b.burst || a.id.localeCompare(b.id))
        : [...processes];

    ordered.forEach((proc, idx) => {
      const restQueue = ordered.slice(idx + 1).map((p) => p.id);
      if (idx > 0) {
        pushDispatch(proc.id, [proc.id, ...restQueue]);
      }
      const start = time;
      const end = start + proc.burst;
      slices.push({
        label: proc.id,
        processId: proc.id,
        start,
        end,
        duration: proc.burst,
        colorVar: proc.colorVar,
        queueAfter: restQueue,
        detail: `${proc.id} (${proc.name}) läuft komplett für ${proc.burst} ms (${
          algo === 'sjf' ? 'kürzeste Laufzeit zuerst' : 'Ankunftsreihenfolge'
        }).`,
      });
      time = end;
      completion.set(proc.id, end);
    });
  } else if (algo === 'rr') {
    const queue: SimProcess[] = [...processes];
    let lastPid: string | null = null;
    while (queue.length > 0) {
      const proc = queue.shift()!;
      const rem = remaining.get(proc.id) ?? 0;
      if (lastPid !== null && lastPid !== proc.id) {
        pushDispatch(proc.id, [proc.id, ...queue.map((q) => q.id)]);
      }
      const run = Math.min(quantum, rem);
      const start = time;
      const end = start + run;
      const newRem = rem - run;
      remaining.set(proc.id, newRem);
      if (newRem > 0) {
        queue.push(proc);
      } else {
        completion.set(proc.id, end);
      }
      slices.push({
        label: proc.id,
        processId: proc.id,
        start,
        end,
        duration: run,
        colorVar: proc.colorVar,
        queueAfter: queue.map((q) => `${q.id}(${remaining.get(q.id)}ms)`),
        detail:
          newRem > 0
            ? `${proc.id} rechnet ${run} ms -> Zeitscheibe abgelaufen, ${newRem} ms Rest -> zurück ans Ende der Bereit-Liste.`
            : `${proc.id} rechnet ${run} ms und beendet sich bei ${end} ms.`,
      });
      time = end;
      lastPid = proc.id;
    }
  } else {
    // Priority Scheduling (1 = höchste Priorität; RRS innerhalb gleicher Prioritätsstufe)
    const prioLevels = Array.from(new Set(processes.map((p) => p.priority))).sort((a, b) => a - b);
    let lastPid: string | null = null;
    for (const prio of prioLevels) {
      const groupQueue = processes.filter((p) => p.priority === prio);
      while (groupQueue.length > 0) {
        const proc = groupQueue.shift()!;
        const rem = remaining.get(proc.id) ?? 0;
        const waitingSameOrLower = [
          ...groupQueue.map((q) => q.id),
          ...processes.filter((p) => p.priority > prio && (remaining.get(p.id) ?? 0) > 0).map((p) => p.id),
        ];
        if (lastPid !== null && lastPid !== proc.id) {
          pushDispatch(proc.id, [proc.id, ...waitingSameOrLower]);
        }
        const run = Math.min(quantum, rem);
        const start = time;
        const end = start + run;
        const newRem = rem - run;
        remaining.set(proc.id, newRem);
        if (newRem > 0) {
          groupQueue.push(proc);
        } else {
          completion.set(proc.id, end);
        }
        slices.push({
          label: proc.id,
          processId: proc.id,
          start,
          end,
          duration: run,
          colorVar: proc.colorVar,
          queueAfter: [
            ...groupQueue.map((q) => `${q.id}(Prio ${q.priority})`),
            ...processes
              .filter((p) => p.priority > prio && (remaining.get(p.id) ?? 0) > 0)
              .map((p) => `${p.id}(Prio ${p.priority})`),
          ],
          detail: `Prioritätsstufe ${prio}: ${proc.id} läuft ${run} ms (Rest ${newRem} ms). Niedrigere Prioritäten warten.`,
        });
        time = end;
        lastPid = proc.id;
      }
    }
  }

  const metrics = processes.map((p) => {
    const comp = completion.get(p.id) ?? 0;
    const turnaround = comp; // arrival = 0
    const waiting = Math.max(0, turnaround - p.burst);
    return {
      id: p.id,
      name: p.name,
      burst: p.burst,
      priority: p.priority,
      completion: comp,
      waiting,
      turnaround,
    };
  });

  const totalDispatchTime = slices
    .filter((s) => s.processId === 'CS')
    .reduce((acc, s) => acc + s.duration, 0);
  const avgWaiting =
    metrics.length > 0 ? metrics.reduce((acc, m) => acc + m.waiting, 0) / metrics.length : 0;

  return {
    slices,
    metrics,
    totalTime: time,
    totalDispatchTime,
    avgWaiting,
  };
}

const FORK_CODE = [
  'pid_t pid = fork();',
  'if (pid < 0) {',
  '    perror("fork fehlgeschlagen");',
  '} else if (pid == 0) {',
  '    printf("Kind: PID=%d, PPID=%d\\n", getpid(), getppid());',
  '} else {',
  '    printf("Eltern: PID=%d, Kind-PID=%d\\n", getpid(), pid);',
  '}',
];

const FORK_STEPS = [
  {
    line: 0,
    title: 'Vor fork(): Ein Prozess läuft',
    parentState: 'Rechnend (PID 2000, PPID 1500)',
    childState: 'Existiert noch nicht',
    output: [] as string[],
    detail:
      'Nur der Elternprozess (PID 2000, gestartet von bash PID 1500) existiert im Adressraum.',
  },
  {
    line: 0,
    title: 'Systemaufruf fork() klont den Prozess',
    parentState: 'Rechnend (PID 2000 -> erhält Rückgabewert pid = 2001)',
    childState: 'Neu -> Bereit (PID 2001, PPID 2000 -> erhält pid = 0)',
    output: [] as string[],
    detail:
      'fork() erzeugt eine identische Kopie des Elternprozesses. Einziger Unterschied direkt nach dem Rücksprung: der Rückgabewert pid!',
  },
  {
    line: 3,
    title: 'Kind-Zweig: if (pid == 0) ist WAHR im Kind',
    parentState: 'Überspringt if (pid == 0), da pid = 2001 (> 0)',
    childState: 'Rechnend im Kind-Zweig (pid == 0)',
    output: ['Kind: PID=2001, PPID=2000'],
    detail:
      'Im Kindprozess liefert fork() immer 0 zurück. getppid() zeigt auf den Elternprozess (2000).',
  },
  {
    line: 6,
    title: 'Eltern-Zweig: else (pid > 0) ist WAHR im Elternprozess',
    parentState: 'Rechnend im Eltern-Zweig (pid == 2001)',
    childState: 'Fertig / Läuft parallel im Prozessbaum',
    output: ['Kind: PID=2001, PPID=2000', 'Eltern: PID=2000, Kind-PID=2001'],
    detail:
      'Der Elternprozess kennt über pid = 2001 sofort die PID seines Kindes (z. B. für wait() oder kill). Die Reihenfolge beider Ausgaben bestimmt der Scheduler!',
  },
];

export const ProcessSchedulerLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): SchedulerTab => {
    if (t === 'scheduling' || t === 'fork') return t;
    return 'states';
  };
  const [activeTab, setActiveTab] = useState<SchedulerTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // --- Tab 1: Process State Machine ---
  const [procState, setProcState] = useState<ProcessState>('Neu');
  const [lastBanner, setLastBanner] = useState<{
    tone: 'info' | 'success' | 'warning' | 'danger';
    title: string;
    detail: string;
  }>({
    tone: 'info',
    title: 'Prozess PID 1042 befindet sich im Zustand „Neu“',
    detail: 'Klicke auf „Prozess erzeugt“, um ihn in die Bereit-Liste einzureihen — oder teste direkt einen ungültigen Übergang.',
  });
  const [logs, setLogs] = useState<TransitionLog[]>([]);

  const attemptTransition = (
    eventLabel: string,
    expectedFrom: ProcessState,
    target: ProcessState,
    okMsg: string,
    forbiddenHint?: string
  ) => {
    if (procState === expectedFrom) {
      setProcState(target);
      setLastBanner({
        tone: target === 'Beendet' ? 'success' : target === 'Blockiert' ? 'warning' : 'info',
        title: `Übergang erfolgreich: ${expectedFrom} → ${target} (${eventLabel})`,
        detail: okMsg,
      });
      setLogs((prev) => [
        { id: Date.now() + Math.random(), event: eventLabel, from: procState, to: target, ok: true, message: okMsg },
        ...prev.slice(0, 6),
      ]);
      return;
    }

    const msg =
      forbiddenHint ??
      `Ereignis „${eventLabel}“ erfordert Ausgangszustand „${expectedFrom}“, aktueller Zustand ist aber „${procState}“.`;
    setLastBanner({
      tone: 'danger',
      title: `Ungültiger Übergang aus Zustand „${procState}“!`,
      detail: msg,
    });
    setLogs((prev) => [
      { id: Date.now() + Math.random(), event: eventLabel, from: procState, to: target, ok: false, message: msg },
      ...prev.slice(0, 6),
    ]);
  };

  const testForbiddenReadyToBlocked = () => {
    const explanation =
      'Verbotener Übergang (Übung 2, Aufg. 7): Ein Prozess wechselt nur in „Blockiert“, wenn er aktiv auf ein externes Ereignis (z. B. E/A-Systemaufruf) wartet. Um eine E/A-Operation anzufordern, muss der Prozess Befehle ausführen — das geht nur im Zustand „Rechnend“! Im Zustand „Bereit“ führt er keinen Code aus. Erlaubter Pfad: Bereit → Rechnend → Blockiert.';
    setLastBanner({
      tone: 'danger',
      title: 'BLOCKIERT: Direkter Übergang „Bereit → Blockiert“ existiert nicht!',
      detail: explanation,
    });
    setLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        event: 'Test: Bereit → Blockiert',
        from: procState,
        to: 'Blockiert',
        ok: false,
        message: explanation,
      },
      ...prev.slice(0, 6),
    ]);
  };

  const resetStates = () => {
    setProcState('Neu');
    setLogs([]);
    setLastBanner({
      tone: 'info',
      title: 'Zustandsautomat zurückgesetzt (Neu)',
      detail: 'Starte erneut mit „Prozess erzeugt (Neu → Bereit)“.',
    });
  };

  // --- Tab 2: Scheduling Simulator ---
  const [algo, setAlgo] = useState<AlgoId>('rr');
  const [quantum, setQuantum] = useState<number>(40);
  const [dispatchTime, setDispatchTime] = useState<number>(10);
  const [processes, setProcesses] = useState<SimProcess[]>(DEFAULT_PROCESSES);
  const [visibleSlices, setVisibleSlices] = useState<number>(999);

  const schedule = useMemo(
    () => computeSchedule(processes, algo, quantum, dispatchTime),
    [processes, algo, quantum, dispatchTime]
  );

  const clampedVisible = Math.min(visibleSlices, schedule.slices.length);
  const shownSlices = schedule.slices.slice(0, clampedVisible);
  const currentSlice = shownSlices[shownSlices.length - 1] ?? null;

  const cycleTotal = quantum + dispatchTime;
  const theoreticalOverhead = cycleTotal > 0 ? (dispatchTime / cycleTotal) * 100 : 0;
  const actualOverhead =
    schedule.totalTime > 0 ? (schedule.totalDispatchTime / schedule.totalTime) * 100 : 0;

  const updateProcessBurst = (id: string, delta: number) => {
    setProcesses((prev) =>
      prev.map((p) => (p.id === id ? { ...p, burst: Math.max(10, Math.min(120, p.burst + delta)) } : p))
    );
  };

  const updateProcessPrio = (id: string, prio: number) => {
    setProcesses((prev) => prev.map((p) => (p.id === id ? { ...p, priority: prio } : p)));
  };

  // --- Tab 3: fork() & Signals ---
  const [forkScenario, setForkScenario] = useState<ForkScenarioId>('fork-tree');
  const [forkStep, setForkStep] = useState<number>(0);
  const [ctrlZPhase, setCtrlZPhase] = useState<'running-fg' | 'stopped' | 'running-bg' | 'killed'>('running-fg');

  const activeForkStep = FORK_STEPS[forkStep] ?? FORK_STEPS[0];

  return (
    <div className="lab-container">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Cpu size={18} />
            <span>Labor 2: Prozesszustände, Scheduling &amp; fork()/Signale</span>
          </div>
          {!compact && (
            <div className="lab-subtitle">
              Zustandsübergänge testen, Scheduling-Gantt-Charts inkl. Dispatcher-Overhead berechnen und fork()/Signale nachvollziehen.
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 2</span>
      </div>

      <div className="lab-tabs" role="tablist" aria-label="Prozess- und Scheduling-Tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'states'}
          className={`lab-tab ${activeTab === 'states' ? 'active' : ''}`}
          onClick={() => setActiveTab('states')}
        >
          <Activity size={15} />
          Prozesszustände
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'scheduling'}
          className={`lab-tab ${activeTab === 'scheduling' ? 'active' : ''}`}
          onClick={() => setActiveTab('scheduling')}
        >
          <Play size={15} />
          CPU-Scheduling &amp; Gantt
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'fork'}
          className={`lab-tab ${activeTab === 'fork' ? 'active' : ''}`}
          onClick={() => setActiveTab('fork')}
        >
          <GitBranch size={15} />
          fork(), &amp; und Signale
        </button>
      </div>

      {activeTab === 'states' && (
        <div key="states" className="lab-body lab-tab-panel">
          {/* 5 States Visual Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.55rem' }}>
            {STATE_ORDER.map((state) => {
              const isActive = procState === state;
              const meta = STATE_META[state];
              return (
                <div
                  key={state}
                  className={isActive ? 'token-pop' : undefined}
                  style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: isActive ? '2px solid var(--border-ink)' : '1.5px solid var(--border-subtle)',
                    background: isActive ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                    boxShadow: isActive ? 'var(--shadow-tactile)' : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.9rem', color: isActive ? meta.tone : 'var(--text-primary)' }}>
                      {state}
                    </strong>
                    {isActive && <span className="badge badge-accent">Aktiv</span>}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                    {meta.desc}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Transition Event Triggers */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '0.9rem' }}>Ereignis auslösen (Zustandsübergang testen)</strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetStates}>
                <RotateCcw size={14} />
                Prozess neu starten
              </button>
            </div>
            <div className="lab-controls">
              <button
                type="button"
                className={`btn btn-sm ${procState === 'Neu' ? 'btn-primary' : ''}`}
                onClick={() =>
                  attemptTransition(
                    'Prozess erzeugt',
                    'Neu',
                    'Bereit',
                    'PCB fertig initialisiert; Prozess wurde in die Bereit-Liste eingetragen.'
                  )
                }
              >
                1. Prozess erzeugt (Neu → Bereit)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${procState === 'Bereit' ? 'btn-primary' : ''}`}
                onClick={() =>
                  attemptTransition(
                    'CPU zugeteilt',
                    'Bereit',
                    'Rechnend',
                    'Scheduler wählt Prozess aus der Bereit-Liste, Dispatcher lädt Register aus dem PCB.'
                  )
                }
              >
                2. CPU zugeteilt (Bereit → Rechnend)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${procState === 'Rechnend' ? 'btn-primary' : ''}`}
                onClick={() =>
                  attemptTransition(
                    'Zeitscheibe abgelaufen',
                    'Rechnend',
                    'Bereit',
                    'Timer-Interrupt! CPU wird entzogen; Prozess kehrt in die Bereit-Liste zurück.'
                  )
                }
              >
                3. Zeitscheibe abgelaufen (Rechnend → Bereit)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${procState === 'Rechnend' ? 'btn-primary' : ''}`}
                onClick={() =>
                  attemptTransition(
                    'E/A-Anfrage',
                    'Rechnend',
                    'Blockiert',
                    'Prozess hat z. B. read() aufgerufen und wartet in einer Blockiert-Liste auf das Gerät.'
                  )
                }
              >
                4. E/A-Anfrage (Rechnend → Blockiert)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${procState === 'Blockiert' ? 'btn-primary' : ''}`}
                onClick={() =>
                  attemptTransition(
                    'E/A fertig',
                    'Blockiert',
                    'Bereit',
                    'Geräte-Interrupt meldet Abschluss! Prozess wandert in die Bereit-Liste (nicht direkt auf die CPU!).',
                    'Nur ein „Blockiert“er Prozess kann durch ein fertiges Ereignis wieder „Bereit“ werden.'
                  )
                }
              >
                5. E/A fertig (Blockiert → Bereit)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${procState === 'Rechnend' ? 'btn-success' : ''}`}
                onClick={() =>
                  attemptTransition(
                    'Exit',
                    'Rechnend',
                    'Beendet',
                    'Programmende / exit(0) erreicht. Ressourcen werden vom Betriebssystem freigegeben.'
                  )
                }
              >
                6. Exit (Rechnend → Beendet)
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{ borderColor: 'var(--danger-border)', color: 'var(--danger)' }}
                onClick={testForbiddenReadyToBlocked}
              >
                <Ban size={14} />
                Verboten: Bereit → Blockiert testen
              </button>
            </div>
          </div>

          <div className={`lab-status-banner reveal-soft ${lastBanner.tone}`} key={lastBanner.title + logs.length}>
            <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{lastBanner.title}</div>
            <div style={{ color: 'var(--text-secondary)' }}>{lastBanner.detail}</div>
          </div>

          {/* PCB + Log */}
          <div className="lab-grid-2">
            <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div style={{ color: 'var(--code-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                Prozesskontrollblock (PCB) — Live
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>PID / PPID   : </span>
                <span style={{ color: 'var(--syn-number)' }}>1042</span> / 1001
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>Zustand      : </span>
                <strong style={{ color: 'var(--syn-type)' }}>{procState}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>Prozessliste : </span>
                <span>{STATE_META[procState].listName}</span>
              </div>
              <div>
                <span style={{ color: 'var(--code-muted)' }}>PC (Register): </span>
                <span style={{ color: 'var(--syn-func)' }}>
                  {procState === 'Rechnend' ? '0x00401A44 (läuft)' : '0x00401A44 (im PCB gesichert)'}
                </span>
              </div>
            </div>

            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <strong style={{ fontSize: '0.86rem' }}>Protokoll der Übergänge</strong>
              {logs.length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>
                  Noch keine Übergänge ausgelöst.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {logs.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        fontSize: '0.78rem',
                        padding: '0.35rem 0.55rem',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${item.ok ? 'var(--success-border)' : 'var(--danger-border)'}`,
                        background: item.ok ? 'var(--success-soft)' : 'var(--danger-soft)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                      }}
                    >
                      <span>
                        <strong>{item.event}</strong> ({item.from} → {item.to})
                      </span>
                      <span style={{ fontWeight: 700, color: item.ok ? 'var(--success)' : 'var(--danger)' }}>
                        {item.ok ? 'OK' : 'VERBOTEN'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'scheduling' && (
        <div key="scheduling" className="lab-body lab-tab-panel">
          {/* Algorithm & Parameter Controls */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '0.92rem' }}>Scheduling-Verfahren &amp; Parameter</strong>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setProcesses(DEFAULT_PROCESSES);
                  setQuantum(40);
                  setDispatchTime(10);
                  setVisibleSlices(999);
                }}
              >
                <RotateCcw size={14} />
                Übung-2-Standard (q=40 ms, d=10 ms)
              </button>
            </div>

            <div className="pill-row">
              {(
                [
                  { id: 'fcfs', label: 'FCFS / FIFO (nicht-verdrängend)' },
                  { id: 'sjf', label: 'SJF (Shortest Job First)' },
                  { id: 'rr', label: 'Round Robin (Zeitscheiben)' },
                  { id: 'priority', label: 'Priority Scheduling' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`filter-pill ${algo === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setAlgo(item.id);
                    setVisibleSlices(999);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="lab-grid-2">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem' }}>
                  <span>
                    <strong>Zeitscheibe q</strong> (für Round Robin &amp; Priority)
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{quantum} ms</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={quantum}
                  onChange={(e) => {
                    setQuantum(Number(e.target.value));
                    setVisibleSlices(999);
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem' }}>
                  <span>
                    <strong>Dispatcher-Umschaltzeit d</strong>
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{dispatchTime} ms</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={dispatchTime}
                  onChange={(e) => {
                    setDispatchTime(Number(e.target.value));
                    setVisibleSlices(999);
                  }}
                />
              </div>
            </div>

            {/* Process Burst & Priority Editors */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.5rem' }}>
              {processes.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '0.55rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-subtle)',
                    background: 'var(--bg-surface)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                    fontSize: '0.8rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, color: p.colorVar }}>
                      {p.id} · {p.name}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{p.burst} ms</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.3rem' }}>
                    <div className="lab-controls" style={{ gap: '0.25rem' }}>
                      <button type="button" className="btn btn-sm" onClick={() => updateProcessBurst(p.id, -10)}>
                        -10
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => updateProcessBurst(p.id, 10)}>
                        +10
                      </button>
                    </div>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}>
                      Prio:
                      <select
                        value={p.priority}
                        onChange={(e) => updateProcessPrio(p.id, Number(e.target.value))}
                        style={{
                          background: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-strong)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '0.12rem 0.25rem',
                          fontSize: '0.75rem',
                        }}
                      >
                        <option value={1}>1 (Hoch)</option>
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                        <option value={4}>4 (Niedrig)</option>
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Metrics Strip (including exact Übung 2 Aufg. 3b Overhead formula) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.6rem' }}>
            <div className="lab-panel" style={{ padding: '0.75rem 0.9rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Gesamtdauer (inkl. CS)</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700 }}>
                {schedule.totalTime} ms
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)' }}>
                davon {schedule.totalDispatchTime} ms Dispatcher
              </div>
            </div>

            <div className="lab-panel" style={{ padding: '0.75rem 0.9rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Zyklus-Overhead d / (q + d)
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--playful)' }}>
                {theoreticalOverhead.toFixed(1)} %
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)' }}>
                {dispatchTime} / ({quantum} + {dispatchTime}) = {dispatchTime}/{cycleTotal} ms
              </div>
            </div>

            <div className="lab-panel" style={{ padding: '0.75rem 0.9rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Realer Gantt-Overhead
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700 }}>
                {actualOverhead.toFixed(1)} %
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)' }}>
                {schedule.totalDispatchTime} ms / {schedule.totalTime} ms
              </div>
            </div>

            <div className="lab-panel" style={{ padding: '0.75rem 0.9rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Ø Wartezeit</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent)' }}>
                {schedule.avgWaiting.toFixed(1)} ms
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-tertiary)' }}>über {processes.length} Prozesse</div>
            </div>
          </div>

          {/* Stepper Controls for Gantt */}
          <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
            <div className="lab-controls">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setVisibleSlices((v) => Math.max(1, Math.min(v, schedule.slices.length) - 1))}
                disabled={clampedVisible <= 1}
              >
                <ChevronLeft size={15} />
                Schritt zurück
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setVisibleSlices((v) => Math.min(schedule.slices.length, v + 1))}
                disabled={clampedVisible >= schedule.slices.length}
              >
                Nächster Takt
                <ChevronRight size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setVisibleSlices(schedule.slices.length)}
                disabled={clampedVisible >= schedule.slices.length}
              >
                <SkipForward size={14} />
                Alle
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setVisibleSlices(1)}>
                <RotateCcw size={14} />
                Schritt 1
              </button>
            </div>
            <span className="badge">
              Takt {clampedVisible} / {schedule.slices.length}
            </span>
          </div>

          {/* Gantt Chart */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <strong style={{ fontSize: '0.88rem' }}>Gantt-Diagramm (CPU-Belegung &amp; Dispatcher CS)</strong>
            <div
              style={{
                display: 'flex',
                width: '100%',
                minHeight: '54px',
                borderRadius: 'var(--radius-sm)',
                border: '1.5px solid var(--border-strong)',
                overflow: 'hidden',
                background: 'var(--bg-subtle)',
              }}
            >
              {shownSlices.map((sl, idx) => {
                const widthPct = schedule.totalTime > 0 ? (sl.duration / schedule.totalTime) * 100 : 0;
                const isCs = sl.processId === 'CS';
                const isCurrent = idx === shownSlices.length - 1;
                return (
                  <div
                    key={`${sl.processId}-${sl.start}-${idx}`}
                    title={`${sl.label}: ${sl.start}–${sl.end} ms (${sl.duration} ms)`}
                    style={{
                      width: `${widthPct}%`,
                      minWidth: isCs ? '18px' : '28px',
                      background: isCs ? 'var(--bg-muted)' : sl.colorVar,
                      color: isCs ? 'var(--text-secondary)' : 'var(--text-inverse)',
                      borderRight: '1px solid var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.2rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      opacity: isCurrent ? 1 : 0.9,
                    }}
                  >
                    <span>{sl.label}</span>
                    <span style={{ fontSize: '0.65rem', opacity: 0.88 }}>{sl.duration}</span>
                  </div>
                );
              })}
            </div>
            {currentSlice && (
              <div className="lab-status-banner info reveal-soft" key={`slice-${clampedVisible}-${algo}`}>
                <strong>
                  [{currentSlice.start}–{currentSlice.end} ms] {currentSlice.label}:
                </strong>{' '}
                {currentSlice.detail}
                {currentSlice.queueAfter.length > 0 && (
                  <div style={{ fontSize: '0.8rem', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                    Bereit-Liste danach: <code>{currentSlice.queueAfter.join(' → ')}</code>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Warnings / Exam Tips */}
          {algo === 'rr' && quantum >= 80 && (
            <div className="lab-status-banner warning">
              <strong>Klausur-Hinweis (Übung 2, Aufg. 3c):</strong> Eine sehr große Zeitscheibe (≥ {quantum} ms) senkt
              zwar den Dispatcher-Overhead, verschlechtert aber das Antwortverhalten (Interaktivität) spürbar — GUI-Prozesse
              ruckeln!
            </div>
          )}
          {algo === 'sjf' && (
            <div className="lab-status-banner success">
              <strong>Warum SJF die Ø Wartezeit minimiert (Übung 2, Aufg. 3a):</strong> Der erste Prozess geht{' '}
              <code>n</code>-mal in die Wartezeitsumme ein, der zweite <code>(n-1)</code>-mal usw. Sortiert man nach
              aufsteigender Ausführungszeit, erhalten die kleinsten Zeiten die größten Multiplikatoren!
            </div>
          )}
          {algo === 'priority' && (
            <div className="lab-status-banner warning">
              <strong>Starvation-Risiko:</strong> Treffen laufend neue Prozesse mit hoher Priorität (z. B. Prio 1) ein,
              können Prozesse mit niedriger Priorität (Prio 4) verhungern. Mit <code>nice</code> kann ein Benutzer die
              Priorität freiwillig senken.
            </div>
          )}

          {/* Per-Process Metrics Table */}
          <div className="lab-panel" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid var(--border-subtle)', textAlign: 'left' }}>
                  <th style={{ padding: '0.45rem' }}>Prozess</th>
                  <th style={{ padding: '0.45rem' }}>Laufzeit</th>
                  <th style={{ padding: '0.45rem' }}>Prio</th>
                  <th style={{ padding: '0.45rem' }}>Fertig bei</th>
                  <th style={{ padding: '0.45rem' }}>Wartezeit</th>
                  <th style={{ padding: '0.45rem' }}>Durchlaufzeit</th>
                </tr>
              </thead>
              <tbody>
                {schedule.metrics.map((m) => (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.45rem', fontWeight: 700 }}>
                      {m.id} ({m.name})
                    </td>
                    <td style={{ padding: '0.45rem', fontFamily: 'var(--font-mono)' }}>{m.burst} ms</td>
                    <td style={{ padding: '0.45rem', fontFamily: 'var(--font-mono)' }}>{m.priority}</td>
                    <td style={{ padding: '0.45rem', fontFamily: 'var(--font-mono)' }}>{m.completion} ms</td>
                    <td style={{ padding: '0.45rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontWeight: 700 }}>
                      {m.waiting} ms
                    </td>
                    <td style={{ padding: '0.45rem', fontFamily: 'var(--font-mono)' }}>{m.turnaround} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'fork' && (
        <div key="fork" className="lab-body lab-tab-panel">
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>Szenario wählen (UNIX-Prozesse, &amp; und Signale)</strong>
            <div className="pill-row">
              <button
                type="button"
                className={`filter-pill ${forkScenario === 'fork-tree' ? 'active' : ''}`}
                onClick={() => {
                  setForkScenario('fork-tree');
                  setForkStep(0);
                }}
              >
                pid_t pid = fork(); (Eltern vs. Kind)
              </button>
              <button
                type="button"
                className={`filter-pill ${forkScenario === 'sleep-sync' ? 'active' : ''}`}
                onClick={() => setForkScenario('sleep-sync')}
              >
                sleep 10 (Übung 2 Aufg. 9a)
              </button>
              <button
                type="button"
                className={`filter-pill ${forkScenario === 'sleep-async' ? 'active' : ''}`}
                onClick={() => setForkScenario('sleep-async')}
              >
                sleep 10&amp; (Übung 2 Aufg. 9b/c)
              </button>
              <button
                type="button"
                className={`filter-pill ${forkScenario === 'ctrl-z-bg' ? 'active' : ''}`}
                onClick={() => {
                  setForkScenario('ctrl-z-bg');
                  setCtrlZPhase('running-fg');
                }}
              >
                STRG+Z → bg (Übung 2 Aufg. 4)
              </button>
            </div>
          </div>

          {forkScenario === 'fork-tree' && (
            <>
              <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
                <div className="lab-controls">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setForkStep((s) => Math.max(0, s - 1))}
                    disabled={forkStep === 0}
                  >
                    <ChevronLeft size={15} />
                    Zurück
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setForkStep((s) => Math.min(FORK_STEPS.length - 1, s + 1))}
                    disabled={forkStep === FORK_STEPS.length - 1}
                  >
                    Nächster Schritt
                    <ChevronRight size={15} />
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForkStep(0)}>
                    <RotateCcw size={14} />
                    Reset
                  </button>
                </div>
                <span className="badge badge-accent">
                  Schritt {forkStep + 1} / {FORK_STEPS.length}
                </span>
              </div>

              <div className="lab-grid-2">
                <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <div style={{ color: 'var(--code-muted)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                    C-Programm (fork-Verzweigung)
                  </div>
                  {FORK_CODE.map((line, i) => {
                    const hl = i === activeForkStep.line;
                    return (
                      <div
                        key={i}
                        style={{
                          padding: '0.15rem 0.45rem',
                          borderRadius: 'var(--radius-sm)',
                          background: hl ? 'var(--code-line-highlight)' : 'transparent',
                          color: hl ? 'var(--syn-type)' : 'var(--code-text)',
                        }}
                      >
                        <span style={{ color: 'var(--code-muted)', marginRight: '0.6rem' }}>{i + 1}</span>
                        {line}
                      </div>
                    );
                  })}
                </div>

                <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <strong style={{ fontSize: '0.88rem' }}>Prozessbaum (pstree-Ansicht)</strong>
                  <div className="lab-mono-box" style={{ fontSize: '0.78rem', lineHeight: 1.55 }}>
                    <div>init / systemd (PID 1)  ← einziger Prozess ohne fork()</div>
                    <div>  └─ bash (PID 1500)</div>
                    <div style={{ color: 'var(--syn-type)' }}>
                      {'       '}└─ eltern_prog (PID 2000) — {activeForkStep.parentState}
                    </div>
                    {forkStep >= 1 && (
                      <div style={{ color: 'var(--syn-func)' }}>
                        {'            '}└─ kind_prog (PID 2001, PPID 2000) — {activeForkStep.childState}
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: '0.82rem' }}>
                    <strong>Konsolenausgabe:</strong>
                    <div className="lab-mono-box" style={{ marginTop: '0.3rem', padding: '0.5rem 0.7rem' }}>
                      {activeForkStep.output.length === 0 ? (
                        <span style={{ color: 'var(--code-muted)' }}>(noch keine Ausgabe)</span>
                      ) : (
                        activeForkStep.output.map((o, idx) => <div key={idx}>{o}</div>)
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lab-status-banner info reveal-soft" key={`fork-${forkStep}`}>
                <strong>{activeForkStep.title}:</strong> {activeForkStep.detail}
              </div>
            </>
          )}

          {(forkScenario === 'sleep-sync' || forkScenario === 'sleep-async') && (
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="lab-mono-box">
                <div>#!/bin/bash</div>
                <div>{forkScenario === 'sleep-sync' ? 'sleep 10' : 'sleep 10 &'}</div>
                <div>echo &quot;Meldung nach sleep!&quot;</div>
              </div>

              <div className="lab-grid-2">
                <div className="lab-panel" style={{ background: 'var(--bg-surface)' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>Zeit bis zur Meldung</div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.35rem',
                      fontWeight: 700,
                      color: forkScenario === 'sleep-sync' ? 'var(--warning)' : 'var(--success)',
                      margin: '0.2rem 0',
                    }}
                  >
                    {forkScenario === 'sleep-sync' ? '10 Sekunden (synchron)' : '0 Sekunden — sofort! (asynchron)'}
                  </div>
                  <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                    {forkScenario === 'sleep-sync'
                      ? 'Ohne & wartet das Skript synchron auf die Beendigung von sleep 10, erst danach läuft echo.'
                      : 'Mit & startet sleep 10 als Hintergrundprozess. Das Hauptskript führt echo sofort aus und beendet sich.'}
                  </div>
                </div>

                <div className="lab-mono-box" style={{ fontSize: '0.79rem', lineHeight: 1.55 }}>
                  <div style={{ color: 'var(--code-muted)' }}>Prozessbaum &amp; Elternprozess (Aufg. 9c):</div>
                  <div>bash (PID 1500)</div>
                  <div>  └─ mein_skript.sh (PID 2400, PPID 1500)</div>
                  <div style={{ color: 'var(--syn-func)' }}>
                    {'       '}└─ sleep 10 (PID 2401, PPID 2400)
                  </div>
                  <div style={{ color: 'var(--code-muted)', marginTop: '0.35rem' }}>
                    {forkScenario === 'sleep-async'
                      ? 'Hinweis: Endet mein_skript.sh vor sleep 10, wird sleep 10 vom System-Prozess (init/systemd, PID 1) adoptiert.'
                      : 'Elternprozess von sleep ist mein_skript.sh, weil es den Kindprozess per fork/exec gestartet hat.'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {forkScenario === 'ctrl-z-bg' && (
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ fontSize: '0.9rem' }}>
                  Szenario: &amp; vergessen beim Start von <code>render_video</code> — mit Signalen retten!
                </strong>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setCtrlZPhase('running-fg')}
                >
                  <RotateCcw size={14} />
                  Zurücksetzen
                </button>
              </div>

              <div className="lab-controls">
                <button
                  type="button"
                  className={`btn btn-sm ${ctrlZPhase === 'running-fg' ? 'btn-primary' : ''}`}
                  onClick={() => setCtrlZPhase('stopped')}
                  disabled={ctrlZPhase !== 'running-fg'}
                >
                  STRG + Z drücken (suspend)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${ctrlZPhase === 'stopped' ? 'btn-primary' : ''}`}
                  onClick={() => setCtrlZPhase('running-bg')}
                  disabled={ctrlZPhase !== 'stopped'}
                >
                  <code>bg</code> eingeben (Hintergrund)
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setCtrlZPhase('running-fg')}
                  disabled={ctrlZPhase !== 'stopped' && ctrlZPhase !== 'running-bg'}
                >
                  <code>fg</code> eingeben (Vordergrund)
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ borderColor: 'var(--danger-border)', color: 'var(--danger)' }}
                  onClick={() => setCtrlZPhase('killed')}
                  disabled={ctrlZPhase === 'killed'}
                >
                  STRG + C / <code>kill</code> (abbrechen)
                </button>
              </div>

              <div className="lab-grid-2">
                <div className="lab-mono-box" style={{ lineHeight: 1.6 }}>
                  <div>$ ./render_video   <span style={{ color: 'var(--code-muted)' }}>(ups, &amp; vergessen!)</span></div>
                  {ctrlZPhase === 'running-fg' && (
                    <div style={{ color: 'var(--syn-preproc)' }}>
                      [Terminal blockiert — Eingaben warten auf Beendigung von render_video...]
                    </div>
                  )}
                  {ctrlZPhase !== 'running-fg' && (
                    <div>^Z  [1]+  Angehalten (Stopped)    ./render_video</div>
                  )}
                  {ctrlZPhase === 'running-bg' && (
                    <>
                      <div>$ bg</div>
                      <div style={{ color: 'var(--syn-func)' }}>[1]+ ./render_video &amp;</div>
                      <div>$ <span style={{ color: 'var(--syn-type)' }}>_ (Shell wieder frei!)</span></div>
                    </>
                  )}
                  {ctrlZPhase === 'killed' && (
                    <div style={{ color: 'var(--syn-string)' }}>
                      ^C / SIGTERM -&gt; Prozess PID 3100 beendet. $ _ (Shell frei)
                    </div>
                  )}
                  {ctrlZPhase === 'stopped' && (
                    <div>$ <span style={{ color: 'var(--syn-type)' }}>_ (Shell frei, Prozess pausiert!)</span></div>
                  )}
                </div>

                <div
                  className={`lab-status-banner ${
                    ctrlZPhase === 'running-fg'
                      ? 'warning'
                      : ctrlZPhase === 'running-bg'
                        ? 'success'
                        : ctrlZPhase === 'killed'
                          ? 'danger'
                          : 'info'
                  }`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    {ctrlZPhase === 'running-bg' ? (
                      <CheckCircle2 size={16} />
                    ) : ctrlZPhase === 'running-fg' ? (
                      <AlertTriangle size={16} />
                    ) : (
                      <Terminal size={16} />
                    )}
                    <span>
                      {ctrlZPhase === 'running-fg' && 'Status: Vordergrund (Terminal blockiert)'}
                      {ctrlZPhase === 'stopped' && 'Status: Angehalten durch STRG+Z (suspend)'}
                      {ctrlZPhase === 'running-bg' && 'Status: Läuft im Hintergrund (bg) — Ziel erreicht!'}
                      {ctrlZPhase === 'killed' && 'Status: Abgebrochen durch kill / STRG+C'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {ctrlZPhase === 'running-fg' &&
                      'Ohne & blockiert das Terminal. Drücke STRG+Z, um den Prozess anzuhalten.'}
                    {ctrlZPhase === 'stopped' &&
                      'STRG+Z sendet das suspend-Signal. Der Prozess pausiert; mit „bg“ läuft er im Hintergrund weiter, mit „fg“ wieder im Vordergrund.'}
                    {ctrlZPhase === 'running-bg' &&
                      'Perfekt! Genau so rettet man einen Prozess ohne & in den Hintergrund (Übung 2, Aufg. 4). Mit „jobs“ siehst du ihn jederzeit.'}
                    {ctrlZPhase === 'killed' &&
                      'STRG+C bzw. kill sendet ein Beendigungssignal und bricht den Prozess ab.'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
