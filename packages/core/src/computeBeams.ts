// packages/core/src/engrave/computeBeams.ts
import { Duration, Measure, Note, TimeSignature, isBeameable } from './model';

export interface BeamGroup {
  id: string;
  noteIds: string[];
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

function beatWindow(time: TimeSignature, startBeat: number): number {
  // Integer beat index (0-based) the event starts in
  // e.g., 4/4 → beats are [0,1,2,3]
  return Math.floor(startBeat);
}

export function computeBeams(measure: Measure): BeamGroup[] {
  const groups: BeamGroup[] = [];
  const notes = measure.notes;
  let currentGroup: { noteIds: string[]; levels: number[]; startBeat: number } | null = null;
  const time = measure.time;

  function shouldBreakGroup(note: Note, prevNote: Note | null): boolean {
    if (!isBeameable(note.duration) || note.isRest) return true;
    if (!prevNote) return false;
    // Break at beat boundary
    const prevBeat = Math.floor(prevNote.startBeat);
    const thisBeat = Math.floor(note.startBeat);
    return thisBeat !== prevBeat;
  }

  let prevNote: Note | null = null;
  for (const note of notes) {
    if (!isBeameable(note.duration) || note.isRest) {
      // End any current group
      if (currentGroup && currentGroup.noteIds.length > 1) {
        const level = Math.min(...currentGroup.levels);
        groups.push({
          id: `${measure.id}-beam-${groups.length}`,
          noteIds: currentGroup.noteIds,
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
      if (currentGroup && currentGroup.noteIds.length > 1) {
        const level = Math.min(...currentGroup.levels);
        groups.push({
          id: `${measure.id}-beam-${groups.length}`,
          noteIds: currentGroup.noteIds,
          level,
          measureId: measure.id,
        });
      }
      // Start new group
      currentGroup = {
        noteIds: [note.id],
        levels: [flagLevel(note.duration)],
        startBeat: note.startBeat,
      };
    } else {
      // Continue group
      currentGroup.noteIds.push(note.id);
      currentGroup.levels.push(flagLevel(note.duration));
    }
    prevNote = note;
  }
  // Push last group if valid
  if (currentGroup && currentGroup.noteIds.length > 1) {
    const level = Math.min(...currentGroup.levels);
    groups.push({
      id: `${measure.id}-beam-${groups.length}`,
      noteIds: currentGroup.noteIds,
      level,
      measureId: measure.id,
    });
  }
  return groups;
}
