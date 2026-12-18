import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  ConnectionMode,
  EdgeLabelRenderer,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  useReactFlow,
  type EdgeProps,
  type EdgeTypes,
  type NodeProps,
  type NodeTypes,
} from '@xyflow/react';
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  Box,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Folder,
  GitFork,
  Globe,
  HardDrive,
  Layers,
  Lock,
  Maximize2,
  Minus,
  Network,
  Plus,
  Server,
  Shield,
  Terminal,
} from 'lucide-react';
import {
  TONE_TOKENS,
  type BsnFlowEdge,
  type BsnFlowNode,
} from './layout';
import type { DiagramIconKey } from './types';

function renderNodeIcon(icon?: DiagramIconKey) {
  const props = { size: 15, strokeWidth: 2.1, 'aria-hidden': true as const };
  switch (icon) {
    case 'cpu':
      return <Cpu {...props} />;
    case 'hard-drive':
      return <HardDrive {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'server':
      return <Server {...props} />;
    case 'terminal':
      return <Terminal {...props} />;
    case 'git-fork':
      return <GitFork {...props} />;
    case 'database':
      return <Database {...props} />;
    case 'network':
      return <Network {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'arrow-right-left':
      return <ArrowRightLeft {...props} />;
    case 'file-text':
      return <FileText {...props} />;
    case 'folder':
      return <Folder {...props} />;
    case 'box':
      return <Box {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'alert-triangle':
      return <AlertTriangle {...props} />;
    case 'check-circle':
      return <CheckCircle2 {...props} />;
    default:
      return null;
  }
}

const BsnEntityNode: React.FC<NodeProps<BsnFlowNode>> = ({ data }) => {
  const tokens = TONE_TOKENS[data.tone];
  const cls = [
    'bsn-flow-node',
    `tone-${data.tone}`,
    data.selected ? 'is-selected' : '',
    data.active ? 'is-active' : '',
    data.dimmed ? 'is-dimmed' : '',
    data.blocked ? 'is-blocked' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cls}
      style={{
        width: data.nodeWidth,
        ['--node-tone' as string]: tokens.color,
        ['--node-soft' as string]: tokens.soft,
        ['--node-border' as string]: tokens.border,
      }}
    >
      {/* 8 loose-mode connection anchors aligned symmetrically (35% / 65%) so bidirectional edges run cleanly in parallel */}
      <Handle id="top" type="source" position={Position.Top} className="bsn-flow-handle" style={{ left: '35%' }} />
      <Handle id="top-alt" type="source" position={Position.Top} className="bsn-flow-handle" style={{ left: '65%' }} />
      <Handle id="bottom" type="source" position={Position.Bottom} className="bsn-flow-handle" style={{ left: '35%' }} />
      <Handle id="bottom-alt" type="source" position={Position.Bottom} className="bsn-flow-handle" style={{ left: '65%' }} />
      <Handle id="left" type="source" position={Position.Left} className="bsn-flow-handle" style={{ top: '35%' }} />
      <Handle id="left-alt" type="source" position={Position.Left} className="bsn-flow-handle" style={{ top: '65%' }} />
      <Handle id="right" type="source" position={Position.Right} className="bsn-flow-handle" style={{ top: '35%' }} />
      <Handle id="right-alt" type="source" position={Position.Right} className="bsn-flow-handle" style={{ top: '65%' }} />

      {data.badge && (
        <div className="bsn-flow-node-badge">
          {data.blocked ? '⚠ ' : ''}
          {data.badge}
        </div>
      )}

      <div className="bsn-flow-node-head">
        {data.icon && <span className="bsn-flow-node-icon">{renderNodeIcon(data.icon)}</span>}
        <span className="bsn-flow-node-title">{data.label}</span>
      </div>

      {data.subtitle && <div className="bsn-flow-node-sub">{data.subtitle}</div>}

      {data.fields && data.fields.length > 0 && (
        <ul className="bsn-flow-node-fields">
          {data.fields.map((f, idx) => (
            <li key={idx}>{f}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

const EdgeSelectContext = React.createContext<(id: string) => void>(() => {});

const BsnSmartEdge: React.FC<EdgeProps<BsnFlowEdge>> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  markerStart,
  data,
}) => {
  const onSelectEdge = React.useContext(EdgeSelectContext);
  const pathType = data?.pathType ?? 'smoothstep';

  const [edgePath, labelX, labelY] = useMemo(() => {
    if (pathType === 'bezier') {
      return getBezierPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
      });
    }
    if (pathType === 'straight') {
      return getStraightPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
      });
    }
    return getSmoothStepPath({
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourcePosition,
      targetPosition,
      borderRadius: 10,
      offset: 22,
    });
  }, [pathType, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition]);

  const tone = data?.tone ?? 'teal';
  const tokens = TONE_TOKENS[tone];
  const isBlocked = Boolean(data?.blocked);
  const isActive = Boolean(data?.active);
  const isDimmed = Boolean(data?.dimmed);
  const isSelected = Boolean(data?.selected);

  const strokeColor = isDimmed ? 'var(--border-strong)' : tokens.color;
  const strokeWidth = isSelected ? 3 : isActive || isBlocked ? 2.6 : 1.9;
  const strokeDasharray = isBlocked ? '6 4' : data?.dashed ? '6 4' : isActive ? '8 5' : undefined;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        markerStart={markerStart}
        className={[
          'bsn-flow-edge-path',
          isActive && !isBlocked ? 'is-animated' : '',
          isBlocked ? 'is-blocked' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray,
          opacity: isDimmed ? 0.42 : 1,
        }}
      />
      {(data?.label || data?.stepBadge || isBlocked) && (
        <EdgeLabelRenderer>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectEdge(id);
            }}
            className={[
              'bsn-flow-edge-label nodrag nopan',
              `tone-${tone}`,
              isActive ? 'is-active' : '',
              isBlocked ? 'is-blocked' : '',
              isDimmed ? 'is-dimmed' : '',
              isSelected ? 'is-selected' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX + (data?.labelOffsetX ?? 0)}px, ${labelY + (data?.labelOffsetY ?? 0)}px)`,
              ['--edge-tone' as string]: tokens.color,
              ['--edge-soft' as string]: tokens.soft,
            }}
          >
            {isBlocked && <span className="bsn-edge-step-chip is-blocked">✕</span>}
            {data?.stepBadge && !isBlocked && (
              <span className="bsn-edge-step-chip">{data.stepBadge}</span>
            )}
            {data?.label && <span>{data.label}</span>}
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

// Module-level registries so React Flow never remounts custom components on re-render
const NODE_TYPES: NodeTypes = {
  bsnEntity: BsnEntityNode,
};

const EDGE_TYPES: EdgeTypes = {
  bsnEdge: BsnSmartEdge,
};

interface FlowViewportControlsProps {
  fitTriggerKey: string;
}

const FlowViewportControls: React.FC<FlowViewportControlsProps> = ({ fitTriggerKey }) => {
  const { fitView, zoomIn, zoomOut } = useReactFlow();

  const doFit = useCallback(() => {
    fitView({ padding: 0.16, maxZoom: 1.12, duration: 180 });
  }, [fitView]);

  useEffect(() => {
    const id = window.setTimeout(doFit, 35);
    return () => window.clearTimeout(id);
  }, [fitTriggerKey, doFit]);

  return (
    <div className="bsn-flow-controls" aria-label="Diagramm-Steuerung">
      <button
        type="button"
        className="bsn-flow-ctrl-btn"
        onClick={() => zoomIn({ duration: 150 })}
        title="Hineinzoomen"
        aria-label="Hineinzoomen"
      >
        <Plus size={14} />
      </button>
      <button
        type="button"
        className="bsn-flow-ctrl-btn"
        onClick={() => zoomOut({ duration: 150 })}
        title="Herauszoomen"
        aria-label="Herauszoomen"
      >
        <Minus size={14} />
      </button>
      <button
        type="button"
        className="bsn-flow-ctrl-btn"
        onClick={doFit}
        title="Ansicht zentrieren"
        aria-label="Ansicht zentrieren"
      >
        <Maximize2 size={13} />
      </button>
    </div>
  );
};

interface FlowCanvasInnerProps {
  nodes: BsnFlowNode[];
  edges: BsnFlowEdge[];
  canvasHeight: number;
  isFullscreen: boolean;
  fitTriggerKey: string;
  onSelectElement: (id: string) => void;
}

const FlowCanvasInner: React.FC<FlowCanvasInnerProps> = ({
  nodes,
  edges,
  canvasHeight,
  isFullscreen,
  fitTriggerKey,
  onSelectElement,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { fitView } = useReactFlow();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let timer: number | undefined;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        fitView({ padding: 0.16, maxZoom: 1.12, duration: 140 });
      }, 80);
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [fitView]);

  const wrapperStyle: React.CSSProperties = isFullscreen
    ? { width: '100%', height: 'clamp(420px, 60vh, 720px)' }
    : { width: '100%', height: `${canvasHeight}px` };

  return (
    <div ref={containerRef} className="bsn-flow-viewport" style={wrapperStyle}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{ padding: 0.16, maxZoom: 1.12 }}
        minZoom={0.35}
        maxZoom={1.75}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        zoomOnScroll={isFullscreen}
        zoomOnDoubleClick={false}
        preventScrolling={isFullscreen}
        panOnDrag
        onNodeClick={(_evt, node) => onSelectElement(node.id)}
        onEdgeClick={(_evt, edge) => onSelectElement(edge.id)}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1.2}
          color="var(--dot-color)"
        />
        <FlowViewportControls fitTriggerKey={fitTriggerKey} />
      </ReactFlow>
    </div>
  );
};

export interface FlowCanvasProps {
  nodes: BsnFlowNode[];
  edges: BsnFlowEdge[];
  canvasHeight?: number;
  isFullscreen?: boolean;
  fitTriggerKey: string;
  onSelectElement: (id: string) => void;
}

export const FlowCanvas: React.FC<FlowCanvasProps> = ({
  nodes,
  edges,
  canvasHeight = 360,
  isFullscreen = false,
  fitTriggerKey,
  onSelectElement,
}) => {
  return (
    <EdgeSelectContext.Provider value={onSelectElement}>
      <ReactFlowProvider>
        <FlowCanvasInner
          nodes={nodes}
          edges={edges}
          canvasHeight={canvasHeight}
          isFullscreen={isFullscreen}
          fitTriggerKey={fitTriggerKey}
          onSelectElement={onSelectElement}
        />
      </ReactFlowProvider>
    </EdgeSelectContext.Provider>
  );
};
