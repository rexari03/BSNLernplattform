import dagre from '@dagrejs/dagre';
import { MarkerType, type Edge, type Node } from '@xyflow/react';
import type {
  BsnEdgeSpec,
  BsnFlowScenario,
  BsnFlowStep,
  BsnNodeSpec,
  DiagramIconKey,
  DiagramTone,
  FlowDiagramSpec,
  HandleSideId,
} from './types';

export type ToneTokenSet = {
  color: string;
  soft: string;
  border: string;
};

export const TONE_TOKENS: Record<DiagramTone, ToneTokenSet> = {
  teal: {
    color: 'var(--accent)',
    soft: 'var(--accent-soft)',
    border: 'var(--accent-border)',
  },
  coral: {
    color: 'var(--playful)',
    soft: 'var(--playful-soft)',
    border: 'var(--playful-border)',
  },
  amber: {
    color: 'var(--warning)',
    soft: 'var(--warning-soft)',
    border: 'var(--warning-border)',
  },
  sky: {
    color: 'var(--info)',
    soft: 'var(--info-soft)',
    border: 'var(--info-border)',
  },
  emerald: {
    color: 'var(--success)',
    soft: 'var(--success-soft)',
    border: 'var(--success-border)',
  },
  rose: {
    color: 'var(--danger)',
    soft: 'var(--danger-soft)',
    border: 'var(--danger-border)',
  },
  neutral: {
    color: 'var(--text-secondary)',
    soft: 'var(--bg-subtle)',
    border: 'var(--border-strong)',
  },
};

export type BsnFlowNodeData = {
  label: string;
  subtitle?: string;
  badge?: string;
  icon?: DiagramIconKey;
  tone: DiagramTone;
  fields?: string[];
  detail: string;
  examTip?: string;
  nodeWidth: number;
  selected: boolean;
  active: boolean;
  dimmed: boolean;
  blocked: boolean;
};

export type BsnFlowEdgeData = {
  label?: string;
  stepBadge?: string;
  tone: DiagramTone;
  dashed: boolean;
  active: boolean;
  dimmed: boolean;
  blocked: boolean;
  selected: boolean;
  pathType: 'smoothstep' | 'bezier' | 'straight';
  labelOffsetX: number;
  labelOffsetY: number;
  detail?: string;
};

export type BsnFlowNode = Node<BsnFlowNodeData, 'bsnEntity'>;
export type BsnFlowEdge = Edge<BsnFlowEdgeData, 'bsnEdge'>;

export function estimateNodeSize(node: BsnNodeSpec): { width: number; height: number } {
  const width = node.width ?? 216;
  if (node.height) {
    return { width, height: node.height };
  }
  let height = 56;
  if (node.badge) height += 20;
  if (node.subtitle) height += 20;
  if (node.fields && node.fields.length > 0) {
    height += 14 + node.fields.length * 21;
  }
  return { width, height: Math.max(height, 68) };
}

