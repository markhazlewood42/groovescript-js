import { createScore } from '@groovescript/core';
import { SvgRenderer } from '@groovescript/renderer-svg';

const score = createScore()
  .addStaff('treble')
  .addMeasure({ time: { beats: 4, beatUnit: 4 } })
  .note({ step: 'F', octave: 4, duration: '16' })
  .note({ step: 'F', octave: 4, duration: '16' })
  .note({ step: 'F', octave: 4, duration: '16' })
  .note({ step: 'F', octave: 4, duration: '16' })
  .note({ step: 'E', octave: 4, duration: 'q' })
  .note({ step: 'F', octave: 4, duration: 'q' })
  .note({ step: 'F', octave: 3, duration: '8' })
  .note({ step: 'F', octave: 3, duration: '8' })
  .build();

const mount = document.getElementById('app')!;
const renderer = new SvgRenderer({ mount, width: 800, height: 200 });
renderer.render(score);
