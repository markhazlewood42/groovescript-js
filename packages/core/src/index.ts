import {
  Duration,
  durationToBeats,
  Measure,
  Pitch,
  Score,
  Staff,
  TimeSignature,
} from './types/scoreModel';

export * from './types/scoreModel';
export * from './types/drawingModel';
export * from './layout';
export * from './beamUtils';

export function createScore() {
  let score: Score = { staves: [] };
  let currentStaff: Staff | null = null;
  let currentMeasure: Measure | null = null;

  const api = {
    addStaff(clef: Staff['clef']) {
      currentStaff = { id: `staff-${score.staves.length}`, clef, measures: [] };
      score.staves.push(currentStaff);
      currentMeasure = null;
      return api;
    },
    addMeasure(opts: { time: TimeSignature }) {
      if (!currentStaff) throw new Error('No staff added');
      currentMeasure = {
        id: `measure-${currentStaff.measures.length}`,
        time: opts.time,
        notes: [],
      };
      currentStaff.measures.push(currentMeasure);
      return api;
    },
    addNote(opts: { step: Pitch['step']; octave: number; beat: number; duration: Duration }) {
      if (!currentMeasure) throw new Error('No measure added');

      // Check if there's a note already on the target beat
      let note = currentMeasure.notes.find((n) => n.startBeat === opts.beat && !n.isRest);

      if (note) {
        // Add a new NoteHead to the chord
        console.log(`Adding head to existing note`);
        note.heads!.push({
          pitch: { step: opts.step, octave: opts.octave },
          duration: opts.duration,
        });
      } else {
        // Create a new note at this beat
        const id = `note-${currentMeasure.notes.length}`;
        currentMeasure.notes.push({
          id,
          isRest: false,
          duration: opts.duration,
          startBeat: opts.beat,
          heads: [
            {
              pitch: { step: opts.step, octave: opts.octave },
              duration: opts.duration,
            },
          ],
        });
      }
      return api;
    },
    addRest(opts: { duration: Duration }) {
      if (!currentMeasure) throw new Error('No measure added');
      const id = `note-${currentMeasure.notes.length}`;
      currentMeasure.notes.push({
        id,
        isRest: true,
        duration: opts.duration,
        startBeat: currentMeasure.notes.reduce(
          (sum, n) => sum + durationToBeats(n.duration, currentMeasure!.time),
          0
        ),
      });
      return api;
    },
    build() {
      return score;
    },
    // For convenience, allow implicit conversion
    valueOf() {
      return score;
    },
    toJSON() {
      return score;
    },
  };
  return api;
}
