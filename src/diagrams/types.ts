export type DiagramTone =
  | 'teal'
  | 'coral'
  | 'amber'
  | 'sky'
  | 'emerald'
  | 'rose'
  | 'neutral';

export type DiagramIconKey =
  | 'cpu'
  | 'hard-drive'
  | 'layers'
  | 'shield'
  | 'globe'
  | 'server'
  | 'terminal'
  | 'git-fork'
  | 'database'
  | 'network'
  | 'lock'
  | 'arrow-right-left'
  | 'file-text'
  | 'folder'
  | 'box'
  | 'activity'
  | 'alert-triangle'
  | 'check-circle';

export type HandleSideId =
  | 'top'
  | 'top-alt'
  | 'bottom'
  | 'bottom-alt'
  | 'left'
  | 'left-alt'
  | 'right'
  | 'right-alt';

export interface BsnNodeSpec {
  id: string;
  label: string;
  subtitle?: string;
  badge?: string;
  icon?: DiagramIconKey;
  tone?: DiagramTone;
  fields?: string[];
  position?: { x: number; y: number };
  width?: number;
  height?: number;
  detail: string;
  examTip?: string;
}

export interface BsnEdgeSpec {
  id: string;
  source: string;
  target: string;
  sourceHandle?: HandleSideId;
  targetHandle?: HandleSideId;
  label?: string;
  stepBadge?: string;
  tone?: DiagramTone;
  dashed?: boolean;
  animated?: boolean;
  markerStart?: boolean;
  noArrowEnd?: boolean;
  pathType?: 'smoothstep' | 'bezier' | 'straight';
  labelOffsetX?: number;
  labelOffsetY?: number;
  detail?: string;
}

export interface BsnNodeOverride {
  label?: string;
  subtitle?: string;
  badge?: string;
  tone?: DiagramTone;
  fields?: string[];
  detail?: string;
  examTip?: string;
}

export interface BsnFlowScenario {
  id: string;
  label: string;
  description: string;
  tone?: DiagramTone;
  activeNodeIds?: string[];
  activeEdgeIds?: string[];
  blockedEdgeIds?: string[];
  blockedNodeIds?: string[];
  nodeOverrides?: Record<string, BsnNodeOverride>;
  /** Full topology override when comparing alternative architectures (e.g. DMZ 2-PF vs 3-IF). */
  nodes?: BsnNodeSpec[];
  edges?: BsnEdgeSpec[];
  layout?: 'manual' | 'dagre-lr' | 'dagre-tb';
  nodesep?: number;
  ranksep?: number;
  canvasHeight?: number;
  steps?: BsnFlowStep[];
}

export interface BsnFlowStep {
  id: string;
  label: string;
  explanation: string;
  statusBadge?: string;
  tone?: DiagramTone;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  blockedEdgeIds?: string[];
  focusId?: string;
}

export interface FlowDiagramSpec {
  kind: 'flow';
  id: string;
  title: string;
  subtitle?: string;
  canvasHeight?: number;
  layout?: 'manual' | 'dagre-lr' | 'dagre-tb';
  nodesep?: number;
  ranksep?: number;
  nodes: BsnNodeSpec[];
  edges: BsnEdgeSpec[];
  scenarios?: BsnFlowScenario[];
  steps?: BsnFlowStep[];
}

export interface MemoryRegionSpec {
  id: string;
  label: string;
  sublabel?: string;
  addressTop?: string;
  addressBottom?: string;
  badge?: string;
  permissions?: string;
  growth?: 'down' | 'up' | 'none';
  category: 'kernel' | 'dynamic' | 'static' | 'gap';
  tone: DiagramTone;
  heightPx?: number;
  detail: string;
  examTip?: string;
}

export interface MemoryStackDiagramSpec {
  kind: 'memory-stack';
  id: string;
  title: string;
  subtitle?: string;
  regions: MemoryRegionSpec[];
}

export interface TimelineBlockSpec {
  id: string;
  label: string;
  kind: 'cpu' | 'wait' | 'idle';
  spanCols: number;
  tone: DiagramTone;
  detail: string;
}

export interface TimelineRowSpec {
  id: string;
  label: string;
  badge: string;
  efficiencyText: string;
  summary: string;
  blocks: TimelineBlockSpec[];
}

export interface TimelineDiagramSpec {
  kind: 'timeline';
  id: string;
  title: string;
  subtitle?: string;
  totalCols: number;
  rows: TimelineRowSpec[];
}

export interface PartitionSegmentSpec {
  id: string;
  label: string;
  sizeMb: number;
  status: 'used' | 'waste' | 'free';
  tone: DiagramTone;
  detail: string;
  examTip?: string;
}

export interface PartitionDiagramSpec {
  kind: 'partition-bar';
  id: string;
  title: string;
  subtitle?: string;
  staticTotalMb: number;
  staticSegments: PartitionSegmentSpec[];
  dynamicBeforeSegments: PartitionSegmentSpec[];
  dynamicAfterCompactSegments: PartitionSegmentSpec[];
  dynamicIncomingProcessMb: number;
}

export interface HddPartSpec {
  id: 'cylinder' | 'track' | 'sector' | 'block' | 'head';
  label: string;
  badge: string;
  tone: DiagramTone;
  detail: string;
  examTip?: string;
}

export interface HddGeometryDiagramSpec {
  kind: 'hdd-geometry';
  id: string;
  title: string;
  subtitle?: string;
  parts: HddPartSpec[];
}

export interface RaidBlockSpec {
  id: string;
  label: string;
  role: 'data' | 'mirror' | 'parity';
  tone: DiagramTone;
  detail: string;
}

export interface RaidModeSpec {
  id: 'raid0' | 'raid1' | 'raid5';
  label: string;
  badge: string;
  minDisks: number;
  efficiency: string;
  faultTolerance: string;
  summary: string;
  examTip: string;
  survivesSingleDiskFailure: boolean;
  failureExplanation: string;
  disks: {
    id: string;
    label: string;
    blocks: RaidBlockSpec[];
  }[];
}

export interface RaidMatrixDiagramSpec {
  kind: 'raid-matrix';
  id: string;
  title: string;
  subtitle?: string;
  modes: RaidModeSpec[];
}

export type DiagramSpec =
  | FlowDiagramSpec
  | MemoryStackDiagramSpec
  | TimelineDiagramSpec
  | PartitionDiagramSpec
  | HddGeometryDiagramSpec
  | RaidMatrixDiagramSpec;
