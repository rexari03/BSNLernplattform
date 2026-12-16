import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileText,
  Folder,
  HardDrive,
  Layers,
  Link2,
  Lock,
  Plus,
  RotateCcw,
  Shield,
  ShieldAlert,
  Trash2,
  Unlink,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type FilesystemTab = 'chmod' | 'inodes' | 'raid-lvm';
type SubjectKey = 'user' | 'group' | 'other';
type PermBit = 'r' | 'w' | 'x';
type FileKind = 'file' | 'dir';
type RaidLevel = 'raid0' | 'raid1' | 'raid5';

interface PermState {
  user: Record<PermBit, boolean>;
  group: Record<PermBit, boolean>;
  other: Record<PermBit, boolean>;
}

interface LinkEntry {
  id: string;
  name: string;
  kind: 'hard' | 'soft';
  targetInode: number | null;
  targetPath: string;
  isOriginal?: boolean;
}

const SUBJECT_META: { key: SubjectKey; label: string; short: string; hint: string }[] = [
  { key: 'user', label: 'User (u)', short: 'Besitzer', hint: 'Eigentümer der Datei' },
  { key: 'group', label: 'Group (g)', short: 'Gruppe', hint: 'Mitglieder der Dateigruppe' },
  { key: 'other', label: 'Other (o)', short: 'Übrige', hint: 'Alle anderen Systembenutzer' },
];

const BIT_META: { key: PermBit; weight: number; label: string }[] = [
  { key: 'r', weight: 4, label: 'Read (r)' },
  { key: 'w', weight: 2, label: 'Write (w)' },
  { key: 'x', weight: 1, label: 'Execute (x)' },
];

const CHMOD_PRESETS: { octal: string; kind: FileKind; title: string; desc: string }[] = [
  { octal: '755', kind: 'dir', title: '755 (rwxr-xr-x)', desc: 'Standard für Verzeichnisse & Skripte' },
  { octal: '644', kind: 'file', title: '644 (rw-r--r--)', desc: 'Standard für Text- & Konfigdateien' },
  { octal: '700', kind: 'dir', title: '700 (rwx------)', desc: 'Privates Verzeichnis / Skript' },
  { octal: '600', kind: 'file', title: '600 (rw-------)', desc: 'SSH-Key / streng vertrauliche Datei' },
];

function octalDigitToBits(digit: number): Record<PermBit, boolean> {
  return {
    r: (digit & 4) !== 0,
    w: (digit & 2) !== 0,
    x: (digit & 1) !== 0,
  };
}

function bitsToOctal(bits: Record<PermBit, boolean>): number {
  return (bits.r ? 4 : 0) + (bits.w ? 2 : 0) + (bits.x ? 1 : 0);
}

function bitsToRwx(bits: Record<PermBit, boolean>): string {
  return `${bits.r ? 'r' : '-'}${bits.w ? 'w' : '-'}${bits.x ? 'x' : '-'}`;
}

