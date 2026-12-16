import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Layers,
  MemoryStick,
  Plus,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type VmTab = 'paging' | 'partitions' | 'replacement';
type PagingPresetId = 'ue3-a6' | 'ue3-a4';
type FitStrategy = 'first-fit' | 'best-fit' | 'next-fit';
type ReplaceAlgo = 'fifo' | 'lru' | 'optimal';

interface PageTableEntry {
  pageBin: string;
  pageDec: number;
  present: boolean;
  frameBin: string;
  frameDec: number | null;
}

const INITIAL_A6_PAGE_TABLE: PageTableEntry[] = [
  { pageBin: '000', pageDec: 0, present: false, frameBin: '--', frameDec: null },
  { pageBin: '001', pageDec: 1, present: true, frameBin: '01', frameDec: 1 },
  { pageBin: '010', pageDec: 2, present: true, frameBin: '11', frameDec: 3 },
  { pageBin: '011', pageDec: 3, present: true, frameBin: '00', frameDec: 0 },
  { pageBin: '100', pageDec: 4, present: true, frameBin: '10', frameDec: 2 },
  { pageBin: '101', pageDec: 5, present: false, frameBin: '--', frameDec: null },
  { pageBin: '110', pageDec: 6, present: false, frameBin: '--', frameDec: null },
  { pageBin: '111', pageDec: 7, present: false, frameBin: '--', frameDec: null },
];

const A6_SAMPLES = [
  { label: 'Aufg. 6b (1): 0110001101001', bin: '0110001101001' },
  { label: 'Aufg. 6b (2): 1001001111000', bin: '1001001111000' },
  { label: 'Aufg. 6b (3): 1010111001111 (Page Fault)', bin: '1010111001111' },
];

const A4_SAMPLES = [
  { label: 'Adresse 20.000 (0x00004E20)', value: 20000 },
  { label: 'Adresse 65.536 (0x00010000)', value: 65536 },
  { label: 'Adresse 1.000.000 (0x000F4240)', value: 1000000 },
];

interface RamBlock {
  id: string;
  kind: 'free' | 'process';
  label: string;
  size: number;
  start: number;
}

const TOTAL_RAM_KB = 256;

const INITIAL_RAM_BLOCKS: RamBlock[] = [
  { id: 'b1', kind: 'free', label: 'Frei', size: 24, start: 0 },
  { id: 'b2', kind: 'process', label: 'P1 (Shell)', size: 40, start: 24 },
  { id: 'b3', kind: 'free', label: 'Frei', size: 52, start: 64 },
  { id: 'b4', kind: 'process', label: 'P2 (Editor)', size: 32, start: 116 },
  { id: 'b5', kind: 'free', label: 'Frei', size: 32, start: 148 },
  { id: 'b6', kind: 'process', label: 'P3 (Compiler)', size: 44, start: 180 },
  { id: 'b7', kind: 'free', label: 'Frei', size: 32, start: 224 },
];

function normalizeBlocks(blocks: RamBlock[]): RamBlock[] {
  const merged: RamBlock[] = [];
  let cursor = 0;
  for (const b of blocks) {
    if (b.size <= 0) continue;
    const prev = merged[merged.length - 1];
    if (b.kind === 'free' && prev && prev.kind === 'free') {
      prev.size += b.size;
    } else {
      merged.push({ ...b, start: cursor });
    }
    cursor += b.size;
  }
  let pos = 0;
  return merged.map((b, idx) => {
    const out = { ...b, start: pos, id: b.kind === 'free' ? `free-${idx}-${pos}` : b.id };
    pos += b.size;
    return out;
  });
}

interface ReplaceStepResult {
  step: number;
  page: number;
  frames: (number | null)[];
  hit: boolean;
  evicted: number | null;
  reason: string;
}

function simulateReplacement(refs: number[], frameCount: number, algo: ReplaceAlgo): {
  steps: ReplaceStepResult[];
  faults: number;
  hits: number;
} {
  const frames: (number | null)[] = Array(frameCount).fill(null);
  const loadedAt: number[] = Array(frameCount).fill(-1);
  const lastUsedAt: number[] = Array(frameCount).fill(-1);
  const steps: ReplaceStepResult[] = [];
  let faults = 0;
  let hits = 0;

  refs.forEach((page, stepIdx) => {
    const hitIdx = frames.indexOf(page);
    if (hitIdx !== -1) {
      hits += 1;
      lastUsedAt[hitIdx] = stepIdx;
      steps.push({
        step: stepIdx,
        page,
        frames: [...frames],
        hit: true,
        evicted: null,
        reason: `Treffer (Hit): Seite ${page} liegt bereits in Frame ${hitIdx}.`,
      });
      return;
    }

    faults += 1;
    const emptyIdx = frames.indexOf(null);
    if (emptyIdx !== -1) {
      frames[emptyIdx] = page;
      loadedAt[emptyIdx] = stepIdx;
      lastUsedAt[emptyIdx] = stepIdx;
      steps.push({
        step: stepIdx,
        page,
        frames: [...frames],
        hit: false,
        evicted: null,
        reason: `Seitenfehler: Seite ${page} in freien Frame ${emptyIdx} geladen.`,
      });
      return;
    }

    // Must evict one page
    let victimIdx = 0;
    let detail = '';

    if (algo === 'fifo') {
      let oldest = Infinity;
      frames.forEach((_, idx) => {
        if (loadedAt[idx] < oldest) {
          oldest = loadedAt[idx];
          victimIdx = idx;
        }
      });
      detail = `FIFO verdrängt Seite ${frames[victimIdx]} (am längsten im RAM seit Schritt ${loadedAt[victimIdx] + 1}).`;
    } else if (algo === 'lru') {
      let leastRecent = Infinity;
      frames.forEach((_, idx) => {
        if (lastUsedAt[idx] < leastRecent) {
          leastRecent = lastUsedAt[idx];
          victimIdx = idx;
        }
      });
      detail = `LRU verdrängt Seite ${frames[victimIdx]} (zuletzt benutzt in Schritt ${lastUsedAt[victimIdx] + 1}).`;
    } else {
      // Optimal (Belady)
      let farthestNext = -1;
      frames.forEach((p, idx) => {
        const nextPos = refs.slice(stepIdx + 1).indexOf(p!);
        const dist = nextPos === -1 ? Infinity : nextPos;
        if (dist > farthestNext) {
          farthestNext = dist;
          victimIdx = idx;
        }
      });
      const victimPage = frames[victimIdx];
      detail =
        farthestNext === Infinity
          ? `Optimal (Belady) verdrängt Seite ${victimPage} (wird in Zukunft gar nicht mehr benötigt).`
          : `Optimal (Belady) verdrängt Seite ${victimPage} (wird erst in ${farthestNext + 1} Schritten wieder gebraucht).`;
    }

    const evicted = frames[victimIdx];
    frames[victimIdx] = page;
    loadedAt[victimIdx] = stepIdx;
    lastUsedAt[victimIdx] = stepIdx;

    steps.push({
      step: stepIdx,
      page,
      frames: [...frames],
      hit: false,
      evicted,
      reason: `Seitenfehler! ${detail}`,
    });
  });

  return { steps, faults, hits };
}