function inferHandlePair(
  edge: BsnEdgeSpec,
  layout: 'manual' | 'dagre-lr' | 'dagre-tb',
  sourceNode: BsnNodeSpec | undefined,
  targetNode: BsnNodeSpec | undefined,
  isReverseInPair: boolean
): { sourceHandle: HandleSideId; targetHandle: HandleSideId } {
  if (edge.sourceHandle && edge.targetHandle) {
    return { sourceHandle: edge.sourceHandle, targetHandle: edge.targetHandle };
  }

  if (layout === 'manual' && sourceNode?.position && targetNode?.position) {
    const dx = targetNode.position.x - sourceNode.position.x;
    const dy = targetNode.position.y - sourceNode.position.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx >= 0) {
        return {
          sourceHandle: edge.sourceHandle ?? (isReverseInPair ? 'right-alt' : 'right'),
          targetHandle: edge.targetHandle ?? (isReverseInPair ? 'left-alt' : 'left'),
        };
      }
      return {
        sourceHandle: edge.sourceHandle ?? (isReverseInPair ? 'left-alt' : 'left'),
        targetHandle: edge.targetHandle ?? (isReverseInPair ? 'right-alt' : 'right'),
      };
    }
    if (dy >= 0) {
      return {
        sourceHandle: edge.sourceHandle ?? (isReverseInPair ? 'bottom-alt' : 'bottom'),
        targetHandle: edge.targetHandle ?? (isReverseInPair ? 'top-alt' : 'top'),
      };
    }
    return {
      sourceHandle: edge.sourceHandle ?? (isReverseInPair ? 'top-alt' : 'top'),
      targetHandle: edge.targetHandle ?? (isReverseInPair ? 'bottom-alt' : 'bottom'),
    };
  }

  if (layout === 'dagre-tb') {
    return {
      sourceHandle: edge.sourceHandle ?? (isReverseInPair ? 'bottom-alt' : 'bottom'),
      targetHandle: edge.targetHandle ?? (isReverseInPair ? 'top-alt' : 'top'),
    };
  }

  return {
    sourceHandle: edge.sourceHandle ?? (isReverseInPair ? 'right-alt' : 'right'),
    targetHandle: edge.targetHandle ?? (isReverseInPair ? 'left-alt' : 'left'),
  };
}

