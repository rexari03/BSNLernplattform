import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  GitBranch,
  Info,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { RichText } from '../components/RichText';
import { FlowCanvas } from './FlowCanvas';
import { TONE_TOKENS, resolveFlowElements } from './layout';
import { getDiagramSpec } from './specs';
import {
  HddGeometryView,
  MemoryStackView,
  PartitionBarView,
  RaidMatrixView,
  TimelineCompareView,
  type InspectorPayload,
} from './SpecializedDiagrams';
import type { DiagramSpec, FlowDiagramSpec } from './types';

export interface InteractiveDiagramProps {
  diagramId?: string;
  title?: string;
  ascii: string;
  caption?: string;
}

function getKindBadge(spec: DiagramSpec): string {
  switch (spec.kind) {
    case 'flow':
      return 'Interaktives Flussdiagramm';
    case 'memory-stack':
      return 'Interaktives Speicherlayout';
    case 'timeline':
      return 'Interaktiver Zeitverlauf';
    case 'partition-bar':
      return 'Interaktive Speicherbelegung';
    case 'hdd-geometry':
      return 'Interaktive Festplattengeometrie';
    case 'raid-matrix':
      return 'Interaktive RAID-Matrix';
  }
}

function getInitialSpecializedPayload(spec: DiagramSpec): InspectorPayload | null {
  switch (spec.kind) {
    case 'memory-stack': {
      const first = spec.regions[0];
      return first
        ? {
            id: first.id,
            badge: first.badge ?? first.permissions,
            title: first.label,
            detail: first.detail,
            examTip: first.examTip,
            tone: first.tone,
          }
        : null;
    }
    case 'timeline': {
      const row = spec.rows[spec.rows.length - 1] ?? spec.rows[0];
      const blk = row?.blocks[0];
      return blk
        ? {
            id: blk.id,
            badge: `${row.label} · ${row.efficiencyText}`,
            title: blk.label,
            detail: blk.detail,
            tone: blk.tone,
          }
        : null;
    }
    case 'partition-bar': {
      const seg = spec.staticSegments[1] ?? spec.staticSegments[0];
      return seg
        ? {
            id: seg.id,
            badge: `Statische Partition · ${seg.sizeMb} MB`,
            title: seg.label,
            detail: seg.detail,
            examTip: seg.examTip,
            tone: seg.tone,
          }
        : null;
    }
    case 'hdd-geometry': {
      const part = spec.parts[1] ?? spec.parts[0];
      return part
        ? {
            id: part.id,
            badge: part.badge,
            title: part.label,
            detail: part.detail,
            examTip: part.examTip,
            tone: part.tone,
          }
        : null;
    }
    case 'raid-matrix': {
      const m = spec.modes[0];
      return m
        ? {
            id: m.id,
            badge: m.badge,
            title: m.label,
            detail: m.summary,
            examTip: m.examTip,
            tone: 'amber',
          }
        : null;
    }
    default:
      return null;
  }
}

