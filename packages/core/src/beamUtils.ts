import { Duration, Measure, Note, TimeSignature } from './types/scoreModel';

export interface BeamGroup {
  id: string;
  notes: Note[];
  level: number; // 1 for eighth, 2 for sixteenth, etc.
  measureId: string;
}

function flagLevel(duration: Duration): number {
  // eighth=1, sixteenth=2, ...
  switch (duration) {
    case '8':
      return 1;
    case '16':
      return 2;
    case '32':
      return 3;
    case '64':
      return 4;
    default:
      return 0;
  }
}

// Whole notes, half notes, and quarter notes are not connected by beams
function isBeameable(duration: Duration): boolean {
  return duration === '8' || duration === '16' || duration === '32' || duration === '64';
}

function shouldBreakGroup(note: Note, prevNote: Note | null): boolean {
  if (!isBeameable(note.duration) || note.isRest) return true;
  if (!prevNote) return false;

  // Break at beat boundary
  const prevBeat = Math.floor(prevNote.startBeat);
  const thisBeat = Math.floor(note.startBeat);
  return thisBeat !== prevBeat;
}

// Determines the notes in a measure that should be
// beamed together, and creates "beam groups" from those notes.
// These groups can then be passed to a renderer for drawing.
export function computeBeamGroups(measure: Measure): BeamGroup[] {
  const groups: BeamGroup[] = [];
  const notes = measure.notes;
  let currentGroup: { notes: Note[]; levels: number[]; startBeat: number } | null = null;
  const time = measure.time;

  let prevNote: Note | null = null;
  for (const note of notes) {
    if (!isBeameable(note.duration) || note.isRest) {
      // End any current group
      if (currentGroup && currentGroup.notes.length > 1) {
        const level = Math.min(...currentGroup.levels);
        groups.push({
          id: `${measure.id}-beam-${groups.length}`,
          notes: currentGroup.notes,
          level,
          measureId: measure.id,
        });
      }
      currentGroup = null;
      prevNote = note;
      continue;
    }

    if (!currentGroup || shouldBreakGroup(note, prevNote)) {
      // End previous group if valid
      if (currentGroup && currentGroup.notes.length > 1) {
        const level = Math.min(...currentGroup.levels);
        groups.push({
          id: `${measure.id}-beam-${groups.length}`,
          notes: currentGroup.notes,
          level,
          measureId: measure.id,
        });
      }
      // Start new group
      currentGroup = {
        notes: [note],
        levels: [flagLevel(note.duration)],
        startBeat: note.startBeat,
      };
    } else {
      // Continue group
      currentGroup.notes.push(note);
      currentGroup.levels.push(flagLevel(note.duration));
    }
    prevNote = note;
  }
  // Push last group if valid
  if (currentGroup && currentGroup.notes.length > 1) {
    const level = Math.min(...currentGroup.levels);
    groups.push({
      id: `${measure.id}-beam-${groups.length}`,
      notes: currentGroup.notes,
      level,
      measureId: measure.id,
    });
  }
  return groups;
}