export function resolveFlowElements(
  spec: FlowDiagramSpec,
  scenario: BsnFlowScenario | null,
  step: BsnFlowStep | null,
  selectedId: string | null
): {
  nodes: BsnFlowNode[];
  edges: BsnFlowEdge[];
  effectiveNodes: BsnNodeSpec[];
  effectiveEdges: BsnEdgeSpec[];
} {
  const layout = scenario?.layout ?? spec.layout ?? 'dagre-lr';
  const baseNodes = scenario?.nodes ?? spec.nodes;
  const rawEdges = scenario?.edges ?? spec.edges;

  const effectiveNodes: BsnNodeSpec[] = baseNodes.map((n) => {
    const override = scenario?.nodeOverrides?.[n.id];
    return override ? { ...n, ...override } : n;
  });

  // Compute positions via dagre when not using purely manual positions
  const positionMap = new Map<string, { x: number; y: number }>();
  const sizeMap = new Map<string, { width: number; height: number }>();

  for (const node of effectiveNodes) {
    sizeMap.set(node.id, estimateNodeSize(node));
  }

  const allHaveManualPos = effectiveNodes.every((n) => Boolean(n.position));
  if (layout === 'manual' && allHaveManualPos) {
    for (const node of effectiveNodes) {
      positionMap.set(node.id, node.position!);
    }
  } else {
    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    const isTb = layout === 'dagre-tb';
    g.setGraph({
      rankdir: isTb ? 'TB' : 'LR',
      nodesep: scenario?.nodesep ?? spec.nodesep ?? 52,
      ranksep: scenario?.ranksep ?? spec.ranksep ?? (isTb ? 92 : 130),
      marginx: 28,
      marginy: 28,
    });

    for (const node of effectiveNodes) {
      const sz = sizeMap.get(node.id)!;
      g.setNode(node.id, { width: sz.width, height: sz.height });
    }
    for (const edge of rawEdges) {
      g.setEdge(edge.source, edge.target, {
        width: edge.label ? Math.min(220, edge.label.length * 7 + 44) : 20,
        height: edge.label ? 32 : 10,
        labelpos: 'c',
      });
    }

    dagre.layout(g);

    for (const node of effectiveNodes) {
      if (node.position && layout === 'manual') {
        positionMap.set(node.id, node.position);
      } else {
        const placed = g.node(node.id);
        const sz = sizeMap.get(node.id)!;
        positionMap.set(node.id, {
          x: Math.round(placed.x - sz.width / 2),
          y: Math.round(placed.y - sz.height / 2),
        });
      }
    }
  }

  // Detect active / highlighted / blocked sets
  const activeNodeList = step?.activeNodeIds ?? scenario?.activeNodeIds ?? null;
  const activeEdgeList = step?.activeEdgeIds ?? scenario?.activeEdgeIds ?? null;
  const blockedEdgeList = step?.blockedEdgeIds ?? scenario?.blockedEdgeIds ?? [];
  const blockedNodeList = scenario?.blockedNodeIds ?? [];

  const activeNodesSet = activeNodeList ? new Set(activeNodeList) : null;
  const activeEdgesSet = activeEdgeList ? new Set(activeEdgeList) : null;
  const blockedEdgesSet = new Set(blockedEdgeList);
  const blockedNodesSet = new Set(blockedNodeList);

  const nodeSpecMap = new Map(effectiveNodes.map((n) => [n.id, n]));

  // Track antiparallel pairs so A->B and B->A don't overlap on the same handle
  const seenDirections = new Set<string>();
  const resolvedEdges: BsnFlowEdge[] = rawEdges.map((edge) => {
    const reverseKey = `${edge.target}-->${edge.source}`;
    const isReverseInPair = seenDirections.has(reverseKey);
    seenDirections.add(`${edge.source}-->${edge.target}`);

    const handles = inferHandlePair(
      edge,
      layout,
      nodeSpecMap.get(edge.source),
      nodeSpecMap.get(edge.target),
      isReverseInPair
    );

    const isBlocked = blockedEdgesSet.has(edge.id);
    const isActive = Boolean(activeEdgesSet?.has(edge.id) || edge.animated);
    const isDimmed = Boolean(activeEdgesSet && !activeEdgesSet.has(edge.id) && !isBlocked);
    const tone: DiagramTone = isBlocked
      ? 'rose'
      : isActive && step?.tone
        ? step.tone
        : edge.tone ?? 'teal';
    const strokeColor = isDimmed ? 'var(--border-strong)' : TONE_TOKENS[tone].color;

    return {
      id: edge.id,
      type: 'bsnEdge',
      source: edge.source,
      target: edge.target,
      sourceHandle: handles.sourceHandle,
      targetHandle: handles.targetHandle,
      animated: isActive && !isBlocked,
      selected: selectedId === edge.id,
      markerEnd: edge.noArrowEnd
        ? undefined
        : {
            type: MarkerType.ArrowClosed,
            width: 17,
            height: 17,
            color: strokeColor,
          },
      markerStart: edge.markerStart
        ? {
            type: MarkerType.ArrowClosed,
            width: 17,
            height: 17,
            color: strokeColor,
          }
        : undefined,
      data: {
        label: edge.label,
        stepBadge: edge.stepBadge,
        tone,
        dashed: Boolean(edge.dashed || isBlocked),
        active: isActive,
        dimmed: isDimmed,
        blocked: isBlocked,
        selected: selectedId === edge.id,
        pathType: edge.pathType ?? 'smoothstep',
        labelOffsetX: edge.labelOffsetX ?? 0,
        labelOffsetY: edge.labelOffsetY ?? (isReverseInPair ? 18 : 0),
        detail: edge.detail,
      },
    };
  });

  const resolvedNodes: BsnFlowNode[] = effectiveNodes.map((node) => {
    const pos = positionMap.get(node.id) ?? { x: 0, y: 0 };
    const sz = sizeMap.get(node.id)!;
    const isBlocked = blockedNodesSet.has(node.id);
    const isActive = Boolean(activeNodesSet?.has(node.id));
    const isDimmed = Boolean(activeNodesSet && !activeNodesSet.has(node.id) && !isBlocked);

    return {
      id: node.id,
      type: 'bsnEntity',
      position: pos,
      width: sz.width,
      draggable: false,
      selectable: true,
      data: {
        label: node.label,
        subtitle: node.subtitle,
        badge: node.badge,
        icon: node.icon,
        tone: isBlocked ? 'rose' : node.tone ?? 'teal',
        fields: node.fields,
        detail: node.detail,
        examTip: node.examTip,
        nodeWidth: sz.width,
        selected: selectedId === node.id,
        active: isActive,
        dimmed: isDimmed,
        blocked: isBlocked,
      },
    };
  });

  return {
    nodes: resolvedNodes,
    edges: resolvedEdges,
    effectiveNodes,
    effectiveEdges: rawEdges,
  };
}
