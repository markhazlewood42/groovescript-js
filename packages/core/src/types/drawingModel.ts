import { BeamGroup } from '../beamUtils';
import { Score } from './scoreModel';

export type Pos2D = {
  x: number;
  y: number;
};

export interface GroovePainter {
  render(score: Score): void;
}