function formatBytesBinary(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
  let val = bytes / 1024;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)} ${units[idx]}`;
}

export const FilesystemRaidLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): FilesystemTab => {
    if (t === 'inodes' || t === 'raid-lvm') return t;
    return 'chmod';
  };

  const [activeTab, setActiveTab] = useState<FilesystemTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) {
      setActiveTab(validTab(initialTab));
    }
  }, [initialTab]);

  // =========================================================
  // Tab 1: chmod & UNIX-Rechte
  // =========================================================
  const [fileKind, setFileKind] = useState<FileKind>('dir');
  const [perms, setPerms] = useState<PermState>({
    user: octalDigitToBits(7),
    group: octalDigitToBits(5),
    other: octalDigitToBits(5),
  });
  const [chmodPulse, setChmodPulse] = useState(0);

  const togglePerm = (subject: SubjectKey, bit: PermBit) => {
    setPerms((prev) => ({
      ...prev,
      [subject]: {
        ...prev[subject],
        [bit]: !prev[subject][bit],
      },
    }));
    setChmodPulse((p) => p + 1);
  };

  const applyOctalPreset = (octal: string, recommendedKind?: FileKind) => {
    const [u, g, o] = octal.split('').map((d) => Number(d));
    setPerms({
      user: octalDigitToBits(u),
      group: octalDigitToBits(g),
      other: octalDigitToBits(o),
    });
    if (recommendedKind) setFileKind(recommendedKind);
    setChmodPulse((p) => p + 1);
  };

  const octalString = useMemo(() => {
    return `${bitsToOctal(perms.user)}${bitsToOctal(perms.group)}${bitsToOctal(perms.other)}`;
  }, [perms]);

  const lsTypeChar = fileKind === 'dir' ? 'd' : '-';
  const rwxUser = bitsToRwx(perms.user);
  const rwxGroup = bitsToRwx(perms.group);
  const rwxOther = bitsToRwx(perms.other);
  const targetName = fileKind === 'dir' ? 'projekt_ordner' : 'skript.sh';

  const explainSubjectRights = (bits: Record<PermBit, boolean>): string[] => {
    if (fileKind === 'file') {
      const actions: string[] = [];
      if (bits.r) actions.push('Inhalt lesen (cat / less)');
      if (bits.w) actions.push('Inhalt überschreiben / ändern');
      if (bits.x) actions.push('Als Programm ausführen (./skript.sh)');
      return actions.length > 0 ? actions : ['Keinerlei Zugriff auf diese Datei'];
    }
    const actions: string[] = [];
    if (bits.r) actions.push('Dateinamen auflisten (ls)');
    if (bits.w && bits.x) actions.push('Dateien anlegen, umbenennen & löschen (touch / rm / mv)');
    else if (bits.w && !bits.x) actions.push('w gesetzt, aber ohne x blockiert: kein Inode-Zugriff für touch/rm!');
    if (bits.x) actions.push('Verzeichnis betreten & Inodes auflösen (cd / stat)');
    return actions.length > 0 ? actions : ['Verzeichnis komplett gesperrt'];
  };

  // =========================================================
  // Tab 2: Inodes & Hard/Soft Links
  // =========================================================
  const [blockSizeKiB, setBlockSizeKiB] = useState<number>(4);
  const [pointerSizeBytes, setPointerSizeBytes] = useState<4 | 8>(4);
  const [selectedFileSizeMiB, setSelectedFileSizeMiB] = useState<number>(16);
  const directPointerCount = 10;

  const inodeCalc = useMemo(() => {
    const blockBytes = blockSizeKiB * 1024;
    const pointersPerBlock = Math.floor(blockBytes / pointerSizeBytes);

    const directBlocks = directPointerCount;
    const singleIndirectBlocks = pointersPerBlock;
    const doubleIndirectBlocks = pointersPerBlock * pointersPerBlock;
    const tripleIndirectBlocks = pointersPerBlock * pointersPerBlock * pointersPerBlock;

    const totalBlocks = directBlocks + singleIndirectBlocks + doubleIndirectBlocks + tripleIndirectBlocks;
    const directBytes = directBlocks * blockBytes;
    const singleBytes = singleIndirectBlocks * blockBytes;
    const doubleBytes = doubleIndirectBlocks * blockBytes;
    const tripleBytes = tripleIndirectBlocks * blockBytes;
    const maxBytes = totalBlocks * blockBytes;

    const targetBytes = selectedFileSizeMiB * 1024 * 1024;
    const neededBlocks = Math.ceil(targetBytes / blockBytes);
    let requiredLevel: 'direkt' | 'einfach' | 'doppelt' | 'dreifach' | 'zu groß' = 'direkt';
    let indirectionHops = 1;
    if (neededBlocks <= directBlocks) {
      requiredLevel = 'direkt';
      indirectionHops = 1;
    } else if (neededBlocks <= directBlocks + singleIndirectBlocks) {
      requiredLevel = 'einfach';
      indirectionHops = 2;
    } else if (neededBlocks <= directBlocks + singleIndirectBlocks + doubleIndirectBlocks) {
      requiredLevel = 'doppelt';
      indirectionHops = 3;
    } else if (neededBlocks <= totalBlocks) {
      requiredLevel = 'dreifach';
      indirectionHops = 4;
    } else {
      requiredLevel = 'zu groß';
      indirectionHops = 0;
    }

    return {
      blockBytes,
      pointersPerBlock,
      directBlocks,
      singleIndirectBlocks,
      doubleIndirectBlocks,
      tripleIndirectBlocks,
      totalBlocks,
      directBytes,
      singleBytes,
      doubleBytes,
      tripleBytes,
      maxBytes,
      neededBlocks,
      requiredLevel,
      indirectionHops,
    };
  }, [blockSizeKiB, pointerSizeBytes, selectedFileSizeMiB]);

  const INITIAL_LINKS: LinkEntry[] = [
    {
      id: 'orig',
      name: 'beispiel.txt',
      kind: 'hard',
      targetInode: 31254650,
      targetPath: 'beispiel.txt',
      isOriginal: true,
    },
    {
      id: 'hard1',
      name: 'hard-beispiel.txt',
      kind: 'hard',
      targetInode: 31254650,
      targetPath: 'hard-beispiel.txt',
    },
    {
      id: 'soft1',
      name: 'soft-beispiel.txt',
      kind: 'soft',
      targetInode: 31254653,
      targetPath: 'beispiel.txt',
    },
  ];

  const [links, setLinks] = useState<LinkEntry[]>(INITIAL_LINKS);
  const [linkLog, setLinkLog] = useState<string>('Ausgangszustand: beispiel.txt (Inode #31254650) hat einen Hardlink und einen Softlink.');
  const [hardCounter, setHardCounter] = useState<number>(2);

  const hardLinkCount = useMemo(
    () => links.filter((l) => l.kind === 'hard' && l.targetInode === 31254650).length,
    [links]
  );

  const dataBlocksAlive = hardLinkCount > 0;

  const isSoftTargetPresent = (soft: LinkEntry) =>
    links.some((l) => l.name === soft.targetPath);

  const addExtraHardLink = () => {
    if (!dataBlocksAlive) {
      setLinkLog('Aktion blockiert: Inode #31254650 existiert nicht mehr (Link-Count = 0).');
      return;
    }
    const candidate = `hard-kopie-${hardCounter}.txt`;
    if (links.some((l) => l.name === candidate)) return;
    setLinks((prev) => [
      ...prev,
      {
        id: `hard-${hardCounter}`,
        name: candidate,
        kind: 'hard',
        targetInode: 31254650,
        targetPath: candidate,
      },
    ]);
    setHardCounter((c) => c + 1);
    setLinkLog(`ln ${links.find((l) => l.kind === 'hard')?.name ?? 'beispiel.txt'} ${candidate} -> Link-Count steigt auf ${hardLinkCount + 1}.`);
  };

  const removeLinkEntry = (entry: LinkEntry) => {
    const next = links.filter((l) => l.id !== entry.id);
    setLinks(next);
    if (entry.kind === 'hard') {
      const remaining = next.filter((l) => l.kind === 'hard' && l.targetInode === 31254650).length;
      if (remaining === 0) {
        setLinkLog(`rm ${entry.name} -> Link-Count fällt auf 0! Inode #31254650 und alle Datenblöcke werden jetzt freigegeben.`);
      } else {
        setLinkLog(`rm ${entry.name} -> Link-Count sinkt auf ${remaining}. Datenblöcke bleiben über die verbleibenden Hardlinks erhalten!`);
      }
    } else {
      setLinkLog(`rm ${entry.name} -> Nur der Symlink-Inode (#${entry.targetInode}) wird entfernt; Zieldatei bleibt unberührt.`);
    }
  };

  const renameOriginal = () => {
    const orig = links.find((l) => l.name === 'beispiel.txt');
    if (!orig) {
      setLinkLog('beispiel.txt ist nicht vorhanden (bereits gelöscht oder umbenannt).');
      return;
    }
    setLinks((prev) =>
      prev.map((l) => (l.id === orig.id ? { ...l, name: 'archiv.txt', targetPath: 'archiv.txt' } : l))
    );
    setLinkLog(
      'mv beispiel.txt archiv.txt -> Hardlinks zeigen weiter auf Inode #31254650 (funktionieren!), aber soft-beispiel.txt verweist noch auf den Pfad "beispiel.txt" -> Dangling Symlink!'
    );
  };

  const resetLinks = () => {
    setLinks(INITIAL_LINKS);
    setHardCounter(2);
    setLinkLog('Ausgangszustand wiederhergestellt: Link-Count = 2, Softlink verweist gültig auf "beispiel.txt".');
  };

  // =========================================================
  // Tab 3: RAID 0 / 1 / 5 & LVM
  // =========================================================
  const [raidLevel, setRaidLevel] = useState<RaidLevel>('raid5');
  const [diskCount, setDiskCount] = useState<number>(4);
  const [failedDisks, setFailedDisks] = useState<number[]>([]);
  const diskSizeTB = 1;

  const handleRaidLevelChange = (lvl: RaidLevel) => {
    setRaidLevel(lvl);
    setFailedDisks([]);
    if (lvl === 'raid5' && diskCount < 3) {
      setDiskCount(4);
    } else if (lvl === 'raid1' && diskCount > 4) {
      setDiskCount(2);
    }
  };

  const toggleDiskFailure = (idx: number) => {
    setFailedDisks((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
    );
  };

  const raidStatus = useMemo(() => {
    const failedCount = failedDisks.length;
    const rawCapacityTB = diskCount * diskSizeTB;

    if (raidLevel === 'raid0') {
      const intact = failedCount === 0;
      return {
        netCapacityTB: rawCapacityTB,
        overheadDesc: '0 % Redundanz (100 % Nutzkapazität)',
        tolerance: '0 Plattenausfälle',
        canRead: intact,
        canWrite: intact,
        health: intact ? ('success' as const) : ('danger' as const),
        headline: intact
          ? 'Betriebsbereit — maximale Striping-Geschwindigkeit'
          : `Totalausfall! ${failedCount} Platte(n) defekt — alle gestripten Daten sind verloren.`,
      };
    }

    if (raidLevel === 'raid1') {
      const intact = failedCount < diskCount;
      const degraded = failedCount > 0 && intact;
      return {
        netCapacityTB: diskSizeTB,
        overheadDesc: `${diskCount}-fach Spiegelung (${Math.round((1 / diskCount) * 100)} % Nutzkapazität)`,
        tolerance: `Bis zu ${diskCount - 1} Plattenausfälle`,
        canRead: intact,
        canWrite: intact,
        health: !intact ? ('danger' as const) : degraded ? ('warning' as const) : ('success' as const),
        headline: !intact
          ? 'Totalausfall! Alle Spiegelplatten sind ausgefallen.'
          : degraded
          ? `Degraded Mode: ${failedCount} Platte(n) defekt, aber alle Blöcke liegen noch gespiegelt vor — Lesen & Schreiben aktiv!`
          : 'Betriebsbereit — jeder Block wird vollständig auf alle Platten gespiegelt.',
      };
    }

    // RAID 5
    const intact = failedCount <= 1;
    const degraded = failedCount === 1;
    return {
      netCapacityTB: (diskCount - 1) * diskSizeTB,
      overheadDesc: `Verteilte Parität (N-1 = ${diskCount - 1} TB von ${rawCapacityTB} TB nutzbar)`,
      tolerance: 'Genau 1 Plattenausfall',
      canRead: intact,
      canWrite: intact,
      health: !intact ? ('danger' as const) : degraded ? ('warning' as const) : ('success' as const),
      headline: !intact
        ? `Totalausfall! ${failedCount} Platten gleichzeitig ausgefallen — Parität reicht nur für max. 1 Ausfall.`
        : degraded
        ? `Degraded Mode: Platte ${failedDisks[0]} defekt — fehlende Datenblöcke werden live per XOR-Parität rekonstruiert!`
        : 'Betriebsbereit — Daten und Paritätsblöcke (Ap, Bp, Cp, Dp) rotieren über alle Platten.',
    };
  }, [raidLevel, diskCount, failedDisks]);

  const raidRows = useMemo(() => {
    const stripeNames = ['A', 'B', 'C', 'D'];
    if (raidLevel === 'raid0') {
      let blockNum = 1;
      return stripeNames.slice(0, 3).map(() => {
        const row = Array.from({ length: diskCount }, () => {
          const label = `A${blockNum}`;
          blockNum += 1;
          return { label, isParity: false };
        });
        return row;
      });
    }
    if (raidLevel === 'raid1') {
      return ['A1', 'A2', 'A3'].map((blk) =>
        Array.from({ length: diskCount }, () => ({ label: blk, isParity: false }))
      );
    }
    // RAID 5 with rotating parity
    return stripeNames.map((letter, rowIdx) => {
      const parityCol = (diskCount - 1 - (rowIdx % diskCount) + diskCount) % diskCount;
      let dataIdx = 1;
      return Array.from({ length: diskCount }, (_, colIdx) => {
        if (colIdx === parityCol) {
          return { label: `${letter}p`, isParity: true };
        }
        const label = `${letter}${dataIdx}`;
        dataIdx += 1;
        return { label, isParity: false };
      });
    });
  }, [raidLevel, diskCount]);

  // LVM interactive state
  const [lvmThirdDisk, setLvmThirdDisk] = useState(false);
  const [lvHomeGiB, setLvHomeGiB] = useState(400);
  const [lvVarGiB, setLvVarGiB] = useState(300);

  const lvmStats = useMemo(() => {
    const pvCount = lvmThirdDisk ? 3 : 2;
    const vgTotalGiB = pvCount * 500;
    const peSizeMiB = 4;
    const totalPE = (vgTotalGiB * 1024) / peSizeMiB;
    const usedGiB = lvHomeGiB + lvVarGiB;
    const freeGiB = vgTotalGiB - usedGiB;
    const freePE = (freeGiB * 1024) / peSizeMiB;
    return { pvCount, vgTotalGiB, peSizeMiB, totalPE, usedGiB, freeGiB, freePE };
  }, [lvmThirdDisk, lvHomeGiB, lvVarGiB]);

  const adjustLv = (which: 'home' | 'var', deltaGiB: number) => {
    if (which === 'home') {
      const next = lvHomeGiB + deltaGiB;
      if (next >= 100 && next + lvVarGiB <= lvmStats.vgTotalGiB) setLvHomeGiB(next);
    } else {
      const next = lvVarGiB + deltaGiB;
      if (next >= 100 && lvHomeGiB + next <= lvmStats.vgTotalGiB) setLvVarGiB(next);
    }
  };

  return (
    <section className="lab-container" aria-label="Dateisysteme, Rechte und RAID Labor">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <HardDrive size={18} style={{ color: 'var(--accent)' }} />
            Dateisysteme, Rechte &amp; RAID-Labor
          </div>
          {!compact && (
            <div className="lab-subtitle">
              UNIX-Rechtebitmatrix, Inode-Zeigerberechnung, Hard-/Softlinks, RAID 0/1/5-Ausfallsimulation und LVM-Schichten
            </div>
          )}
        </div>
        <span className="badge">Kapitel 4 · Interaktives Labor</span>
      </div>

      <div className="lab-tabs" role="tablist" aria-label="Laborbereiche">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chmod'}
          className={`lab-tab ${activeTab === 'chmod' ? 'active' : ''}`}
          onClick={() => setActiveTab('chmod')}
        >
          <Lock size={14} />
          1. UNIX-Rechte &amp; chmod
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inodes'}
          className={`lab-tab ${activeTab === 'inodes' ? 'active' : ''}`}
          onClick={() => setActiveTab('inodes')}
        >
          <Link2 size={14} />
          2. Inodes &amp; Hard/Soft Links
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'raid-lvm'}
          className={`lab-tab ${activeTab === 'raid-lvm' ? 'active' : ''}`}
          onClick={() => setActiveTab('raid-lvm')}
        >
          <Database size={14} />
          3. RAID 0/1/5 &amp; LVM
        </button>
      </div>

      <div className="lab-body lab-tab-panel" key={activeTab}>
        {/* =======================================================
            TAB 1: CHMOD
           ======================================================= */}
        {activeTab === 'chmod' && (
          <>
            <div className="lab-controls">
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Objekttyp:
              </span>
              <button
                type="button"
                className={`btn btn-sm ${fileKind === 'file' ? 'btn-primary' : ''}`}
                onClick={() => setFileKind('file')}
              >
                <FileText size={14} />
                Reguläre Datei (-)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${fileKind === 'dir' ? 'btn-primary' : ''}`}
                onClick={() => setFileKind('dir')}
              >
                <Folder size={14} />
                Verzeichnis (d)
              </button>

              <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Presets:
              </span>
              {CHMOD_PRESETS.map((p) => (
                <button
                  key={p.octal}
                  type="button"
                  className={`btn btn-sm ${octalString === p.octal ? 'btn-primary' : ''}`}
                  onClick={() => applyOctalPreset(p.octal, p.kind)}
                  title={p.desc}
                >
                  {p.octal}
                </button>
              ))}
            </div>

            <div className="lab-grid-2">
              {/* 3x3 Permission Matrix */}
              <div className="lab-panel" style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                  3×3-Rechtematrix (klicken zum Umschalten)
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {SUBJECT_META.map((subj) => {
                    const subjOctal = bitsToOctal(perms[subj.key]);
                    return (
                      <div
                        key={subj.key}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(100px, 1.2fr) repeat(3, minmax(0, 1fr)) 54px',
                          gap: '0.45rem',
                          alignItems: 'center',
                          padding: '0.55rem 0.65rem',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg-surface)',
                          border: '1.5px solid var(--border-subtle)',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{subj.label}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>{subj.short}</div>
                        </div>

                        {BIT_META.map((bit) => {
                          const active = perms[subj.key][bit.key];
                          return (
                            <label
                              key={bit.key}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.15rem',
                                padding: '0.35rem 0.25rem',
                                borderRadius: 'var(--radius-sm)',
                                border: `1.5px solid ${active ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                                background: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                                cursor: 'pointer',
                                userSelect: 'none',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() => togglePerm(subj.key, bit.key)}
                                aria-label={`${subj.label} ${bit.label}`}
                              />
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700 }}>
                                {bit.key} ({bit.weight})
                              </span>
                            </label>
                          );
                        })}

                        <div
                          key={`${subj.key}-${subjOctal}-${chmodPulse}`}
                          className="token-pop"
                          style={{
                            justifyContent: 'center',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '1.1rem',
                            fontWeight: 800,
                            color: 'var(--accent)',
                          }}
                        >
                          {subjOctal}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live ls -l, chmod & meaning */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
                <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--code-muted)', textTransform: 'uppercase' }}>
                    Live-Ausgabe: <code className="inline-code">ls -l</code> &amp; <code className="inline-code">chmod</code>
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, wordBreak: 'break-all' }}>
                    <span style={{ color: 'var(--syn-preproc)' }}>{lsTypeChar}</span>
                    <span style={{ color: 'var(--syn-type)' }}>{rwxUser}</span>
                    <span style={{ color: 'var(--syn-keyword)' }}>{rwxGroup}</span>
                    <span style={{ color: 'var(--syn-number)' }}>{rwxOther}</span>
                    <span style={{ color: 'var(--code-muted)' }}>
                      {' '}
                      {fileKind === 'dir' ? '2' : '1'} anna dev {fileKind === 'dir' ? '4096' : '1280'} Nov 13{' '}
                      {targetName}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      alignItems: 'center',
                      paddingTop: '0.4rem',
                      borderTop: '1px solid var(--code-border)',
                    }}
                  >
                    <span style={{ color: 'var(--syn-func)', fontWeight: 700 }}>
                      $ chmod {octalString} {targetName}
                    </span>
                    <span style={{ color: 'var(--code-muted)', fontSize: '0.78rem' }}>
                      (u={bitsToOctal(perms.user)} · g={bitsToOctal(perms.group)} · o={bitsToOctal(perms.other)})
                    </span>
                  </div>
                </div>

                <div className="lab-panel">
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    Effektive Rechte ({fileKind === 'dir' ? 'Verzeichnis d' : 'Reguläre Datei -'})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {SUBJECT_META.map((subj) => {
                      const items = explainSubjectRights(perms[subj.key]);
                      return (
                        <div
                          key={subj.key}
                          style={{
                            fontSize: '0.8rem',
                            padding: '0.45rem 0.6rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          <strong>
                            {subj.label} (<code className="inline-code">{bitsToRwx(perms[subj.key])}</code>):
                          </strong>{' '}
                          <span style={{ color: 'var(--text-secondary)' }}>{items.join(' · ')}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lab-status-banner info" style={{ fontSize: '0.82rem' }}>
                  {fileKind === 'dir' ? (
                    <>
                      <strong>Klausurfalle Verzeichnisrechte:</strong> Bei Verzeichnissen bedeutet{' '}
                      <code className="inline-code">r</code> nur „Dateinamen per <code className="inline-code">ls</code>{' '}
                      auflisten“, <code className="inline-code">x</code> „Betreten (<code className="inline-code">cd</code>)
                      &amp; Inode-Metadaten lesen“ und <code className="inline-code">w</code> „Einträge anlegen/löschen“
                      (was ohne <code className="inline-code">x</code> nicht greift!).
                    </>
                  ) : (
                    <>
                      <strong>Dateirechte vs. Löschrecht:</strong> Ob du den Inhalt von{' '}
                      <code className="inline-code">{targetName}</code> ändern darfst, hängt vom{' '}
                      <code className="inline-code">w</code>-Bit der Datei ab. Ob du sie löschen oder umbenennen darfst,
                      bestimmt hingegen das <code className="inline-code">w</code>-Bit des <em>übergeordneten Verzeichnisses</em>!
                    </>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* =======================================================
            TAB 2: INODES & LINKS
           ======================================================= */}
        {activeTab === 'inodes' && (
          <>
            {/* Part 1: Inode Block Pointers */}
            <div className="lab-panel">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '0.85rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>
                    Teil 1: Inode-Blockzeiger &amp; maximale Dateigröße
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Standardmodell: 10 direkte Zeiger + 1× einfach, 1× doppelt, 1× dreifach indirekt
                  </div>
                </div>
                <div className="lab-controls">
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    Blockgröße:
                  </span>
                  {[1, 2, 4, 8].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`btn btn-sm ${blockSizeKiB === sz ? 'btn-primary' : ''}`}
                      onClick={() => setBlockSizeKiB(sz)}
                    >
                      {sz} KiB
                    </button>
                  ))}
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginLeft: '0.35rem' }}>
                    Zeiger:
                  </span>
                  {([4, 8] as const).map((pz) => (
                    <button
                      key={pz}
                      type="button"
                      className={`btn btn-sm ${pointerSizeBytes === pz ? 'btn-primary' : ''}`}
                      onClick={() => setPointerSizeBytes(pz)}
                    >
                      {pz} B
                    </button>
                  ))}
                </div>
              </div>

              <div className="lab-grid-2" style={{ marginBottom: '0.85rem' }}>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    Zeiger pro Indirektionsblock:{' '}
                    <code className="inline-code">
                      P = {inodeCalc.blockBytes} B / {pointerSizeBytes} B = {inodeCalc.pointersPerBlock.toLocaleString('de-DE')}
                    </code>
                  </div>

                  {[
                    {
                      key: 'direkt',
                      title: '10 × Direkte Blockzeiger',
                      blocks: inodeCalc.directBlocks,
                      bytes: inodeCalc.directBytes,
                      formula: '10 Blöcke',
                    },
                    {
                      key: 'einfach',
                      title: '1 × Einfach indirekt',
                      blocks: inodeCalc.singleIndirectBlocks,
                      bytes: inodeCalc.singleBytes,
                      formula: `${inodeCalc.pointersPerBlock.toLocaleString('de-DE')} Blöcke`,
                    },
                    {
                      key: 'doppelt',
                      title: '1 × Doppelt indirekt',
                      blocks: inodeCalc.doubleIndirectBlocks,
                      bytes: inodeCalc.doubleBytes,
                      formula: `${inodeCalc.pointersPerBlock}² = ${inodeCalc.doubleIndirectBlocks.toLocaleString('de-DE')}`,
                    },
                    {
                      key: 'dreifach',
                      title: '1 × Dreifach indirekt',
                      blocks: inodeCalc.tripleIndirectBlocks,
                      bytes: inodeCalc.tripleBytes,
                      formula: `${inodeCalc.pointersPerBlock}³ = ${inodeCalc.tripleIndirectBlocks.toLocaleString('de-DE')}`,
                    },
                  ].map((lvl) => {
                    const isUsed = inodeCalc.requiredLevel === lvl.key;
                    return (
                      <div
                        key={lvl.key}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.45rem 0.6rem',
                          borderRadius: 'var(--radius-sm)',
                          background: isUsed ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                          border: `1.5px solid ${isUsed ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                          fontSize: '0.8rem',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700 }}>{lvl.title}</div>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                            {lvl.formula}
                          </div>
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                          {formatBytesBinary(lvl.bytes)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ fontSize: '0.74rem', color: 'var(--code-muted)', textTransform: 'uppercase' }}>
                      Maximale Dateigröße bei {blockSizeKiB} KiB / {pointerSizeBytes}-B-Zeiger
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--syn-type)' }}>
                      {formatBytesBinary(inodeCalc.maxBytes)}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--code-muted)' }}>
                      = {inodeCalc.totalBlocks.toLocaleString('de-DE')} Datenblöcke à {blockSizeKiB} KiB
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface)',
                      border: '1.5px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label htmlFor="inode-filesize-range" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                        Test-Dateigröße: {selectedFileSizeMiB < 1 ? `${Math.round(selectedFileSizeMiB * 1024)} KiB` : `${selectedFileSizeMiB} MiB`}
                      </label>
                      <div className="lab-controls">
                        {[0.02, 2, 64, 4096].map((val) => (
                          <button
                            key={val}
                            type="button"
                            className={`btn btn-sm ${selectedFileSizeMiB === val ? 'btn-primary' : ''}`}
                            onClick={() => setSelectedFileSizeMiB(val)}
                          >
                            {val < 1 ? '20 KiB' : val >= 1024 ? `${val / 1024} GiB` : `${val} MiB`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      id="inode-filesize-range"
                      type="range"
                      min={0.01}
                      max={4096}
                      step={1}
                      value={selectedFileSizeMiB}
                      onChange={(e) => setSelectedFileSizeMiB(Number(e.target.value))}
                    />
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Benötigt <strong>{inodeCalc.neededBlocks.toLocaleString('de-DE')}</strong> Blöcke → maximale
                      Adressierungstiefe: <strong>{inodeCalc.requiredLevel}</strong>{' '}
                      {inodeCalc.indirectionHops > 0 && (
                        <span>
                          ({inodeCalc.indirectionHops} Block-Lesezugriff{inodeCalc.indirectionHops > 1 ? 'e' : ''} bis
                          zum letzten Datenblock)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Part 2: Hard Link vs. Soft Link Simulator */}
            <div className="lab-panel">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '0.75rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>
                    Teil 2: Hard Link (<code className="inline-code">ln</code>) vs. Soft Link (<code className="inline-code">ln -s</code>) Simulator
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Ein Inode speichert alle Metadaten außer dem Dateinamen; gelöscht wird erst bei Link-Count = 0
                  </div>
                </div>

                <div className="lab-controls">
                  <button type="button" className="btn btn-sm" onClick={addExtraHardLink} disabled={!dataBlocksAlive}>
                    <Plus size={14} />
                    ln (Hardlink)
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={renameOriginal}
                    disabled={!links.some((l) => l.name === 'beispiel.txt')}
                  >
                    mv beispiel.txt archiv.txt
                  </button>
                  <button type="button" className="btn btn-sm" onClick={resetLinks}>
                    <RotateCcw size={14} />
                    Zurücksetzen
                  </button>
                </div>
              </div>

              <div className="lab-grid-3" style={{ marginBottom: '0.75rem' }}>
                {/* Column 1: Directory entries */}
                <div
                  style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    Verzeichnis-Einträge
                  </div>
                  {links.length === 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Verzeichnis ist leer.</div>
                  ) : (
                    links.map((entry) => {
                      const broken = entry.kind === 'soft' && !isSoftTargetPresent(entry);
                      return (
                        <div
                          key={entry.id}
                          className="reveal-soft"
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.45rem 0.55rem',
                            borderRadius: 'var(--radius-sm)',
                            background: broken ? 'var(--danger-soft)' : 'var(--bg-subtle)',
                            border: `1.5px solid ${broken ? 'var(--danger-border)' : 'var(--border-subtle)'}`,
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700 }}>
                              {entry.name}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                              {entry.kind === 'hard'
                                ? `Hardlink → Inode #${entry.targetInode}`
                                : broken
                                ? `Dangling Symlink! Ziel "${entry.targetPath}" fehlt`
                                : `Softlink (#${entry.targetInode}) → "${entry.targetPath}"`}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => removeLinkEntry(entry)}
                            title={`rm ${entry.name}`}
                            aria-label={`${entry.name} löschen`}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Column 2: Inode Table */}
                <div
                  style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    background: dataBlocksAlive ? 'var(--success-soft)' : 'var(--danger-soft)',
                    border: `1.5px solid ${dataBlocksAlive ? 'var(--success-border)' : 'var(--danger-border)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    Inode-Tabelle
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700 }}>
                    Inode #31254650
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem' }}>
                    <span>Link-Count:</span>
                    <span
                      key={hardLinkCount}
                      className="token-pop"
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 800 }}
                    >
                      {hardLinkCount}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {dataBlocksAlive
                      ? 'Status: Aktiv — Metadaten (Rechte, UID, Größe, Blockzeiger) vorhanden.'
                      : 'Status: Freigegeben — kein Verzeichniseintrag zeigt mehr auf diesen Inode.'}
                  </div>
                  {links.some((l) => l.kind === 'soft') && (
                    <div
                      style={{
                        marginTop: '0.25rem',
                        paddingTop: '0.4rem',
                        borderTop: '1px solid var(--border-subtle)',
                        fontSize: '0.76rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Inode #31254653 (Softlink): speichert nur die Zeichenkette <code className="inline-code">"beispiel.txt"</code>.
                    </div>
                  )}
                </div>

                {/* Column 3: Data blocks */}
                <div
                  style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    background: dataBlocksAlive ? 'var(--bg-surface)' : 'var(--bg-subtle)',
                    border: `1.5px solid ${dataBlocksAlive ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    Datenblöcke auf Datenträger
                  </div>
                  {dataBlocksAlive ? (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--success)', fontWeight: 700, fontSize: '0.84rem' }}>
                        <CheckCircle2 size={16} />
                        Dateninhalt erhalten!
                      </div>
                      <pre className="lab-mono-box" style={{ margin: 0, fontSize: '0.76rem' }}>
                        {`Block 4012: "BSN Kapitel 4"\nBlock 4013: "Inodes & Links"`}
                      </pre>
                    </>
                  ) : (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--danger)', fontWeight: 700, fontSize: '0.84rem' }}>
                        <Unlink size={16} />
                        Blöcke zum Überschreiben freigegeben
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Erst mit dem letzten Hardlink (<code className="inline-code">Link-Count === 0</code>) gibt
                        das Betriebssystem den Speicherplatz frei.
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="lab-status-banner info" style={{ fontSize: '0.82rem' }}>
                <strong>Letzte Aktion:</strong> {linkLog}
              </div>
            </div>
          </>
        )}

        {/* =======================================================
            TAB 3: RAID & LVM
           ======================================================= */}
        {activeTab === 'raid-lvm' && (
          <>
            <div className="lab-panel">
              <div className="lab-controls" style={{ marginBottom: '0.85rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  RAID-Level:
                </span>
                {(
                  [
                    { id: 'raid0', label: 'RAID 0 (Striping)' },
                    { id: 'raid1', label: 'RAID 1 (Mirroring)' },
                    { id: 'raid5', label: 'RAID 5 (Verteilte Parität)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`btn btn-sm ${raidLevel === item.id ? 'btn-primary' : ''}`}
                    onClick={() => handleRaidLevelChange(item.id)}
                  >
                    {item.label}
                  </button>
                ))}

                <span style={{ marginLeft: 'auto', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Platten (je 1 TB):
                </span>
                {[2, 3, 4].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    className={`btn btn-sm ${diskCount === cnt ? 'btn-primary' : ''}`}
                    disabled={raidLevel === 'raid5' && cnt < 3}
                    onClick={() => {
                      setDiskCount(cnt);
                      setFailedDisks((prev) => prev.filter((d) => d < cnt));
                    }}
                  >
                    {cnt}
                  </button>
                ))}
              </div>

              {/* Disk Columns */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${diskCount}, minmax(0, 1fr))`,
                  gap: '0.65rem',
                  marginBottom: '0.85rem',
                }}
              >
                {Array.from({ length: diskCount }, (_, dIdx) => {
                  const isFailed = failedDisks.includes(dIdx);
                  return (
                    <div
                      key={dIdx}
                      style={{
                        padding: '0.7rem',
                        borderRadius: 'var(--radius-md)',
                        border: `1.5px solid ${isFailed ? 'var(--danger-border)' : 'var(--border-strong)'}`,
                        background: isFailed ? 'var(--danger-soft)' : 'var(--bg-surface)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 700 }}>
                          Disk {dIdx}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => toggleDiskFailure(dIdx)}
                          style={{
                            borderColor: isFailed ? 'var(--danger-border)' : 'var(--border-strong)',
                            color: isFailed ? 'var(--danger)' : 'var(--text-primary)',
                          }}
                        >
                          {isFailed ? 'Ersetzen' : 'Ausfall'}
                        </button>
                      </div>

                      <div style={{ fontSize: '0.72rem', color: isFailed ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}>
                        {isFailed ? 'AUSGEFALLEN' : 'ONLINE (1 TB)'}
                      </div>

                      {raidRows.map((row, rIdx) => {
                        const cell = row[dIdx];
                        const recoverableRaid5 = raidLevel === 'raid5' && failedDisks.length === 1 && isFailed;
                        return (
                          <div
                            key={rIdx}
                            className="lab-byte-cell"
                            style={{
                              background: isFailed
                                ? recoverableRaid5
                                  ? 'var(--warning-soft)'
                                  : 'var(--danger-soft)'
                                : cell.isParity
                                ? 'var(--playful-soft)'
                                : 'var(--accent-soft)',
                              borderColor: isFailed
                                ? recoverableRaid5
                                  ? 'var(--warning-border)'
                                  : 'var(--danger-border)'
                                : cell.isParity
                                ? 'var(--playful-border)'
                                : 'var(--accent-border)',
                              color: isFailed
                                ? recoverableRaid5
                                  ? 'var(--warning)'
                                  : 'var(--danger)'
                                : 'var(--text-primary)',
                              fontWeight: 700,
                            }}
                          >
                            <span>{cell.label}</span>
                            <span style={{ fontSize: '0.65rem', opacity: 0.85 }}>
                              {isFailed
                                ? recoverableRaid5
                                  ? 'XOR-Rebuild'
                                  : 'verloren'
                                : cell.isParity
                                ? 'Parität'
                                : 'Daten'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              <div className={`lab-status-banner ${raidStatus.health}`} style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  {raidStatus.health === 'success' ? (
                    <Shield size={16} />
                  ) : raidStatus.health === 'warning' ? (
                    <AlertTriangle size={16} />
                  ) : (
                    <ShieldAlert size={16} />
                  )}
                  {raidStatus.headline}
                </div>
                <div className="lab-grid-3" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                  <div>
                    <strong>Netto-Kapazität:</strong> {raidStatus.netCapacityTB} TB ({raidStatus.overheadDesc})
                  </div>
                  <div>
                    <strong>Fehlertoleranz:</strong> {raidStatus.tolerance}
                  </div>
                  <div>
                    <strong>Lesen / Schreiben:</strong>{' '}
                    {raidStatus.canRead && raidStatus.canWrite ? 'Funktioniert (R/W aktiv)' : 'Nicht möglich (Array offline)'}
                  </div>
                </div>
              </div>
            </div>

            {/* LVM Architecture Layer View */}
            <div className="lab-panel">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '0.75rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Layers size={16} style={{ color: 'var(--accent)' }} />
                    Schichtweiser LVM-Überblick (PV → VG → LV → Dateisystem)
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Logical Volume Management entkoppelt Dateisysteme von festen Partitionsgrenzen (Standard-Extent: 4 MiB)
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${lvmThirdDisk ? 'btn-primary' : ''}`}
                  onClick={() => {
                    if (lvmThirdDisk && lvmStats.usedGiB > 1000) {
                      setLvHomeGiB(400);
                      setLvVarGiB(300);
                    }
                    setLvmThirdDisk((v) => !v);
                  }}
                >
                  {lvmThirdDisk ? '3. Platte /dev/sdc1 entfernen' : '+ 3. Platte /dev/sdc1 (500 GiB) einhängen'}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {/* Layer 1: PV */}
                <div
                  style={{
                    padding: '0.65rem 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    1. Physical Volumes (PV) — Reale Festplatten / Partitionen
                  </div>
                  <div className="lab-controls">
                    <span className="badge">/dev/sda1 · 500 GiB</span>
                    <span className="badge">/dev/sdb1 · 500 GiB</span>
                    {lvmThirdDisk && <span className="badge badge-success token-pop">/dev/sdc1 · 500 GiB</span>}
                  </div>
                </div>

                {/* Layer 2: VG */}
                <div
                  style={{
                    padding: '0.65rem 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-soft)',
                    border: '1.5px solid var(--accent-border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                      2. Volume Group (VG): <code className="inline-code">vg_daten</code> ({lvmStats.vgTotalGiB} GiB Pool)
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                      {lvmStats.totalPE.toLocaleString('de-DE')} PEs à {lvmStats.peSizeMiB} MiB · Frei:{' '}
                      <strong>{lvmStats.freeGiB} GiB</strong> ({lvmStats.freePE.toLocaleString('de-DE')} PEs)
                    </span>
                  </div>
                </div>

                {/* Layer 3 & 4: LV + FS */}
                <div className="lab-grid-2">
                  <div
                    style={{
                      padding: '0.65rem 0.8rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-surface)',
                      border: '1.5px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                        3. LV: <code className="inline-code">lv_home</code> ({lvHomeGiB} GiB)
                      </span>
                      <div className="lab-controls">
                        <button type="button" className="btn btn-sm" onClick={() => adjustLv('home', -100)}>
                          -100
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => adjustLv('home', 100)}>
                          +100
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      4. Dateisystem: <strong>Ext4</strong> auf <code className="inline-code">/home</code> (optional unterhalb mit{' '}
                      <code className="inline-code">dm-crypt/LUKS</code> verschlüsselt)
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '0.65rem 0.8rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-surface)',
                      border: '1.5px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                        3. LV: <code className="inline-code">lv_var</code> ({lvVarGiB} GiB)
                      </span>
                      <div className="lab-controls">
                        <button type="button" className="btn btn-sm" onClick={() => adjustLv('var', -100)}>
                          -100
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => adjustLv('var', 100)}>
                          +100
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      4. Dateisystem: <strong>XFS</strong> auf <code className="inline-code">/var</code> (1 LE = 1 PE = 4 MiB)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
