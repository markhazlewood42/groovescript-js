import { Pos2D } from './drawingModel';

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
  position?: Pos2D | null;
}

export interface Note {
  id: string;
  isRest: boolean;
  duration: Duration; // main duration (from heads[0] typically)
  startBeat: number; // fractional beat position within measure (0..beats)

  // A chord might have multiple note heads
  heads?: Notehead[];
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
  clef: 'treble' | 'bass' | 'percussion';
  measures: Measure[];
}

export interface Score {
  staves: Staff[];
}

export function durationToBeats(duration: Duration, timeSig: TimeSignature): number {
  // Map duration to its fraction of a whole note
  const durationFractions: Record<Duration, number> = {
    w: 1,
    h: 0.5,
    q: 0.25,
    '8': 0.125,
    '16': 0.0625,
    '32': 0.03125,
    '64': 0.015625,
  };

  // Calculate the value of one beat in terms of a whole note
  // For example, in 4/4, beatUnit=4, so one beat = 1/4 of a whole note
  const beatValue = 1 / timeSig.beatUnit;

  // Duration in terms of whole note
  const durationFraction = durationFractions[duration];

  // Number of beats this duration occupies in the given time signature
  return durationFraction / beatValue;
}