const FlowDiagramBody: React.FC<{
  spec: FlowDiagramSpec;
  isFullscreen: boolean;
}> = ({ spec, isFullscreen }) => {
  const scenarios = spec.scenarios ?? [];
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const activeScenario = scenarios[scenarioIdx] ?? null;
  const steps = activeScenario?.steps ?? spec.steps ?? [];

  const [stepIdx, setStepIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Reset step/selection when scenario changes
  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setStepIdx(null);
    setIsPlaying(false);
    setSelectedId(null);
  };

  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev === null) return 0;
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  const activeStep = stepIdx !== null ? steps[stepIdx] ?? null : null;

  const { nodes, edges, effectiveNodes, effectiveEdges } = useMemo(
    () => resolveFlowElements(spec, activeScenario, activeStep, selectedId),
    [spec, activeScenario, activeStep, selectedId]
  );

  // Determine inspector payload: explicit selection > active step focus > scenario description > first node
  const inspectorPayload: InspectorPayload | null = useMemo(() => {
    if (selectedId) {
      const n = effectiveNodes.find((x) => x.id === selectedId);
      if (n) {
        return {
          id: n.id,
          badge: n.badge ?? 'Komponente',
          title: n.label,
          detail: n.detail,
          examTip: n.examTip,
          tone: n.tone,
        };
      }
      const e = effectiveEdges.find((x) => x.id === selectedId);
      if (e) {
        return {
          id: e.id,
          badge: e.stepBadge ? `Schritt ${e.stepBadge}` : 'Verbindung / Datenfluss',
          title: e.label ? `${e.source} → ${e.target}: ${e.label}` : `${e.source} → ${e.target}`,
          detail:
            e.detail ??
            `Übertragung bzw. Übergang von „${e.source}“ nach „${e.target}“. Klicke weitere Knoten oder Pfeile für Details an.`,
          tone: e.tone,
        };
      }
    }

    if (activeStep) {
      return {
        id: activeStep.id,
        badge: activeStep.statusBadge ?? `Schritt ${(stepIdx ?? 0) + 1} / ${steps.length}`,
        title: activeStep.label,
        detail: activeStep.explanation,
        tone: activeStep.tone ?? 'teal',
      };
    }

    if (activeScenario) {
      return {
        id: activeScenario.id,
        badge: `Szenario: ${activeScenario.label}`,
        title: activeScenario.label,
        detail: activeScenario.description,
        tone: activeScenario.tone ?? 'teal',
      };
    }

    const first = effectiveNodes[0];
    return first
      ? {
          id: first.id,
          badge: first.badge ?? 'Komponente',
          title: first.label,
          detail: first.detail,
          examTip: first.examTip,
          tone: first.tone,
        }
      : null;
  }, [selectedId, effectiveNodes, effectiveEdges, activeStep, stepIdx, steps.length, activeScenario]);

  const canvasHeight = activeScenario?.canvasHeight ?? spec.canvasHeight ?? 350;
  const fitTriggerKey = `${spec.id}|${scenarioIdx}|${isFullscreen ? 'fs' : 'inline'}`;

  const handlePrevStep = () => {
    setIsPlaying(false);
    setSelectedId(null);
    setStepIdx((prev) => {
      if (prev === null) return 0;
      return Math.max(0, prev - 1);
    });
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setSelectedId(null);
    setStepIdx((prev) => {
      if (prev === null) return 0;
      return Math.min(steps.length - 1, prev + 1);
    });
  };

  const handleTogglePlay = () => {
    setSelectedId(null);
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (stepIdx === null || stepIdx >= steps.length - 1) {
      setStepIdx(0);
    }
    setIsPlaying(true);
  };

  const handleResetStep = () => {
    setIsPlaying(false);
    setStepIdx(null);
    setSelectedId(null);
  };

  return (
    <>
      {(scenarios.length > 0 || steps.length > 0) && (
        <div className="bsn-diag-controls">
          {scenarios.length > 0 && (
            <div className="bsn-diag-scenarios" role="tablist" aria-label="Szenarien">
              {scenarios.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={scenarioIdx === idx}
                  className={`bsn-diag-pill${scenarioIdx === idx ? ' is-active' : ''}`}
                  onClick={() => handleSelectScenario(idx)}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          )}

          {steps.length > 0 && (
            <div className="bsn-diag-stepper">
              <button
                type="button"
                className="bsn-diag-step-btn"
                onClick={handlePrevStep}
                disabled={stepIdx === 0}
                aria-label="Vorheriger Schritt"
              >
                <ChevronLeft size={14} />
                <span>Zurück</span>
              </button>
              <button
                type="button"
                className={`bsn-diag-step-btn is-primary${isPlaying ? ' is-playing' : ''}`}
                onClick={handleTogglePlay}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                <span>
                  {isPlaying
                    ? 'Pause'
                    : stepIdx === null
                      ? `Ablauf starten (${steps.length} Schritte)`
                      : 'Abspielen'}
                </span>
              </button>
              <button
                type="button"
                className="bsn-diag-step-btn"
                onClick={handleNextStep}
                disabled={stepIdx !== null && stepIdx >= steps.length - 1}
                aria-label="Nächster Schritt"
              >
                <span>Weiter</span>
                <ChevronRight size={14} />
              </button>
              {stepIdx !== null && (
                <>
                  <span className="bsn-diag-step-counter">
                    Schritt {stepIdx + 1} / {steps.length}
                  </span>
                  <button
                    type="button"
                    className="bsn-diag-step-btn"
                    onClick={handleResetStep}
                    title="Alle Schritte zurücksetzen"
                    aria-label="Zurücksetzen"
                  >
                    <RotateCcw size={13} />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <FlowCanvas
        nodes={nodes}
        edges={edges}
        canvasHeight={canvasHeight}
        isFullscreen={isFullscreen}
        fitTriggerKey={fitTriggerKey}
        onSelectElement={(id) => setSelectedId(id)}
      />

      {inspectorPayload && (
        <DiagramInspector payload={inspectorPayload} hint="Klicke auf beliebige Knoten oder Pfeile für Details." />
      )}
    </>
  );
};

const DiagramInspector: React.FC<{
  payload: InspectorPayload;
  hint?: string;
}> = ({ payload, hint }) => {
  const tokens = TONE_TOKENS[payload.tone ?? 'teal'];
  return (
    <div
      className="bsn-diag-inspector"
      style={{
        ['--insp-tone' as string]: tokens.color,
        ['--insp-soft' as string]: tokens.soft,
        ['--insp-border' as string]: tokens.border,
      }}
    >
      <div className="bsn-diag-inspector-head">
        <div className="bsn-diag-inspector-title-row">
          <Info size={15} className="bsn-diag-inspector-icon" />
          {payload.badge && <span className="bsn-diag-chip is-tone">{payload.badge}</span>}
          <strong className="bsn-diag-inspector-title">{payload.title}</strong>
        </div>
        {hint && <span className="bsn-diag-inspector-hint">{hint}</span>}
      </div>
      <p className="bsn-diag-inspector-detail">{payload.detail}</p>
      {payload.examTip && (
        <div className="bsn-diag-exam-tip">
          <Sparkles size={13} />
          <span>
            <strong>Klausurtipp:</strong> {payload.examTip}
          </span>
        </div>
      )}
    </div>
  );
};

export const InteractiveDiagram: React.FC<InteractiveDiagramProps> = ({
  diagramId,
  title,
  ascii,
  caption,
}) => {
  const spec = useMemo(() => (diagramId ? getDiagramSpec(diagramId) : undefined), [diagramId]);

  const [showAscii, setShowAscii] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [specPayload, setSpecPayload] = useState<InspectorPayload | null>(() =>
    spec ? getInitialSpecializedPayload(spec) : null
  );

  useEffect(() => {
    setSpecPayload(spec ? getInitialSpecializedPayload(spec) : null);
    setShowAscii(false);
  }, [spec]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  if (!spec) {
    return (
      <div className="diagram-card">
        {title && <div className="diagram-header">{title}</div>}
        <pre className="diagram-pre">{ascii}</pre>
        {caption && (
          <div className="code-caption">
            <RichText text={caption} />
          </div>
        )}
      </div>
    );
  }

  const displayTitle = spec.title || title;

  const renderCardContent = (fullscreenMode: boolean) => (
    <div
      className={`interactive-diagram${fullscreenMode ? ' is-fullscreen' : ''}`}
      data-diagram-id={spec.id}
      data-diagram-kind={spec.kind}
    >
      <div className="bsn-diag-header">
        <div className="bsn-diag-header-left">
          <span className="bsn-diag-kind-badge">
            <GitBranch size={13} />
            <span>{getKindBadge(spec)}</span>
          </span>
          <div className="bsn-diag-title">{displayTitle}</div>
          {spec.subtitle && <div className="bsn-diag-subtitle">{spec.subtitle}</div>}
        </div>
        <div className="bsn-diag-actions">
          <button
            type="button"
            className={`bsn-diag-action-btn${showAscii ? ' is-active' : ''}`}
            onClick={() => setShowAscii((v) => !v)}
            title="Klassische Text-/ASCII-Ansicht ein- oder ausblenden"
            aria-pressed={showAscii}
          >
            <Code2 size={14} />
            <span>ASCII</span>
          </button>
          <button
            type="button"
            className="bsn-diag-action-btn"
            onClick={() => setIsFullscreen((v) => !v)}
            title={fullscreenMode ? 'Vollbild schließen (Esc)' : 'Diagramm vergrößern'}
            aria-label={fullscreenMode ? 'Vollbild schließen' : 'Vollbild öffnen'}
          >
            {fullscreenMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{fullscreenMode ? 'Schließen' : 'Vollbild'}</span>
          </button>
        </div>
      </div>

      {showAscii ? (
        <div className="bsn-diag-ascii-wrap">
          <pre className="diagram-pre">{ascii}</pre>
        </div>
      ) : spec.kind === 'flow' ? (
        <FlowDiagramBody spec={spec} isFullscreen={fullscreenMode} />
      ) : (
        <>
          {spec.kind === 'memory-stack' && (
            <MemoryStackView
              spec={spec}
              selectedId={specPayload?.id ?? null}
              onSelect={setSpecPayload}
            />
          )}
          {spec.kind === 'timeline' && (
            <TimelineCompareView
              spec={spec}
              selectedId={specPayload?.id ?? null}
              onSelect={setSpecPayload}
            />
          )}
          {spec.kind === 'partition-bar' && (
            <PartitionBarView
              spec={spec}
              selectedId={specPayload?.id ?? null}
              onSelect={setSpecPayload}
            />
          )}
          {spec.kind === 'hdd-geometry' && (
            <HddGeometryView
              spec={spec}
              selectedId={specPayload?.id ?? null}
              onSelect={setSpecPayload}
            />
          )}
          {spec.kind === 'raid-matrix' && (
            <RaidMatrixView
              spec={spec}
              selectedId={specPayload?.id ?? null}
              onSelect={setSpecPayload}
            />
          )}
          {specPayload && (
            <DiagramInspector
              payload={specPayload}
              hint="Klicke auf Elemente im Diagramm für Details."
            />
          )}
        </>
      )}

      {caption && (
        <div className="bsn-diag-caption">
          <RichText text={caption} />
        </div>
      )}
    </div>
  );

  return (
    <>
      {renderCardContent(false)}
      {isFullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="bsn-diag-modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsFullscreen(false);
            }}
            role="dialog"
            aria-modal="true"
            aria-label={displayTitle || 'Interaktives Diagramm'}
          >
            <div className="bsn-diag-modal-shell">{renderCardContent(true)}</div>
          </div>,
          document.body
        )}
    </>
  );
};
