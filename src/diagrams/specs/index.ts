import type { DiagramSpec } from '../types';
import { CH1_DIAGRAM_SPECS } from './ch1Specs';
import { CH2_DIAGRAM_SPECS } from './ch2Specs';
import { CH3_DIAGRAM_SPECS } from './ch3Specs';
import { CH4_DIAGRAM_SPECS } from './ch4Specs';
import { CH5_DIAGRAM_SPECS } from './ch5Specs';

export const ALL_DIAGRAM_SPECS: DiagramSpec[] = [
  ...CH1_DIAGRAM_SPECS,
  ...CH2_DIAGRAM_SPECS,
  ...CH3_DIAGRAM_SPECS,
  ...CH4_DIAGRAM_SPECS,
  ...CH5_DIAGRAM_SPECS,
];

const DIAGRAM_BY_ID = new Map<string, DiagramSpec>(
  ALL_DIAGRAM_SPECS.map((spec) => [spec.id, spec])
);

export function getDiagramSpec(id?: string): DiagramSpec | undefined {
  if (!id) return undefined;
  return DIAGRAM_BY_ID.get(id);
}
