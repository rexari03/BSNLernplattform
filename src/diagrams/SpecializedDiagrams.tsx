import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Cpu,
  HardDrive,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { TONE_TOKENS } from './layout';
import type {
  DiagramTone,
  HddGeometryDiagramSpec,
  MemoryStackDiagramSpec,
  PartitionDiagramSpec,
  RaidMatrixDiagramSpec,
  TimelineDiagramSpec,
} from './types';

export interface InspectorPayload {
  id: string;
  badge?: string;
  title: string;
  detail: string;
  examTip?: string;
  tone?: DiagramTone;
}

/* ==========================================================================
   1. MEMORY STACK VIEW (#09 & #15)
   ========================================================================== */
export const MemoryStackView: React.FC<{
  spec: MemoryStackDiagramSpec;
  selectedId: string | null;
  onSelect: (payload: InspectorPayload) => void;
}> = ({ spec, selectedId, onSelect }) => {
  const [filter, setFilter] = useState<'all' | 'kernel' | 'dynamic' | 'static'>('all');

  const filters: { id: 'all' | 'kernel' | 'dynamic' | 'static'; label: string }[] = [
    { id: 'all', label: 'Alle Bereiche' },
    { id: 'dynamic', label: 'Dynamisch (Stack / Heap)' },
    { id: 'static', label: 'Statisch (Text / Data / BSS)' },
    { id: 'kernel', label: 'Schutz / Kernel' },
  ];

  const isHighlighted = (cat: string) => {
    if (filter === 'all') return true;
    if (filter === 'kernel') return cat === 'kernel' || cat === 'gap';
    return cat === filter;
  };

  return (
    <div className="bsn-spec-wrap">
      <div className="bsn-spec-toolbar">
        <span className="bsn-spec-toolbar-label">Fokus filtern:</span>
        <div className="bsn-pill-group">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`bsn-diag-pill${filter === f.id ? ' is-active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bsn-mem-stack">
        {spec.regions.map((reg) => {
          const tokens = TONE_TOKENS[reg.tone];
          const active = isHighlighted(reg.category);
          const selected = selectedId === reg.id;
          return (
            <div key={reg.id} className="bsn-mem-row">
              <div className="bsn-mem-addr">
                {reg.addressTop && <span className="bsn-mem-addr-val">{reg.addressTop}</span>}
                {reg.addressBottom && (
                  <span className="bsn-mem-addr-val is-bottom">{reg.addressBottom}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  onSelect({
                    id: reg.id,
                    badge: reg.badge ?? reg.permissions,
                    title: reg.label,
                    detail: reg.detail,
                    examTip: reg.examTip,
                    tone: reg.tone,
                  })
                }
                className={[
                  'bsn-mem-block',
                  reg.category === 'gap' ? 'is-gap' : '',
                  selected ? 'is-selected' : '',
                  !active ? 'is-dimmed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  minHeight: reg.heightPx ?? 52,
                  ['--mem-tone' as string]: tokens.color,
                  ['--mem-soft' as string]: tokens.soft,
                  ['--mem-border' as string]: tokens.border,
                }}
              >
                <div className="bsn-mem-block-main">
                  <div className="bsn-mem-block-title">
                    {reg.growth === 'down' && (
                      <span className="bsn-mem-growth" aria-hidden="true">
                        <ArrowDown size={14} />
                      </span>
                    )}
                    {reg.growth === 'up' && (
                      <span className="bsn-mem-growth" aria-hidden="true">
                        <ArrowUp size={14} />
                      </span>
                    )}
                    <span>{reg.label}</span>
                  </div>
                  {reg.sublabel && <div className="bsn-mem-block-sub">{reg.sublabel}</div>}
                </div>
                <div className="bsn-mem-badges">
                  {reg.permissions && <span className="bsn-diag-chip">{reg.permissions}</span>}
                  {reg.badge && <span className="bsn-diag-chip is-tone">{reg.badge}</span>}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==========================================================================
   2. TIMELINE COMPARE VIEW (#05)
   ========================================================================== */
export const TimelineCompareView: React.FC<{
  spec: TimelineDiagramSpec;
  selectedId: string | null;
  onSelect: (payload: InspectorPayload) => void;
}> = ({ spec, selectedId, onSelect }) => {
  const [cursorCol, setCursorCol] = useState<number>(4);

  const rowBlockAtCol = (rowIdx: number, col: number) => {
    const row = spec.rows[rowIdx];
    let acc = 0;
    for (const blk of row.blocks) {
      if (col >= acc && col < acc + blk.spanCols) return blk;
      acc += blk.spanCols;
    }
    return null;
  };

  return (
    <div className="bsn-spec-wrap">
      <div className="bsn-spec-toolbar">
        <div className="bsn-timeline-scrubber">
          <label htmlFor={`tl-${spec.id}`} className="bsn-spec-toolbar-label">
            <Cpu size={14} /> Zeitscheibe / Takt t = <strong>{cursorCol + 1}</strong> / {spec.totalCols}
          </label>
          <input
            id={`tl-${spec.id}`}
            type="range"
            min={0}
            max={spec.totalCols - 1}
            value={cursorCol}
            onChange={(e) => {
              const nextCol = Number(e.target.value);
              setCursorCol(nextCol);
              const tsBlock = rowBlockAtCol(spec.rows.length - 1, nextCol);
              if (tsBlock) {
                onSelect({
                  id: tsBlock.id,
                  badge: `${spec.rows[spec.rows.length - 1].label} · Takt ${nextCol + 1}`,
                  title: tsBlock.label,
                  detail: tsBlock.detail,
                  tone: tsBlock.tone,
                });
              }
            }}
            className="bsn-range"
          />
        </div>
      </div>

      <div className="bsn-tl-grid">
        {spec.rows.map((row, rowIdx) => {
          const activeAtCol = rowBlockAtCol(rowIdx, cursorCol);
          let colStart = 0;
          return (
            <div key={row.id} className="bsn-tl-row">
              <div className="bsn-tl-meta">
                <div className="bsn-tl-row-title">{row.label}</div>
                <div className="bsn-tl-row-badges">
                  <span className="bsn-diag-chip">{row.badge}</span>
                  <span className="bsn-diag-chip is-tone">{row.efficiencyText}</span>
                </div>
                <div className="bsn-tl-row-summary">{row.summary}</div>
              </div>
              <div
                className="bsn-tl-track"
                style={{ gridTemplateColumns: `repeat(${spec.totalCols}, minmax(0, 1fr))` }}
              >
                {row.blocks.map((blk) => {
                  const start = colStart;
                  const end = colStart + blk.spanCols;
                  colStart = end;
                  const isAtCursor = cursorCol >= start && cursorCol < end;
                  const isSelected = selectedId === blk.id || activeAtCol?.id === blk.id;
                  const tokens = TONE_TOKENS[blk.tone];
                  return (
                    <button
                      key={blk.id}
                      type="button"
                      onClick={() => {
                        setCursorCol(start);
                        onSelect({
                          id: blk.id,
                          badge: `${row.label} · ${row.efficiencyText}`,
                          title: blk.label,
                          detail: blk.detail,
                          tone: blk.tone,
                        });
                      }}
                      className={[
                        'bsn-tl-block',
                        blk.kind === 'idle' ? 'is-idle' : '',
                        isAtCursor ? 'is-cursor' : '',
                        isSelected ? 'is-selected' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={{
                        gridColumn: `span ${blk.spanCols}`,
                        ['--tl-tone' as string]: tokens.color,
                        ['--tl-soft' as string]: tokens.soft,
                        ['--tl-border' as string]: tokens.border,
                      }}
                    >
                      <span>{blk.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==========================================================================
   3. PARTITION BAR VIEW (#10: Interne vs. Externe Fragmentierung)
   ========================================================================== */
export const PartitionBarView: React.FC<{
  spec: PartitionDiagramSpec;
  selectedId: string | null;
  onSelect: (payload: InspectorPayload) => void;
}> = ({ spec, selectedId, onSelect }) => {
  const [phase, setPhase] = useState<'initial' | 'alloc-failed' | 'compacted'>('initial');

  const dynamicSegments =
    phase === 'compacted' ? spec.dynamicAfterCompactSegments : spec.dynamicBeforeSegments;
  const dynamicTotal = dynamicSegments.reduce((sum, s) => sum + s.sizeMb, 0);

  const handleRequest8Mb = () => {
    if (phase === 'compacted') return;
    setPhase('alloc-failed');
    onSelect({
      id: 'ext-frag-alert',
      badge: 'Externe Fragmentierung!',
      title: `Anforderung über ${spec.dynamicIncomingProcessMb} MB abgelehnt`,
      detail:
        'Obwohl insgesamt 4 MB + 6 MB = 10 MB RAM frei sind, existiert keine einzelne zusammenhängende Lücke ≥ 8 MB. Der Prozess passt erst nach einer Speicherkompaktierung.',
      examTip:
        'Externe Fragmentierung entsteht zwischen belegten Partitionen bei dynamischer Partitionierung; Gegenmaßnahme ist Speicherkompaktierung (erfordert Relokation).',
      tone: 'rose',
    });
  };

  const handleCompact = () => {
    setPhase('compacted');
    onSelect({
      id: 'compact-done',
      badge: 'Kompaktierung abgeschlossen',
      title: `P5 (${spec.dynamicIncomingProcessMb} MB) erfolgreich geladen`,
      detail:
        'Durch Zusammenschieben von P1, P3 und P4 an den Speicheranfang verschmelzen die beiden getrennten Lücken (4 MB + 6 MB) zu einer 10-MB-Lücke. P5 (8 MB) passt nun hinein, 2 MB bleiben zusammenhängend frei.',
      examTip:
        'Speicherkompaktierung ist sehr rechenintensiv und funktioniert nur, wenn Prozesse zur Laufzeit verschiebbar sind (Basisregister / Relokation).',
      tone: 'emerald',
    });
  };

  const renderSegments = (
    segments: PartitionDiagramSpec['staticSegments'],
    totalMb: number,
    groupLabel: string
  ) => (
    <div className="bsn-part-bar">
      {segments.map((seg) => {
        const pct = (seg.sizeMb / totalMb) * 100;
        const tokens = TONE_TOKENS[seg.tone];
        const isSelected = selectedId === seg.id;
        return (
          <button
            key={seg.id}
            type="button"
            onClick={() =>
              onSelect({
                id: seg.id,
                badge: `${groupLabel} · ${seg.sizeMb} MB`,
                title: seg.label,
                detail: seg.detail,
                examTip: seg.examTip,
                tone: seg.tone,
              })
            }
            className={[
              'bsn-part-seg',
              `is-${seg.status}`,
              isSelected ? 'is-selected' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{
              width: `${pct}%`,
              ['--seg-tone' as string]: tokens.color,
              ['--seg-soft' as string]: tokens.soft,
              ['--seg-border' as string]: tokens.border,
            }}
            title={`${seg.label} (${seg.sizeMb} MB)`}
          >
            <span className="bsn-part-seg-label">{seg.label}</span>
            <span className="bsn-part-seg-size">{seg.sizeMb} MB</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="bsn-spec-wrap">
      <div className="bsn-part-section">
        <div className="bsn-part-head">
          <div>
            <strong>1. Statische Partitionen</strong> (10 MB | 20 MB | 40 MB)
          </div>
          <span className="bsn-diag-chip is-amber">Interne Fragmentierung: 3 MB + 8 MB ungenutzt</span>
        </div>
        {renderSegments(spec.staticSegments, spec.staticTotalMb, 'Statische Partition')}
      </div>

      <div className="bsn-part-section">
        <div className="bsn-part-head">
          <div>
            <strong>2. Dynamische Partitionierung</strong> (nach Beenden früherer Prozesse)
          </div>
          <div className="bsn-pill-group">
            <button
              type="button"
              className={`bsn-diag-pill${phase === 'alloc-failed' ? ' is-danger' : ''}`}
              onClick={handleRequest8Mb}
              disabled={phase === 'compacted'}
            >
              <Play size={13} />
              <span>{spec.dynamicIncomingProcessMb}-MB-Prozess anfordern</span>
            </button>
            <button
              type="button"
              className={`bsn-diag-pill${phase === 'compacted' ? ' is-active' : ''}`}
              onClick={handleCompact}
              disabled={phase === 'compacted'}
            >
              <Layers size={13} />
              <span>Kompaktierung ausführen</span>
            </button>
            {phase !== 'initial' && (
              <button
                type="button"
                className="bsn-diag-pill"
                onClick={() => setPhase('initial')}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {renderSegments(dynamicSegments, dynamicTotal, 'Dynamische Partition')}

        {phase === 'alloc-failed' && (
          <div className="bsn-part-banner is-danger">
            <AlertTriangle size={15} />
            <span>
              <strong>Abgelehnt:</strong> 4 MB + 6 MB = 10 MB sind insgesamt frei, aber durch P3 getrennt (externe Fragmentierung). Klicke auf „Kompaktierung ausführen“.
            </span>
          </div>
        )}
        {phase === 'compacted' && (
          <div className="bsn-part-banner is-success">
            <CheckCircle2 size={15} />
            <span>
              <strong>Kompaktiert:</strong> Alle laufenden Prozesse wurden an den Anfang verschoben — P5 ({spec.dynamicIncomingProcessMb} MB) passt jetzt in den vereinten Freiraum!
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

/* ==========================================================================
   4. HDD GEOMETRY VIEW (#16: Spur, Zylinder, Sektor, Block, Head)
   ========================================================================== */
export const HddGeometryView: React.FC<{
  spec: HddGeometryDiagramSpec;
  selectedId: string | null;
  onSelect: (payload: InspectorPayload) => void;
}> = ({ spec, selectedId, onSelect }) => {
  const activePartId = (selectedId as HddGeometryDiagramSpec['parts'][number]['id']) || 'track';

  const pickPart = (partId: HddGeometryDiagramSpec['parts'][number]['id']) => {
    const found = spec.parts.find((p) => p.id === partId) ?? spec.parts[0];
    if (found) {
      onSelect({
        id: found.id,
        badge: found.badge,
        title: found.label,
        detail: found.detail,
        examTip: found.examTip,
        tone: found.tone,
      });
    }
  };

  return (
    <div className="bsn-spec-wrap">
      <div className="bsn-spec-toolbar">
        <span className="bsn-spec-toolbar-label">Komponente inspizieren:</span>
        <div className="bsn-pill-group">
          {spec.parts.map((part) => (
            <button
              key={part.id}
              type="button"
              className={`bsn-diag-pill${activePartId === part.id ? ' is-active' : ''}`}
              onClick={() => pickPart(part.id)}
            >
              {part.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bsn-hdd-stage">
        {/* Left SVG: Top-down Platter */}
        <svg viewBox="0 0 320 240" className="bsn-hdd-svg" role="img" aria-label="Festplatte Draufsicht: Spuren, Sektoren und Datenblock">
          {/* Outer platter */}
          <circle cx="135" cy="120" r="102" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="2" />
          {/* Tracks (concentric rings) */}
          <circle
            cx="135"
            cy="120"
            r="84"
            fill="none"
            stroke={activePartId === 'track' ? 'var(--accent)' : 'var(--border-strong)'}
            strokeWidth={activePartId === 'track' ? 14 : 10}
            strokeOpacity={activePartId === 'track' ? 0.35 : 0.3}
            className="bsn-hdd-clickable"
            onClick={() => pickPart('track')}
          />
          <circle
            cx="135"
            cy="120"
            r="60"
            fill="none"
            stroke={activePartId === 'cylinder' ? 'var(--info)' : 'var(--border-subtle)'}
            strokeWidth={activePartId === 'cylinder' ? 12 : 1.5}
            strokeOpacity={activePartId === 'cylinder' ? 0.45 : 1}
            className="bsn-hdd-clickable"
            onClick={() => pickPart('cylinder')}
          />
          <circle cx="135" cy="120" r="38" fill="none" stroke="var(--border-subtle)" strokeWidth="1.5" />

          {/* Sector wedge (45° slice from -40° to 5°) */}
          <path
            d="M 135 120 L 213 55 A 102 102 0 0 1 236 129 Z"
            fill={activePartId === 'sector' ? 'var(--warning)' : 'var(--playful)'}
            fillOpacity={activePartId === 'sector' ? 0.28 : 0.14}
            stroke={activePartId === 'sector' ? 'var(--warning)' : 'var(--playful)'}
            strokeWidth={activePartId === 'sector' ? 2.5 : 1.5}
            className="bsn-hdd-clickable"
            onClick={() => pickPart('sector')}
          />

          {/* Highlighted data block inside intersection of Track t & Sector s */}
          <path
            d="M 192 73 A 74 74 0 0 1 209 126 L 228 128 A 93 93 0 0 0 207 60 Z"
            fill="var(--accent)"
            fillOpacity={activePartId === 'block' ? 0.85 : 0.55}
            stroke="var(--border-ink)"
            strokeWidth="2"
            className="bsn-hdd-clickable"
            onClick={() => pickPart('block')}
          />

          {/* Spindle */}
          <circle cx="135" cy="120" r="18" fill="var(--bg-surface)" stroke="var(--border-ink)" strokeWidth="2" />
          <circle cx="135" cy="120" r="6" fill="var(--border-ink)" />

          {/* Read/Write Actuator Arm */}
          <g className="bsn-hdd-clickable" onClick={() => pickPart('head')}>
            <line
              x1="286"
              y1="204"
              x2="210"
              y2="104"
              stroke={activePartId === 'head' ? 'var(--danger)' : 'var(--text-primary)'}
              strokeWidth={activePartId === 'head' ? 6 : 4.5}
              strokeLinecap="round"
            />
            <circle cx="286" cy="204" r="12" fill="var(--bg-surface)" stroke="var(--border-ink)" strokeWidth="2" />
            <rect
              x="202"
              y="96"
              width="14"
              height="10"
              rx="2"
              fill={activePartId === 'head' ? 'var(--danger)' : 'var(--accent)'}
              stroke="var(--border-ink)"
              strokeWidth="1.5"
            />
          </g>

          {/* Annotations */}
          <text x="135" y="24" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
            Draufsicht (Platte Head h = 0)
          </text>
          <text x="72" y="54" fill="var(--accent)" fontSize="11" fontWeight="700">
            Spur t
          </text>
          <text x="236" y="72" fill="var(--warning)" fontSize="11" fontWeight="700">
            Sektor s
          </text>
          <text x="236" y="122" fill="var(--accent)" fontSize="11" fontWeight="700">
            Block
          </text>
          <text x="255" y="170" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5" fontWeight="600">
            Arm / Kopf h
          </text>
        </svg>

        {/* Right SVG: Side Cross-Section showing Cylinder across Heads h=0 & h=1 */}
        <svg viewBox="0 0 280 240" className="bsn-hdd-svg" role="img" aria-label="Querschnitt: Zylinder über mehrere Schreib- und Leseköpfe">
          <text x="140" y="24" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
            Seitenansicht: Zylinder c
          </text>

          {/* Cylinder vertical highlight columns */}
          <rect
            x="84"
            y="54"
            width="24"
            height="136"
            rx="4"
            fill="var(--info)"
            fillOpacity={activePartId === 'cylinder' ? 0.3 : 0.14}
            stroke="var(--info)"
            strokeWidth={activePartId === 'cylinder' ? 2.2 : 1.3}
            strokeDasharray="4 3"
            className="bsn-hdd-clickable"
            onClick={() => pickPart('cylinder')}
          />
          <rect
            x="172"
            y="54"
            width="24"
            height="136"
            rx="4"
            fill="var(--info)"
            fillOpacity={activePartId === 'cylinder' ? 0.3 : 0.14}
            stroke="var(--info)"
            strokeWidth={activePartId === 'cylinder' ? 2.2 : 1.3}
            strokeDasharray="4 3"
            className="bsn-hdd-clickable"
            onClick={() => pickPart('cylinder')}
          />

          {/* Spindle shaft */}
          <rect x="131" y="48" width="18" height="150" rx="3" fill="var(--bg-muted)" stroke="var(--border-ink)" strokeWidth="1.5" />

          {/* Upper Platter */}
          <rect x="44" y="84" width="192" height="14" rx="4" fill="var(--bg-surface)" stroke="var(--border-ink)" strokeWidth="1.8" />
          {/* Lower Platter */}
          <rect x="44" y="150" width="192" height="14" rx="4" fill="var(--bg-surface)" stroke="var(--border-ink)" strokeWidth="1.8" />

          {/* Actuator Combs & Heads h=0..3 */}
          <g className="bsn-hdd-clickable" onClick={() => pickPart('head')}>
            <line x1="252" y1="68" x2="252" y2="178" stroke="var(--text-primary)" strokeWidth="5" strokeLinecap="round" />
            <line x1="252" y1="74" x2="184" y2="74" stroke="var(--danger)" strokeWidth="2.5" />
            <rect x="178" y="75" width="12" height="7" rx="1.5" fill="var(--danger)" />
            <line x1="252" y1="140" x2="184" y2="140" stroke="var(--danger)" strokeWidth="2.5" />
            <rect x="178" y="141" width="12" height="7" rx="1.5" fill="var(--danger)" />
          </g>

          <text x="244" y="64" textAnchor="end" fill="var(--danger)" fontSize="10.5" fontWeight="700">
            Head h = 0
          </text>
          <text x="244" y="131" textAnchor="end" fill="var(--danger)" fontSize="10.5" fontWeight="700">
            Head h = 1
          </text>
          <text x="140" y="216" textAnchor="middle" fill="var(--info)" fontSize="11" fontWeight="700">
            Zylinder c = gleiche Spur auf allen Platten
          </text>
        </svg>
      </div>
    </div>
  );
};

/* ==========================================================================
   5. RAID MATRIX VIEW (#20: RAID 0, RAID 1, RAID 5 + Ausfall-Simulator)
   ========================================================================== */
export const RaidMatrixView: React.FC<{
  spec: RaidMatrixDiagramSpec;
  selectedId: string | null;
  onSelect: (payload: InspectorPayload) => void;
}> = ({ spec, selectedId, onSelect }) => {
  const [modeIdx, setModeIdx] = useState(0);
  const [failedDiskIdx, setFailedDiskIdx] = useState<number | null>(null);

  const mode = spec.modes[modeIdx] ?? spec.modes[0];

  const handleModeChange = (idx: number) => {
    setModeIdx(idx);
    setFailedDiskIdx(null);
    const next = spec.modes[idx];
    onSelect({
      id: next.id,
      badge: next.badge,
      title: next.label,
      detail: next.summary,
      examTip: next.examTip,
      tone: next.id === 'raid0' ? 'amber' : next.id === 'raid1' ? 'sky' : 'teal',
    });
  };

  const toggleDiskFailure = () => {
    const next = failedDiskIdx === null ? 1 : null;
    setFailedDiskIdx(next);
    if (next !== null) {
      onSelect({
        id: `${mode.id}-fail`,
        badge: mode.survivesSingleDiskFailure ? 'Fehlertolerant' : 'Totalausfall!',
        title: `Ausfall von Disk ${next} bei ${mode.label}`,
        detail: mode.failureExplanation,
        examTip: mode.examTip,
        tone: mode.survivesSingleDiskFailure ? 'emerald' : 'rose',
      });
    }
  };

  return (
    <div className="bsn-spec-wrap">
      <div className="bsn-spec-toolbar">
        <div className="bsn-pill-group">
          {spec.modes.map((m, i) => (
            <button
              key={m.id}
              type="button"
              className={`bsn-diag-pill${modeIdx === i ? ' is-active' : ''}`}
              onClick={() => handleModeChange(i)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`bsn-diag-pill${failedDiskIdx !== null ? ' is-danger' : ''}`}
          onClick={toggleDiskFailure}
        >
          <ShieldAlert size={13} />
          <span>{failedDiskIdx !== null ? 'Disk 1 wiederherstellen' : 'Ausfall von Disk 1 testen'}</span>
        </button>
      </div>

      <div className="bsn-raid-kpis">
        <span className="bsn-diag-chip">Min. Platten: {mode.minDisks}</span>
        <span className="bsn-diag-chip is-tone">Nutzkapazität: {mode.efficiency}</span>
        <span className={`bsn-diag-chip ${mode.survivesSingleDiskFailure ? 'is-success' : 'is-danger'}`}>
          Ausfalltoleranz: {mode.faultTolerance}
        </span>
      </div>

      <div
        className="bsn-raid-disks"
        style={{ gridTemplateColumns: `repeat(${mode.disks.length}, minmax(0, 1fr))` }}
      >
        {mode.disks.map((disk, dIdx) => {
          const isFailed = failedDiskIdx === dIdx;
          return (
            <div key={disk.id} className={`bsn-raid-disk${isFailed ? ' is-failed' : ''}`}>
              <div className="bsn-raid-disk-head">
                <HardDrive size={14} />
                <span>{disk.label}</span>
                {isFailed && <span className="bsn-diag-chip is-danger">DEFEKT</span>}
              </div>
              <div className="bsn-raid-blocks">
                {disk.blocks.map((blk) => {
                  const tokens = TONE_TOKENS[blk.tone];
                  return (
                    <button
                      key={blk.id}
                      type="button"
                      onClick={() =>
                        onSelect({
                          id: blk.id,
                          badge: `${mode.label} · ${disk.label}`,
                          title: `Block ${blk.label} (${blk.role === 'parity' ? 'Parität' : blk.role === 'mirror' ? 'Spiegel' : 'Daten'})`,
                          detail: blk.detail,
                          examTip: mode.examTip,
                          tone: blk.tone,
                        })
                      }
                      className={[
                        'bsn-raid-block',
                        `is-${blk.role}`,
                        selectedId === blk.id ? 'is-selected' : '',
                        isFailed ? 'is-lost' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={{
                        ['--blk-tone' as string]: tokens.color,
                        ['--blk-soft' as string]: tokens.soft,
                        ['--blk-border' as string]: tokens.border,
                      }}
                    >
                      <span>{blk.label}</span>
                      <span className="bsn-raid-block-role">
                        {blk.role === 'parity' ? 'XOR' : blk.role === 'mirror' ? 'Kopie' : 'Daten'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {failedDiskIdx !== null && (
        <div className={`bsn-part-banner ${mode.survivesSingleDiskFailure ? 'is-success' : 'is-danger'}`}>
          {mode.survivesSingleDiskFailure ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
          <span>{mode.failureExplanation}</span>
        </div>
      )}
    </div>
  );
};
