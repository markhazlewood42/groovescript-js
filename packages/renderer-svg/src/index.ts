import {
  durationToBeats,
  Score,
  xForBeat,
  stemDirection,
  yForPitch,
  stemEnd,
  computeBeams,
  StaffParams,
} from '@groovescript/core';
import { GroovePainter, Pos2D } from './model';
import { drawSvgEllipse, drawSvgLine } from './utils/drawing';

export class SvgRenderer {
  private svg: SVGSVGElement;
  private root: SVGGElement;
  constructor(opts: { mount: HTMLElement; width: number; height: number }) {
    const ns = 'http://www.w3.org/2000/svg';
    this.svg = document.createElementNS(ns, 'svg');
    this.svg.setAttribute('width', String(opts.width));
    this.svg.setAttribute('height', String(opts.height));
    this.svg.setAttribute('viewBox', `0 0 ${opts.width} ${opts.height}`);
    this.root = document.createElementNS(ns, 'g');
    this.svg.appendChild(this.root);
    opts.mount.appendChild(this.svg);
  }

  private eventHandlers: Record<string, Function[]> = {};

  begin(): GroovePainter {
    const ns = this.svg.namespaceURI;
    this.root.replaceChildren();

    const painter: GroovePainter = {
      stem(startPos: Pos2D, endPos: Pos2D) {
        return drawSvgLine(ns, startPos, endPos, '#000000', 2);
      },
      noteHead(centerPos: Pos2D, noteId: string) {
        const ellipse = drawSvgEllipse(ns, centerPos, {
          x: StaffParams.notehead.rx,
          y: StaffParams.notehead.ry,
        });
        ellipse.setAttribute('transform', `rotate(-20 ${centerPos.x} ${centerPos.y})`);
        ellipse.setAttribute('data-type', 'note');
        ellipse.setAttribute('data-id', noteId);

        return ellipse;
      },
      measure(startPos: Pos2D, spacing: number, width: number) {
        const xEnd = startPos.x + width;
        const lines = [];

        // Start of measure - single bar line
        lines.push(
          drawSvgLine(ns, startPos, { x: startPos.x, y: startPos.y + 4 * spacing }, '#000000', 2)
        );

        // End of measure - double bar line
        lines.push(
          drawSvgLine(
            ns,
            { x: xEnd - 6, y: startPos.y },
            { x: xEnd - 6, y: startPos.y + 4 * spacing },
            '#000000',
            1.5
          )
        );
        lines.push(
          drawSvgLine(
            ns,
            { x: xEnd, y: startPos.y },
            { x: xEnd, y: startPos.y + 4 * spacing },
            '#000000',
            5
          )
        );

        // Main staff lines
        for (let i = 0; i < StaffParams.lines; i++) {
          const yStart = startPos.y + i * spacing;

          lines.push(
            drawSvgLine(ns, { x: startPos.x, y: yStart }, { x: xEnd, y: yStart }, '#000000', 1)
          );
        }

        return lines;
      },
      beatLines(measureStart: Pos2D, numBeatLines: number, measureWidth: number) {
        const lines = [];
        const spacing =
          (measureWidth - (StaffParams.measurePaddingLeft + StaffParams.measurePaddingRight)) /
          numBeatLines;

        for (let i = 0; i < numBeatLines; i++) {
          const xPos = StaffParams.measurePaddingLeft + i * spacing;
          lines.push(
            drawSvgLine(
              ns,
              { x: xPos, y: measureStart.y - 15 },
              { x: xPos, y: measureStart.y + 4 * spacing + 15 },
              '#cccccc',
              1
            )
          );
        }

        return lines;
      },
    };

    return painter;
  }

  render(score: Score) {
    const painter = this.begin();

    let scorePos: Pos2D = { x: 0, y: 50 };

    // Render each staff in the score
    for (const staff of score.staves) {
      // Render each measure in the staff
      for (const measure of staff.measures) {
        painter.measure(scorePos, StaffParams.lineGap, 800).map((measureLine) => {
          this.root.appendChild(measureLine);
        });

        painter
          .beatLines(scorePos, measure.time.beats * measure.time.beatUnit, 800)
          .map((measureLine) => {
            this.root.appendChild(measureLine);
          });

        let beat = 0;
        for (const note of measure.notes) {
          const headPos: Pos2D = {
            x: xForBeat(
              beat,
              StaffParams.measurePaddingLeft,
              (800 - (StaffParams.measurePaddingLeft + StaffParams.measurePaddingRight)) / 4
            ),
            y: yForPitch(staff.clef, note.heads![0].pitch, scorePos.y),
          };

          // Draw note head
          const noteEllipse = painter.noteHead(headPos, note.id);
          this.root.appendChild(noteEllipse);

          // Draw the stem if not a rest
          if (!note.isRest) {
            const staffHeight = (StaffParams.lines - 1) * StaffParams.lineGap;
            const staffMiddleY = scorePos.y + staffHeight / 2;
            const stemDir = stemDirection(headPos.y, staffMiddleY);
            const dx =
              (stemDir === 'up' ? StaffParams.notehead.rx : -StaffParams.notehead.rx) * 0.9;

            const stemStartPos = {
              x: headPos.x + dx,
              y: headPos.y,
            };

            const stemEndPos = stemEnd(headPos.x, headPos.y, stemDir);
            this.root.appendChild(painter.stem(stemStartPos, stemEndPos));
          }
          beat += durationToBeats(note.duration);
        }
        // Draw beams
        const beams = computeBeams(measure);
        // TODO: import drawBeamsAsRects and use it here
        // drawBeamsAsRects(painter, beams, new Map(Object.entries(noteLayouts)));
      }
    }
    this.end();

    // Attach event listeners
    this.svg.onclick = (ev) => {
      const target = ev.target as SVGElement;
      const type = target.getAttribute('data-type');
      const id = target.getAttribute('data-id');
      if (type && id) {
        this.eventHandlers['click']?.forEach((fn) => fn({ target: { type, id }, event: ev }));
      }
    };
  }

  on(event: string, handler: Function) {
    if (!this.eventHandlers[event]) this.eventHandlers[event] = [];
    this.eventHandlers[event].push(handler);
  }

  end() {
    /* no-op for SVG */
  }
}
