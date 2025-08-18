// packages/core/src/layout.ts
import { Pos2D } from './types/drawingModel';
import { Pitch, Staff } from './types/scoreModel';

export const StaffParams = {
  lineGap: 30, // px between staff lines
  lines: 5,
  stemConfig: {
    fixedTop: true, // Should stems have a fixed end height?
    topY: 10, // If fixed, use this value for stem end Y position
    length: 90, // If not fixed, this is the length
  },
  beamWidth: 10,
  distBetweenBeams: 20,
  notehead: { rx: 18, ry: 12 }, // ellipse radii for placeholder head
  measureWidth: 1200,
  measureHeight: 200,
  measurePaddingLeft: 40,
  measurePaddingRight: 60,
};

// Map note names to their position in octave 4 (middle staff)
function pitchToStaffLocation(clef: Staff['clef'], pitch: Pitch): number {
  let location = 0;

  switch (clef) {
    case 'treble':
      // F4 = 0 (top line), E4 = 1, D4 = 2, ..., G3 = 7, F3 = 8, etc.
      // Each step down is +1, each step up is -1
      const noteOrder = ['F', 'E', 'D', 'C', 'B', 'A', 'G'];
      // F4 is location 0
      const baseOctave = 4;
      const baseNote = 'F';
      const baseLocation = 0;

      // Calculate semitone distance from base note (F4)
      const noteIndex = noteOrder.indexOf(pitch.step);
      if (noteIndex === -1) throw new Error('Invalid note name');

      // Each octave is 7 staff locations
      const octaveOffset = (baseOctave - pitch.octave) * 7;
      // Staff location relative to F in the same octave
      const noteOffset = noteIndex - noteOrder.indexOf(baseNote);

      // Accidental does not affect staff location
      // (it only affects pitch, not position on staff)

      // Final staff location
      location = baseLocation + noteOffset + octaveOffset;
      break;

    default:
      break;
  }
  return location;
}

export function drawStaffLines(painter: any, x0: number, x1: number, topY: number) {
  for (let i = 0; i < StaffParams.lines; i++) {
    const y = topY + i * StaffParams.lineGap;
    const path = painter.createPath().moveTo(x0, y).lineTo(x1, y);
    painter.stroke(path, { width: 1, lineCap: 'square' });
  }
}

export function stemDirection(noteY: number, middleLineY: number): 'up' | 'down' {
  if (StaffParams.stemConfig.fixedTop) {
    return 'up';
  }
  // Middle line is line #3 (0=top): y = topY + 2*gap
  return noteY >= middleLineY ? 'up' : 'down';
}

export function stemStart(xHead: number, yHead: number, dir: 'up' | 'down') {
  const dx = (dir === 'up' ? StaffParams.notehead.rx : -StaffParams.notehead.rx) * 0.9;
  const x = xHead + dx;
  const y = yHead;
  return { x, y };
}

export function stemEnd(headPos: Pos2D, dir: 'up' | 'down'): Pos2D {
  if (StaffParams.stemConfig.fixedTop) {
    const x = headPos.x + StaffParams.notehead.rx;
    const y = StaffParams.stemConfig.topY;
    return { x, y };
  } else {
    const dx = (dir === 'up' ? StaffParams.notehead.rx : -StaffParams.notehead.rx) * 0.9;
    const x = headPos.x + dx;
    const y =
      headPos.y + (dir === 'up' ? -StaffParams.stemConfig.length : StaffParams.stemConfig.length);
    return { x, y };
  }
}

// Dumb-but-useful spacing: beat → x, plus minimum gap for noteheads
export function xForBeat(beat: number, leftPad: number, beatWidth: number) {
  return leftPad + beat * beatWidth;
}

export function yForPitch(clef: Staff['clef'], pitch: Pitch, topY: number): number {
  const staffStep = pitchToStaffLocation(clef, pitch);
  return topY + staffStep * (StaffParams.lineGap / 2); // each staff location = half a line gap
}
