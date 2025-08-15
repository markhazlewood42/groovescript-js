// packages/core/src/drawBeams.ts
import { BeamGroup } from '@groovescript/core/src/computeBeams';

export interface NoteLayout {
  id: string;
  xHead: number;
  yHead: number;
  stemDir: 'up' | 'down';
  xStem: number;
  yStem: number;
}

export function drawBeamsAsRects(
  painter: any,
  groups: BeamGroup[],
  noteIndex: Map<string, NoteLayout>,
  opts?: { thickness?: number }
) {
  const thickness = opts?.thickness ?? 6;

  for (const g of groups) {
    // Use first and last note stems to form a slanted parallelogram
    const first = noteIndex.get(g.noteIds[0]);
    const last = noteIndex.get(g.noteIds[g.noteIds.length - 1]);
    if (!first || !last) continue;

    const up = first.stemDir === 'up'; // assume uniform dir inside group
    const p1 = { x: first.xStem, y: first.yStem };
    const p2 = { x: last.xStem, y: last.yStem };

    // Beam normal offset (approx vertical for simplicity)
    const nx = 0;
    const ny = up ? -thickness : thickness;

    // Build a single quadrilateral for the **lowest** beam level
    const path = painter
      .createPath()
      .moveTo(p1.x, p1.y)
      .lineTo(p2.x, p2.y)
      .lineTo(p2.x + nx, p2.y + ny)
      .lineTo(p1.x + nx, p1.y + ny)
      .close();

    painter.fill(path, { 'data-type': 'beam', 'data-id': g.id });

    // Higher levels (16th, 32nd …): draw short partials from each stem (v0.2)
    // For v0.1 keep it simple—lowest common beam only.
  }
}
