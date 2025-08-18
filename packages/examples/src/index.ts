import { createScore, StaffParams } from '@groovescript/core';
import { SvgRenderer } from '@groovescript/renderer-svg';

const score = createScore()
  .addStaff('treble')
  .addMeasure({ time: { beats: 4, beatUnit: 4 } })
  .addNote({ step: 'F', octave: 4, duration: '16' })
  .addNote({ step: 'F', octave: 4, duration: '16' })
  .addNote({ step: 'F', octave: 4, duration: '16' })
  .addNote({ step: 'F', octave: 4, duration: '16' })
  .addNote({ step: 'B', octave: 4, duration: '16' })
  .addNote({ step: 'B', octave: 4, duration: '16' })
  .addNote({ step: 'B', octave: 4, duration: '16' })
  .addNote({ step: 'B', octave: 4, duration: '16' })
  .addNote({ step: 'F', octave: 4, duration: 'q' })
  .addNote({ step: 'F', octave: 3, duration: '8' })
  .addNote({ step: 'F', octave: 3, duration: '8' })
  .build();

const mount = document.getElementById('app')!;
const renderer = new SvgRenderer({
  mount,
  width: StaffParams.measureWidth,
  height: StaffParams.measureHeight,
  scale: 0.75,
});
renderer.render(score);
