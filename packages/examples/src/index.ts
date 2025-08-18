import { createScore, StaffParams } from '@groovescript/core';
import { SvgRenderer } from '@groovescript/renderer-svg';

const score = createScore()
  .addStaff('treble')
  .addMeasure({ time: { beats: 4, beatUnit: 4 } })
  .addNote({ step: 'F', octave: 4, beat: 0.25, duration: '16' })
  .addNote({ step: 'C', octave: 4, beat: 0.25, duration: '16' })
  .addNote({ step: 'F', octave: 4, beat: 0.5, duration: '16' })
  .addNote({ step: 'F', octave: 4, beat: 0.75, duration: '16' })
  .addNote({ step: 'F', octave: 4, beat: 1, duration: '16' })
  .addNote({ step: 'B', octave: 4, beat: 1.25, duration: '16' })
  .addNote({ step: 'B', octave: 4, beat: 1.5, duration: '16' })
  .addNote({ step: 'B', octave: 4, beat: 1.75, duration: '16' })
  .addNote({ step: 'B', octave: 4, beat: 2, duration: '16' })
  .addNote({ step: 'F', octave: 4, beat: 2.25, duration: 'q' })
  .addNote({ step: 'F', octave: 3, beat: 3.25, duration: '8' })
  .addNote({ step: 'F', octave: 3, beat: 3.75, duration: '8' })
  .addNote({ step: 'B', octave: 4, beat: 3.25, duration: '8' })
  .addNote({ step: 'B', octave: 4, beat: 3.75, duration: '8' })
  .build();

const mount = document.getElementById('app')!;
const renderer = new SvgRenderer({
  mount,
  width: StaffParams.measureWidth,
  height: StaffParams.measureHeight,
  scale: 0.75,
});
renderer.render(score);