export const VirtualMemoryLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): VmTab => {
    if (t === 'partitions' || t === 'replacement') return t;
    return 'paging';
  };
  const [activeTab, setActiveTab] = useState<VmTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) setActiveTab(validTab(initialTab));
  }, [initialTab]);

  // --- Tab 1: MMU & Paging ---
  const [pagingPreset, setPagingPreset] = useState<PagingPresetId>('ue3-a6');
  const [a6AddrInput, setA6AddrInput] = useState<string>('0110001101001');
  const [a6Table, setA6Table] = useState<PageTableEntry[]>(INITIAL_A6_PAGE_TABLE);
  const [a4AddrDec, setA4AddrDec] = useState<number>(20000);
  const [a4AddrText, setA4AddrText] = useState<string>('20000');
  const [tlbCache, setTlbCache] = useState<number[]>([1, 2]); // cached page numbers
  const [tlbAccessCount, setTlbAccessCount] = useState<number>(0);
  const [lastTlbHit, setLastTlbHit] = useState<boolean | null>(null);

  const togglePagePresent = (pageDec: number) => {
    setA6Table((prev) =>
      prev.map((row) => {
        if (row.pageDec !== pageDec) return row;
        if (row.present) {
          return { ...row, present: false, frameBin: '--', frameDec: null };
        }
        const assignedFrame = pageDec % 4;
        return {
          ...row,
          present: true,
          frameDec: assignedFrame,
          frameBin: assignedFrame.toString(2).padStart(2, '0'),
        };
      })
    );
    setTlbCache((prev) => prev.filter((p) => p !== pageDec));
    setLastTlbHit(null);
  };

  const cleanA6Bin = useMemo(() => {
    const filtered = a6AddrInput.replace(/[^01]/g, '');
    if (filtered.length === 0) return '0000000000000';
    return filtered.slice(0, 13).padStart(13, '0');
  }, [a6AddrInput]);

  const a6Lookup = useMemo(() => {
    const pageBin = cleanA6Bin.slice(0, 3);
    const offsetBin = cleanA6Bin.slice(3);
    const pageDec = parseInt(pageBin, 2);
    const offsetDec = parseInt(offsetBin, 2);
    const logicalDec = parseInt(cleanA6Bin, 2);
    const entry = a6Table.find((e) => e.pageDec === pageDec) ?? a6Table[0];
    const physBin = entry.present ? `${entry.frameBin}${offsetBin}` : null;
    const physDec = entry.present && entry.frameDec !== null ? entry.frameDec * 1024 + offsetDec : null;
    return { pageBin, offsetBin, pageDec, offsetDec, logicalDec, entry, physBin, physDec };
  }, [cleanA6Bin, a6Table]);

  const a4Lookup = useMemo(() => {
    const pageSize = 8192; // 8 KB = 2^13
    const safeAddr = Math.max(0, Math.min(0xffffffff, Math.floor(a4AddrDec)));
    const p = Math.floor(safeAddr / pageSize);
    const d = safeAddr % pageSize;
    const bin32 = safeAddr.toString(2).padStart(32, '0');
    const pBin = bin32.slice(0, 19);
    const dBin = bin32.slice(19);
    const exampleFrame = (p % 16) + 4;
    const physAddr = exampleFrame * pageSize + d;
    return { safeAddr, pageSize, p, d, pBin, dBin, exampleFrame, physAddr };
  }, [a4AddrDec]);

  const simulateTlbAccess = (pageNum: number, present: boolean) => {
    setTlbAccessCount((c) => c + 1);
    if (!present) {
      setLastTlbHit(false);
      return;
    }
    if (tlbCache.includes(pageNum)) {
      setLastTlbHit(true);
    } else {
      setLastTlbHit(false);
      setTlbCache((prev) => [pageNum, ...prev].slice(0, 3));
    }
  };

  // --- Tab 2: Contiguous Memory Partitioning ---
  const [strategy, setStrategy] = useState<FitStrategy>('first-fit');
  const [blocks, setBlocks] = useState<RamBlock[]>(INITIAL_RAM_BLOCKS);
  const [nextFitIndex, setNextFitIndex] = useState<number>(0);
  const [nextPidNum, setNextPidNum] = useState<number>(4);
  const [reqSize, setReqSize] = useState<number>(28);
  const [partBanner, setPartBanner] = useState<{ tone: 'info' | 'success' | 'warning' | 'danger'; msg: string }>({
    tone: 'info',
    msg: 'Wähle eine Strategie (First-Fit, Best-Fit, Next-Fit) und fordere z. B. 28 KB an, um unterschiedliche Lückenwahl zu sehen!',
  });

  const ramStats = useMemo(() => {
    const freeBlocks = blocks.filter((b) => b.kind === 'free');
    const totalFree = freeBlocks.reduce((acc, b) => acc + b.size, 0);
    const maxFree = freeBlocks.reduce((acc, b) => Math.max(acc, b.size), 0);
    const totalUsed = TOTAL_RAM_KB - totalFree;
    return { freeCount: freeBlocks.length, totalFree, maxFree, totalUsed };
  }, [blocks]);

  const allocateProcess = () => {
    const candidates = blocks
      .map((b, idx) => ({ b, idx }))
      .filter(({ b }) => b.kind === 'free' && b.size >= reqSize);

    if (candidates.length === 0) {
      const hasEnoughTotal = ramStats.totalFree >= reqSize;
      setPartBanner({
        tone: 'danger',
        msg: hasEnoughTotal
          ? `Externe Fragmentierung! Es sind insgesamt ${ramStats.totalFree} KB frei, aber die größte zusammenhängende Lücke ist nur ${ramStats.maxFree} KB (< ${reqSize} KB). Nutze „Speicherkompaktierung“!`
          : `Nicht genug freier RAM (${ramStats.totalFree} KB frei, benötigt ${reqSize} KB). Gib zuerst einen Prozess frei.`,
      });
      return;
    }

    let chosen = candidates[0];
    if (strategy === 'best-fit') {
      chosen = candidates.reduce((best, cur) => (cur.b.size < best.b.size ? cur : best), candidates[0]);
    } else if (strategy === 'next-fit') {
      const afterCursor = candidates.find(({ idx }) => idx >= nextFitIndex);
      chosen = afterCursor ?? candidates[0];
    }

    const newLabel = `P${nextPidNum}`;
    const leftover = chosen.b.size - reqSize;
    const updated: RamBlock[] = [];
    blocks.forEach((b, idx) => {
      if (idx !== chosen.idx) {
        updated.push(b);
      } else {
        updated.push({
          id: `proc-${nextPidNum}-${Date.now()}`,
          kind: 'process',
          label: newLabel,
          size: reqSize,
          start: b.start,
        });
        if (leftover > 0) {
          updated.push({
            id: `free-rem-${Date.now()}`,
            kind: 'free',
            label: 'Frei',
            size: leftover,
            start: b.start + reqSize,
          });
        }
      }
    });

    const normalized = normalizeBlocks(updated);
    setBlocks(normalized);
    setNextFitIndex((chosen.idx + 1) % Math.max(1, normalized.length));
    setNextPidNum((n) => n + 1);
    setPartBanner({
      tone: 'success',
      msg: `${strategy.toUpperCase()}: ${newLabel} (${reqSize} KB) in Lücke bei ${chosen.b.start} KB (${chosen.b.size} KB groß) gelegt${
        leftover > 0 ? ` — ${leftover} KB Restlücke verbleibt.` : ' — passt exakt!'
      }`,
    });
  };

  const freeProcess = (id: string, label: string, size: number) => {
    const next = normalizeBlocks(
      blocks.map((b) => (b.id === id ? { ...b, kind: 'free', label: 'Frei' } : b))
    );
    setBlocks(next);
    setNextFitIndex((i) => Math.min(i, Math.max(0, next.length - 1)));
    setPartBanner({
      tone: 'info',
      msg: `${label} (${size} KB) beendet & freigegeben. Benachbarte freie Lücken wurden verschmolzen.`,
    });
  };

  const compactMemory = () => {
    const procs = blocks.filter((b) => b.kind === 'process');
    const compacted: RamBlock[] = [];
    let cursor = 0;
    procs.forEach((p) => {
      compacted.push({ ...p, start: cursor });
      cursor += p.size;
    });
    const remaining = TOTAL_RAM_KB - cursor;
    if (remaining > 0) {
      compacted.push({ id: 'free-compacted', kind: 'free', label: 'Frei', size: remaining, start: cursor });
    }
    setBlocks(compacted);
    setNextFitIndex(Math.max(0, compacted.length - 1));
    setPartBanner({
      tone: 'warning',
      msg: `Speicherkompaktierung abgeschlossen: Alle aktiven Prozesse verschoben, jetzt eine zusammenhängende Lücke von ${remaining} KB! (Erfordert Speicherrelokation zur Laufzeit und kostet CPU-Zeit.)`,
    });
  };

  const resetPartitions = () => {
    setBlocks(INITIAL_RAM_BLOCKS);
    setNextFitIndex(0);
    setNextPidNum(4);
    setPartBanner({
      tone: 'info',
      msg: 'RAM-Ausgangsbelegung wiederhergestellt.',
    });
  };

  // --- Tab 3: Page Replacement ---
  const [replaceAlgo, setReplaceAlgo] = useState<ReplaceAlgo>('fifo');
  const [frameCount, setFrameCount] = useState<number>(3);
  const [refInput, setRefInput] = useState<string>('1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5');
  const [replaceStep, setReplaceStep] = useState<number>(12);

  const parsedRefs = useMemo(() => {
    const nums = refInput
      .split(/[\s,;]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n >= 0 && n <= 99);
    return nums.length > 0 ? nums.slice(0, 20) : [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  }, [refInput]);

  const simActive = useMemo(
    () => simulateReplacement(parsedRefs, frameCount, replaceAlgo),
    [parsedRefs, frameCount, replaceAlgo]
  );

  const simCompare = useMemo(
    () => ({
      fifo: simulateReplacement(parsedRefs, frameCount, 'fifo').faults,
      lru: simulateReplacement(parsedRefs, frameCount, 'lru').faults,
      optimal: simulateReplacement(parsedRefs, frameCount, 'optimal').faults,
      fifo3: simulateReplacement(parsedRefs, 3, 'fifo').faults,
      fifo4: simulateReplacement(parsedRefs, 4, 'fifo').faults,
    }),
    [parsedRefs, frameCount]
  );

  const clampedReplaceStep = Math.max(1, Math.min(replaceStep, simActive.steps.length));
  const shownReplaceSteps = simActive.steps.slice(0, clampedReplaceStep);
  const currentReplaceStep = shownReplaceSteps[shownReplaceSteps.length - 1];
  const shownFaults = shownReplaceSteps.filter((s) => !s.hit).length;
  const shownHits = shownReplaceSteps.filter((s) => s.hit).length;
  const isBeladyAnomaly = simCompare.fifo4 > simCompare.fifo3;

  return (
    <div className="lab-container">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <MemoryStick size={18} />
            <span>Labor 3: Virtueller Speicher, Partitionierung &amp; Seitenersetzung</span>
          </div>
          {!compact && (
            <div className="lab-subtitle">
              MMU-Bit-Zerlegung inkl. Übung 3, dynamische Speicherlücken mit Kompaktierung und FIFO/LRU/Optimal-Stepper.
            </div>
          )}
        </div>
        <span className="badge badge-accent">Kapitel 3</span>
      </div>

      <div className="lab-tabs" role="tablist" aria-label="Hauptspeicher-Tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'paging'}
          className={`lab-tab ${activeTab === 'paging' ? 'active' : ''}`}
          onClick={() => setActiveTab('paging')}
        >
          <Layers size={15} />
          MMU &amp; Paging
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'partitions'}
          className={`lab-tab ${activeTab === 'partitions' ? 'active' : ''}`}
          onClick={() => setActiveTab('partitions')}
        >
          <HardDrive size={15} />
          First-/Best-/Next-Fit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'replacement'}
          className={`lab-tab ${activeTab === 'replacement' ? 'active' : ''}`}
          onClick={() => setActiveTab('replacement')}
        >
          <Sparkles size={15} />
          Seitenersetzung (FIFO/LRU/Belady)
        </button>
      </div>

      {activeTab === 'paging' && (
        <div key="paging" className="lab-body lab-tab-panel">
          {/* Preset selector */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>Übungs-Preset wählen</strong>
            <div className="pill-row">
              <button
                type="button"
                className={`filter-pill ${pagingPreset === 'ue3-a6' ? 'active' : ''}`}
                onClick={() => {
                  setPagingPreset('ue3-a6');
                  setLastTlbHit(null);
                }}
              >
                Übung 3 Aufg. 6 (1024 B = 10 Bit Offset, Seitentabelle)
              </button>
              <button
                type="button"
                className={`filter-pill ${pagingPreset === 'ue3-a4' ? 'active' : ''}`}
                onClick={() => {
                  setPagingPreset('ue3-a4');
                  setLastTlbHit(null);
                }}
              >
                Übung 3 Aufg. 4 (32-Bit, 8 KB = 13 Bit Offset → 19 Bit Seite)
              </button>
            </div>
          </div>

          {pagingPreset === 'ue3-a6' ? (
            <>
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.88rem' }}>
                    Logische 13-Bit-Adresse eingeben (Seitengröße G = 1024 B = 2¹⁰ B → 10 Bit Offset)
                  </strong>
                  <span className="badge">3 Bit Seitennummer p | 10 Bit Offset d</span>
                </div>

                <div className="pill-row">
                  {A6_SAMPLES.map((sample) => (
                    <button
                      key={sample.bin}
                      type="button"
                      className={`filter-pill ${cleanA6Bin === sample.bin ? 'active' : ''}`}
                      onClick={() => {
                        setA6AddrInput(sample.bin);
                        simulateTlbAccess(parseInt(sample.bin.slice(0, 3), 2), a6Table[parseInt(sample.bin.slice(0, 3), 2)].present);
                      }}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <div className="lab-controls">
                  <label htmlFor="a6-bin-input" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                    Eigene Binäradresse (13 Bit):
                  </label>
                  <input
                    id="a6-bin-input"
                    type="text"
                    className="input"
                    value={a6AddrInput}
                    onChange={(e) => {
                      setA6AddrInput(e.target.value);
                      setLastTlbHit(null);
                    }}
                    style={{ maxWidth: '210px', fontFamily: 'var(--font-mono)' }}
                    placeholder="z. B. 0110001101001"
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => simulateTlbAccess(a6Lookup.pageDec, a6Lookup.entry.present)}
                  >
                    MMU-Zugriff + TLB testen
                  </button>
                </div>

                {/* Bit Split Visualization */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem' }}>
                  <div
                    style={{
                      padding: '0.55rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid var(--accent-border)',
                      background: 'var(--accent-soft)',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)' }}>
                      Seitennummer p (3 Bit)
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700 }}>
                      {a6Lookup.pageBin}{' '}
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        (Seite {a6Lookup.pageDec})
                      </span>
                    </div>
                  </div>

                  <span style={{ fontWeight: 700, color: 'var(--text-tertiary)' }}>|</span>

                  <div
                    style={{
                      padding: '0.55rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid var(--playful-border)',
                      background: 'var(--playful-soft)',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--playful)' }}>
                      Offset d (10 Bit) — bleibt unverändert!
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700 }}>
                      {a6Lookup.offsetBin}{' '}
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        (= {a6Lookup.offsetDec} B)
                      </span>
                    </div>
                  </div>

                  <ArrowRight size={18} />

                  <div
                    key={`${a6Lookup.physBin ?? 'pf'}-${tlbAccessCount}`}
                    className="token-pop"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.15rem',
                      padding: '0.55rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      border: a6Lookup.entry.present
                        ? '1.5px solid var(--success-border)'
                        : '1.5px solid var(--danger-border)',
                      background: a6Lookup.entry.present ? 'var(--success-soft)' : 'var(--danger-soft)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: a6Lookup.entry.present ? 'var(--success)' : 'var(--danger)',
                      }}
                    >
                      {a6Lookup.entry.present ? 'Physische Adresse (12 Bit)' : 'SEITENFEHLER (Page Fault!)'}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700 }}>
                      {a6Lookup.entry.present ? (
                        <>
                          <span style={{ color: 'var(--success)' }}>{a6Lookup.entry.frameBin}</span>
                          <span>{a6Lookup.offsetBin}</span>{' '}
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            (= {a6Lookup.physDec})
                          </span>
                        </>
                      ) : (
                        'Seite ausgelagert!'
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Banner + TLB */}
              <div
                className={`lab-status-banner reveal-soft ${a6Lookup.entry.present ? 'success' : 'danger'}`}
                key={`a6-banner-${cleanA6Bin}-${a6Lookup.entry.present}-${tlbAccessCount}`}
              >
                {a6Lookup.entry.present ? (
                  <div>
                    <strong>
                      Übersetzung erfolgreich:{' '}
                      {lastTlbHit === true
                        ? 'TLB Hit (direkt im MMU-Cache gefunden!)'
                        : lastTlbHit === false
                          ? 'TLB Miss → Seitentabelle im RAM nachgeschlagen & in TLB geladen'
                          : 'Seitentabellen-Lookup'}
                    </strong>
                    <div style={{ color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      Seite <code>{a6Lookup.pageBin}</code> ({a6Lookup.pageDec}) liegt in Rahmen{' '}
                      <code>{a6Lookup.entry.frameBin}</code> ({a6Lookup.entry.frameDec}). Physische Adresse:{' '}
                      <code>
                        {a6Lookup.entry.frameDec} · 1024 + {a6Lookup.offsetDec} = {a6Lookup.physDec}
                      </code>{' '}
                      (binär <code>{a6Lookup.physBin}</code>).
                    </div>
                  </div>
                ) : (
                  <div>
                    <strong>Seitenfehler (Page Fault) bei Seite {a6Lookup.pageBin}!</strong>
                    <div style={{ color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      Laut Seitentabelle ist Seite <code>{a6Lookup.pageBin}</code> ausgelagert (Present = 0). Ablauf:
                      1) Seitenfehler-Interrupt (<code>t1</code>) → 2) Prozess blockiert, ggf. andere Seite auslagern (
                      <code>t_AUS</code>) → 3) Seite von Festplatte/Swap einlagern (<code>t_EIN</code>) → 4)
                      Seitentabelle aktualisieren &amp; Prozess wieder auf „Bereit“ (<code>t_AKT</code>). Klicke in der
                      Tabelle auf den Status, um sie einzulagern!
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Page Table & TLB */}
              <div className="lab-grid-2">
                <div className="lab-panel" style={{ overflowX: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <strong style={{ fontSize: '0.86rem' }}>Seitentabelle (Klick zum Ein-/Auslagern)</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setA6Table(INITIAL_A6_PAGE_TABLE);
                        setTlbCache([1, 2]);
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1.5px solid var(--border-subtle)', textAlign: 'left' }}>
                        <th style={{ padding: '0.35rem' }}>Seite p</th>
                        <th style={{ padding: '0.35rem' }}>Status</th>
                        <th style={{ padding: '0.35rem' }}>Rahmen f</th>
                      </tr>
                    </thead>
                    <tbody>
                      {a6Table.map((row) => {
                        const isTarget = row.pageDec === a6Lookup.pageDec;
                        return (
                          <tr
                            key={row.pageBin}
                            style={{
                              borderBottom: '1px solid var(--border-subtle)',
                              background: isTarget ? 'var(--accent-soft)' : 'transparent',
                            }}
                          >
                            <td style={{ padding: '0.35rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              {row.pageBin} ({row.pageDec})
                            </td>
                            <td style={{ padding: '0.35rem' }}>
                              <button
                                type="button"
                                className={`badge ${row.present ? 'badge-success' : 'badge-danger'}`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => togglePagePresent(row.pageDec)}
                              >
                                {row.present ? 'Im RAM (1)' : 'Ausgelagert (0)'}
                              </button>
                            </td>
                            <td style={{ padding: '0.35rem', fontFamily: 'var(--font-mono)' }}>
                              {row.present ? `${row.frameBin} (Rahmen ${row.frameDec})` : '— (Swap)'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <strong style={{ fontSize: '0.86rem' }}>TLB (Translation Lookaside Buffer) — MMU-Cache</strong>
                  <p style={{ fontSize: '0.81rem', color: 'var(--text-secondary)', margin: 0 }}>
                    Da die Seitentabelle im RAM liegt, merkt sich der TLB die zuletzt übersetzten Seitennummern direkt in
                    der MMU. Klicke zweimal auf „MMU-Zugriff + TLB testen“, um vom Miss zum Hit zu wechseln!
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {tlbCache.map((p) => {
                      const entry = a6Table.find((e) => e.pageDec === p);
                      return (
                        <span key={p} className="badge badge-accent" style={{ fontFamily: 'var(--font-mono)' }}>
                          Seite {p.toString(2).padStart(3, '0')} → Rahmen {entry?.frameBin ?? '--'}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Übung 3 Aufg. 4: 32-Bit, 8 KB */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.9rem' }}>
                    32-Bit Virtuelle Adresse bei 8 KB Seitengröße (8192 B = 2¹³ B)
                  </strong>
                  <span className="badge badge-accent">19 Bit Seitennummer | 13 Bit Offset</span>
                </div>

                <div className="pill-row">
                  {A4_SAMPLES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      className={`filter-pill ${a4Lookup.safeAddr === s.value ? 'active' : ''}`}
                      onClick={() => {
                        setA4AddrDec(s.value);
                        setA4AddrText(String(s.value));
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div className="lab-controls">
                  <label htmlFor="a4-dec-input" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                    Virtuelle Adresse a (dezimal):
                  </label>
                  <input
                    id="a4-dec-input"
                    type="number"
                    min={0}
                    max={4294967295}
                    className="input"
                    value={a4AddrText}
                    onChange={(e) => {
                      setA4AddrText(e.target.value);
                      const num = Number(e.target.value);
                      if (Number.isFinite(num) && num >= 0) setA4AddrDec(num);
                    }}
                    style={{ maxWidth: '200px', fontFamily: 'var(--font-mono)' }}
                  />
                </div>

                <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div>
                    <span style={{ color: 'var(--code-muted)' }}>32-Bit Zerlegung : </span>
                    <span style={{ color: 'var(--syn-type)' }}>{a4Lookup.pBin}</span>
                    <span style={{ color: 'var(--code-muted)' }}> | </span>
                    <span style={{ color: 'var(--syn-preproc)' }}>{a4Lookup.dBin}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--code-muted)' }}>Seitennummer p   : </span>
                    <span style={{ color: 'var(--syn-type)' }}>
                      {a4Lookup.safeAddr} div 8192 = {a4Lookup.p}
                    </span>{' '}
                    (obere 19 Bit)
                  </div>
                  <div>
                    <span style={{ color: 'var(--code-muted)' }}>Offset d         : </span>
                    <span style={{ color: 'var(--syn-preproc)' }}>
                      {a4Lookup.safeAddr} mod 8192 = {a4Lookup.d}
                    </span>{' '}
                    (untere 13 Bit)
                  </div>
                  <div>
                    <span style={{ color: 'var(--code-muted)' }}>Beispiel-Rahmen  : </span>
                    Rahmen f = {a4Lookup.exampleFrame} → Physische Adresse = {a4Lookup.exampleFrame} · 8192 +{' '}
                    {a4Lookup.d} = <strong style={{ color: 'var(--syn-func)' }}>{a4Lookup.physAddr}</strong>
                  </div>
                </div>

                <div className="lab-status-banner info">
                  <strong>Warum Zweierpotenzen (Übung 3, Aufg. 4c)?</strong> Bei <code>G = 8 KB = 2¹³ Bytes</code>{' '}
                  bilden exakt die unteren 13 Bits den Offset und die oberen 19 Bits die Seitennummer. Die MMU muss
                  keine langsame Ganzzahldivision durchführen, sondern trennt die Bitkette schlichtweg auf Hardware-Ebene!
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'partitions' && (
        <div key="partitions" className="lab-body lab-tab-panel">
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '0.92rem' }}>Vergabestrategie für freie Speicherlücken</strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetPartitions}>
                <RotateCcw size={14} />
                Ausgangs-RAM
              </button>
            </div>

            <div className="pill-row">
              {(
                [
                  { id: 'first-fit', label: 'First-Fit (erste passende Lücke)' },
                  { id: 'best-fit', label: 'Best-Fit (kleinste ausreichende Lücke)' },
                  { id: 'next-fit', label: 'Next-Fit (ab letztem Suchzeiger)' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={`filter-pill ${strategy === st.id ? 'active' : ''}`}
                  onClick={() => setStrategy(st.id)}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <label htmlFor="req-size-range" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  Prozessgröße: <code style={{ fontWeight: 700 }}>{reqSize} KB</code>
                </label>
                <input
                  id="req-size-range"
                  type="range"
                  min={8}
                  max={80}
                  step={4}
                  value={reqSize}
                  onChange={(e) => setReqSize(Number(e.target.value))}
                  style={{ width: '150px' }}
                />
                {[16, 28, 32, 48].map((sz) => (
                  <button key={sz} type="button" className="btn btn-sm" onClick={() => setReqSize(sz)}>
                    {sz} KB
                  </button>
                ))}
              </div>

              <div className="lab-controls">
                <button type="button" className="btn btn-primary btn-sm" onClick={allocateProcess}>
                  <Plus size={14} />
                  Prozess anfordern ({reqSize} KB)
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ borderColor: 'var(--warning-border)', color: 'var(--warning)' }}
                  onClick={compactMemory}
                  disabled={ramStats.freeCount <= 1}
                >
                  Speicherkompaktierung
                </button>
              </div>
            </div>
          </div>

          {/* Visual 256 KB RAM Map */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
              <strong>Physischer RAM (0 – {TOTAL_RAM_KB} KB) — Klick auf Prozess gibt ihn frei</strong>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                Belegt: {ramStats.totalUsed} KB · Frei gesamt: {ramStats.totalFree} KB · Max. Lücke: {ramStats.maxFree} KB
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                width: '100%',
                minHeight: '72px',
                borderRadius: 'var(--radius-sm)',
                border: '1.5px solid var(--border-ink)',
                overflow: 'hidden',
                background: 'var(--bg-subtle)',
              }}
            >
              {blocks.map((b, idx) => {
                const widthPct = (b.size / TOTAL_RAM_KB) * 100;
                const isNextPointer = strategy === 'next-fit' && idx === nextFitIndex;
                const isFree = b.kind === 'free';
                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={isFree}
                    onClick={() => !isFree && freeProcess(b.id, b.label, b.size)}
                    title={
                      isFree
                        ? `Freie Lücke: ${b.size} KB (ab ${b.start} KB)`
                        : `${b.label}: ${b.size} KB — klicken zum Freigeben`
                    }
                    style={{
                      width: `${widthPct}%`,
                      minWidth: '34px',
                      borderTop: 'none',
                      borderBottom: 'none',
                      borderLeft: 'none',
                      borderRight: '1.5px solid var(--bg-surface)',
                      background: isFree ? 'var(--bg-subtle)' : 'var(--accent)',
                      color: isFree ? 'var(--text-secondary)' : 'var(--text-inverse)',
                      cursor: isFree ? 'default' : 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.25rem',
                      fontSize: '0.73rem',
                      position: 'relative',
                    }}
                  >
                    <strong style={{ fontFamily: 'var(--font-mono)' }}>{b.label}</strong>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.67rem', opacity: 0.9 }}>
                      {b.size} KB
                    </span>
                    {isNextPointer && (
                      <span
                        style={{
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          color: isFree ? 'var(--playful)' : 'var(--text-inverse)',
                          textDecoration: 'underline',
                        }}
                      >
                        ▲ Zeiger
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Free process quick buttons */}
            <div className="pill-row">
              {blocks
                .filter((b) => b.kind === 'process')
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => freeProcess(p.id, p.label, p.size)}
                  >
                    <Trash2 size={13} />
                    {p.label} ({p.size} KB) freigeben
                  </button>
                ))}
            </div>
          </div>

          <div className={`lab-status-banner reveal-soft ${partBanner.tone}`} key={partBanner.msg}>
            {partBanner.msg}
          </div>

          <div className="lab-grid-2">
            <div className="lab-panel" style={{ fontSize: '0.83rem' }}>
              <strong style={{ color: 'var(--playful)' }}>Externe Fragmentierung (Dynamisch)</strong>
              <p style={{ margin: '0.3rem 0 0', color: 'var(--text-secondary)' }}>
                Durch Beenden von Prozessen entstehen viele kleine Lücken ({ramStats.freeCount} Lücken, zusammen{' '}
                {ramStats.totalFree} KB, größte einzeln: {ramStats.maxFree} KB). Abhilfe: Speicherkompaktierung oder
                Übergang zu Paging!
              </p>
            </div>
            <div className="lab-panel" style={{ fontSize: '0.83rem' }}>
              <strong style={{ color: 'var(--info)' }}>Interne Fragmentierung (Statisch / letzte Page)</strong>
              <p style={{ margin: '0.3rem 0 0', color: 'var(--text-secondary)' }}>
                Bei festen Partitionen (z. B. 64-KB-Partition für einen 40-KB-Prozess) bleiben 24 KB innerhalb der
                Partition ungenutzt. Beim Paging tritt sie höchstens auf der allerletzten Seite auf.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'replacement' && (
        <div key="replacement" className="lab-body lab-tab-panel">
          {/* Controls */}
          <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '0.92rem' }}>Ersetzungsstrategie &amp; Referenzfolge</strong>
              <div className="pill-row">
                <button
                  type="button"
                  className={`filter-pill ${refInput === '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5' ? 'active' : ''}`}
                  onClick={() => {
                    setRefInput('1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5');
                    setReplaceStep(12);
                  }}
                >
                  Belady-Anomalie (1,2,3,4,1,2,5,1,2,3,4,5)
                </button>
                <button
                  type="button"
                  className={`filter-pill ${refInput === '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2' ? 'active' : ''}`}
                  onClick={() => {
                    setRefInput('7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2');
                    setReplaceStep(13);
                  }}
                >
                  Lokalitäts-Folge (7,0,1,2,0,3,0,4,2,3,0,3,2)
                </button>
              </div>
            </div>

            <div className="pill-row">
              {(
                [
                  { id: 'fifo', label: 'FIFO (First In First Out)' },
                  { id: 'lru', label: 'LRU (Least Recently Used)' },
                  { id: 'optimal', label: 'Optimal (Belady)' },
                ] as const
              ).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`filter-pill ${replaceAlgo === a.id ? 'active' : ''}`}
                  onClick={() => setReplaceAlgo(a.id)}
                >
                  {a.label}
                </button>
              ))}
            </div>

            <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
              <div className="lab-controls">
                <label htmlFor="ref-seq-input" style={{ fontSize: '0.83rem', fontWeight: 600 }}>
                  Folge:
                </label>
                <input
                  id="ref-seq-input"
                  type="text"
                  className="input"
                  value={refInput}
                  onChange={(e) => {
                    setRefInput(e.target.value);
                    setReplaceStep(20);
                  }}
                  style={{ maxWidth: '280px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                />
              </div>

              <div className="lab-controls">
                <span style={{ fontSize: '0.83rem', fontWeight: 600 }}>Frames im RAM:</span>
                {[2, 3, 4, 5].map((fc) => (
                  <button
                    key={fc}
                    type="button"
                    className={`filter-pill ${frameCount === fc ? 'active' : ''}`}
                    onClick={() => setFrameCount(fc)}
                  >
                    {fc} Frames
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Counters + Belady Anomaly Callout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.55rem' }}>
            <div className="lab-panel" style={{ padding: '0.7rem 0.85rem' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Seitenfehler (aktiv: {replaceAlgo.toUpperCase()})
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', fontWeight: 700, color: 'var(--danger)' }}>
                {shownFaults} / {shownReplaceSteps.length}
              </div>
            </div>
            <div className="lab-panel" style={{ padding: '0.7rem 0.85rem' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Treffer (Hits)</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', fontWeight: 700, color: 'var(--success)' }}>
                {shownHits}
              </div>
            </div>
            <div className="lab-panel" style={{ padding: '0.7rem 0.85rem' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Gesamtvergleich ({frameCount} Frames)
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem', fontWeight: 700, marginTop: '0.2rem' }}>
                FIFO: {simCompare.fifo} · LRU: {simCompare.lru} · Opt: {simCompare.optimal}
              </div>
            </div>
          </div>

          {isBeladyAnomaly && (
            <div className="lab-status-banner warning">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  <strong>Belady-Anomalie erkannt!</strong> Bei <strong>FIFO</strong> verursacht diese Referenzfolge mit{' '}
                  <strong>4 Frames ({simCompare.fifo4} Seitenfehler)</strong> MEHR Seitenfehler als mit{' '}
                  <strong>3 Frames ({simCompare.fifo3} Seitenfehler)</strong>! Schalte oben zwischen 3 und 4 Frames um.
                </span>
              </div>
            </div>
          )}

          {/* Stepper Controls */}
          <div className="lab-controls" style={{ justifyContent: 'space-between' }}>
            <div className="lab-controls">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setReplaceStep((s) => Math.max(1, Math.min(s, simActive.steps.length) - 1))}
                disabled={clampedReplaceStep <= 1}
              >
                <ChevronLeft size={15} />
                Zurück
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setReplaceStep((s) => Math.min(simActive.steps.length, s + 1))}
                disabled={clampedReplaceStep >= simActive.steps.length}
              >
                Nächster Zugriff
                <ChevronRight size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setReplaceStep(simActive.steps.length)}
                disabled={clampedReplaceStep >= simActive.steps.length}
              >
                <SkipForward size={14} />
                Alle
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReplaceStep(1)}>
                <RotateCcw size={14} />
                Schritt 1
              </button>
            </div>
            <span className="badge">
              Zugriff {clampedReplaceStep} / {simActive.steps.length}
            </span>
          </div>

          {/* Step-by-step Frame Table */}
          <div className="lab-panel" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'center' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid var(--border-subtle)' }}>
                  <th style={{ padding: '0.4rem', textAlign: 'left' }}>Referenz</th>
                  {simActive.steps.map((s) => {
                    const isShown = s.step < clampedReplaceStep;
                    const isCurr = s.step === clampedReplaceStep - 1;
                    return (
                      <th
                        key={s.step}
                        style={{
                          padding: '0.4rem 0.35rem',
                          fontFamily: 'var(--font-mono)',
                          background: isCurr ? 'var(--accent-soft)' : 'transparent',
                          opacity: isShown ? 1 : 0.4,
                        }}
                      >
                        {s.page}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: frameCount }, (_, fIdx) => (
                  <tr key={fIdx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.38rem 0.4rem', textAlign: 'left', fontWeight: 600 }}>Frame {fIdx}</td>
                    {simActive.steps.map((s) => {
                      const isShown = s.step < clampedReplaceStep;
                      const val = isShown ? s.frames[fIdx] : null;
                      const isJustLoaded = isShown && !s.hit && s.frames[fIdx] === s.page;
                      return (
                        <td
                          key={s.step}
                          style={{
                            padding: '0.38rem 0.35rem',
                            fontFamily: 'var(--font-mono)',
                            fontWeight: isJustLoaded ? 700 : 500,
                            color: isJustLoaded ? 'var(--playful)' : 'var(--text-primary)',
                            background: s.step === clampedReplaceStep - 1 ? 'var(--bg-subtle)' : 'transparent',
                          }}
                        >
                          {val === null ? '·' : val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td style={{ padding: '0.4rem', textAlign: 'left', fontWeight: 600 }}>Ergebnis</td>
                  {simActive.steps.map((s) => {
                    const isShown = s.step < clampedReplaceStep;
                    if (!isShown) {
                      return (
                        <td key={s.step} style={{ padding: '0.35rem', color: 'var(--text-tertiary)' }}>
                          —
                        </td>
                      );
                    }
                    return (
                      <td
                        key={s.step}
                        style={{
                          padding: '0.35rem',
                          fontWeight: 700,
                          color: s.hit ? 'var(--success)' : 'var(--danger)',
                        }}
                      >
                        {s.hit ? <CheckCircle2 size={14} style={{ display: 'inline' }} /> : <XCircle size={14} style={{ display: 'inline' }} />}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>

          {currentReplaceStep && (
            <div
              className={`lab-status-banner reveal-soft ${currentReplaceStep.hit ? 'success' : 'danger'}`}
              key={`rep-${replaceAlgo}-${frameCount}-${clampedReplaceStep}`}
            >
              <strong>
                Schritt {currentReplaceStep.step + 1} (Seite {currentReplaceStep.page}):
              </strong>{' '}
              {currentReplaceStep.reason}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
