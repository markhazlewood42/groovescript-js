// packages/core/src/model.ts
export type Duration = 'w' | 'h' | 'q' | '8' | '16' | '32' | '64';
export type Accidental = 'bb' | 'b' | 'n' | '#' | '##' | null;

export interface Pitch {
  step: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  octave: number;

  accidental?: Accidental;
}

export interface Notehead {
  pitch: Pitch;
  duration: Duration;
  dots?: number;
}

export interface Note {
  id: string;
  isRest: boolean;
  duration: Duration; // main duration (from heads[0] typically)
  startBeat: number; // fractional beat position within measure (0..beats)

  heads?: Notehead[]; // A chord might have multiple note heads
  stemDir?: 'up' | 'down';
}

export interface TimeSignature {
  beats: number;
  beatUnit: 1 | 2 | 4 | 8 | 16;
}

export interface Measure {
  id: string;
  time: TimeSignature;
  notes: Note[];
}

export interface Staff {
  id: string;
  clef: 'treble' | 'bass' | 'alto';
  measures: Measure[];
}

export interface Score {
  staves: Staff[];
}

export function durationToBeats(duration: Duration): number {
  switch (duration) {
    case 'w':
      return 4;
    case 'h':
      return 2;
    case 'q':
      return 1;
    case '8':
      return 0.5;
    case '16':
      return 0.25;
    case '32':
      return 0.125;
    case '64':
      return 0.0625;
  }
}

// Whole notes, half notes, and quarter notes are not connected
// by beams
export function isBeameable(duration: Duration): boolean {
  return duration === '8' || duration === '16' || duration === '32' || duration === '64';
}
