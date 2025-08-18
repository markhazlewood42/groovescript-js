import {
  durationToBeats,
  Score,
  xForBeat,
  stemDirection,
  yForPitch,
  stemEnd,
  computeBeamGroups,
  StaffParams,
  BeamGroup,
} from '@groovescript/core';
import { Pos2D } from '@groovescript/core';
import { drawSvgEllipse, drawSvgLine } from './utils/svgDrawing';

export class SvgRenderer {
  private svg: SVGSVGElement;
  private root: SVGGElement;
  constructor(opts: { mount: HTMLElement; width: number; height: number; scale: number }) {
    const svgNamespace = 'http://www.w3.org/2000/svg';
    this.svg = document.createElementNS(svgNamespace, 'svg');
    this.svg.setAttribute('width', String(opts.width));
    this.svg.setAttribute('height', String(opts.height));
    this.svg.setAttribute('viewBox', `0 0 ${opts.width} ${opts.height}`);
    this.root = document.createElementNS(svgNamespace, 'g');
    this.root.setAttribute('transform', `scale(${opts.scale})`);
    this.svg.appendChild(this.root);

    opts.mount.appendChild(this.svg);
  }

  private eventHandlers: Record<string, Function[]> = {};

  render(score: Score) {
    let scorePos: Pos2D = { x: 0, y: 100 };

    // Render each staff in the score
    for (const staff of score.staves) {
      // Render each measure in the staff
      for (const measure of staff.measures) {
        this.drawMeasureLines(scorePos, StaffParams.lineGap, StaffParams.measureWidth).map(
          (measureLine) => {
            this.root.appendChild(measureLine);
          }
        );

        this.drawBeatLines(
          scorePos,
          measure.time.beats * measure.time.beatUnit,
          StaffParams.measureWidth
        ).map((measureLine) => {
          this.root.appendChild(measureLine);
        });

        for (const note of measure.notes) {
          // TODO: support notes with multiple heads. For now, assume 1

          if (note.heads && note.heads.length > 0) {
            console.log(`This note has ${note.heads.length} heads...`);
            for (let headIdx = 0; headIdx < note.heads.length; headIdx++) {
              const noteHead = note.heads[headIdx];

              noteHead.position = {
                x: xForBeat(
                  note.startBeat,
                  StaffParams.measurePaddingLeft,
                  (StaffParams.measureWidth -
                    (StaffParams.measurePaddingLeft + StaffParams.measurePaddingRight)) /
                    measure.time.beats
                ),
                y: yForPitch(staff.clef, noteHead.pitch, scorePos.y),
              };

              // Draw note head
              const noteEllipse = this.drawNoteHead(noteHead.position, note.id);
              this.root.appendChild(noteEllipse);

              // Draw the stem if not a rest
              if (!note.isRest) {
                const staffHeight = (StaffParams.lines - 1) * StaffParams.lineGap;
                const staffMiddleY = scorePos.y + staffHeight / 2;
                const stemDir = stemDirection(noteHead.position.y, staffMiddleY);
                const dx =
                  (stemDir === 'up' ? StaffParams.notehead.rx : -StaffParams.notehead.rx) * 0.9;

                const stemStartPos = {
                  x: noteHead.position.x + dx,
                  y: noteHead.position.y,
                };

                const stemEndPos = stemEnd(noteHead.position, stemDir);
                this.root.appendChild(this.drawStem(stemStartPos, stemEndPos));
              }
            }
          }
        }
        // Draw beams
        const beamGroups = computeBeamGroups(measure);
        for (const beamGroup of beamGroups) {
          if (this.isValidBeamGroup(beamGroup)) {
            console.log('Drawing a beam group. Levels: ' + JSON.stringify(beamGroup.level));

            // For the purposes of drawing beams, we only need the stem end position
            // of one note head in the note. We can just grab the first one.
            const startNoteHead = beamGroup.notes![0].heads![0];
            const endNoteHead = beamGroup.notes![beamGroup.notes.length - 1].heads![0];

            if (startNoteHead.position && endNoteHead.position) {
              const staffHeight = (StaffParams.lines - 1) * StaffParams.lineGap;
              const staffMiddleY = scorePos.y + staffHeight / 2;
              const stemDir = stemDirection(startNoteHead.position.y, staffMiddleY);

              // Draw multiple beams for different flag levels
              for (let beamLevel = 0; beamLevel < beamGroup.level; beamLevel++) {
                let dy = StaffParams.beamWidth / 2 + beamLevel * StaffParams.distBetweenBeams;
                if (stemDir === 'down') {
                  dy = -dy;
                }
                let beamStartPos = stemEnd(startNoteHead.position, stemDir);
                beamStartPos.y += dy;

                let beamEndPos = stemEnd(endNoteHead.position, stemDir);
                beamEndPos.y += dy;

                const beamLine = this.drawBeam(beamStartPos, beamEndPos);
                if (beamLine) {
                  this.root.appendChild(beamLine);
                }
              }
            }
          }
        }
      }
    }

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

  drawMeasureLines(startPos: Pos2D, spacing: number, width: number): SVGLineElement[] {
    const xEnd = startPos.x + width;
    const lines = [];

    // Start of measure - single bar line
    lines.push(
      drawSvgLine(
        this.svg.namespaceURI,
        startPos,
        { x: startPos.x, y: startPos.y + 4 * spacing },
        '#000000',
        2
      )
    );

    // End of measure - double bar line
    lines.push(
      drawSvgLine(
        this.svg.namespaceURI,
        { x: xEnd - 6, y: startPos.y },
        { x: xEnd - 6, y: startPos.y + 4 * spacing },
        '#000000',
        1.5
      )
    );
    lines.push(
      drawSvgLine(
        this.svg.namespaceURI,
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
        drawSvgLine(
          this.svg.namespaceURI,
          { x: startPos.x, y: yStart },
          { x: xEnd, y: yStart },
          '#000000',
          1
        )
      );
    }

    return lines;
  }

  drawBeatLines(measureStart: Pos2D, numBeatLines: number, measureWidth: number): SVGLineElement[] {
    const lines = [];
    const spacing =
      (measureWidth - (StaffParams.measurePaddingLeft + StaffParams.measurePaddingRight)) /
      numBeatLines;

    for (let i = 1; i <= numBeatLines; i++) {
      const xPos = StaffParams.measurePaddingLeft + i * spacing;
      lines.push(
        drawSvgLine(
          this.svg.namespaceURI,
          { x: xPos, y: measureStart.y - 15 },
          { x: xPos, y: measureStart.y + 4 * spacing + 15 },
          '#cccccc',
          1
        )
      );
    }

    return lines;
  }

  drawNoteHead(centerPos: Pos2D, noteId: string): SVGEllipseElement {
    const ellipse = drawSvgEllipse(this.svg.namespaceURI, centerPos, {
      x: StaffParams.notehead.rx,
      y: StaffParams.notehead.ry,
    });
    ellipse.setAttribute('transform', `rotate(-20 ${centerPos.x} ${centerPos.y})`);
    ellipse.setAttribute('data-type', 'note');
    ellipse.setAttribute('data-id', noteId);

    return ellipse;
  }

  drawStem(startPos: Pos2D, endPos: Pos2D): SVGLineElement {
    return drawSvgLine(this.svg.namespaceURI, startPos, endPos, '#000000', 2);
  }

  drawBeam(startPos: Pos2D, endPos: Pos2D): SVGLineElement | null {
    return drawSvgLine(this.svg.namespaceURI, startPos, endPos, '#000000', StaffParams.beamWidth);
  }

  // Make sure the beam group has valid note heads for drawing beams
  isValidBeamGroup(beamGroup: BeamGroup): boolean {
    if (
      beamGroup.notes &&
      beamGroup.notes.length > 1 &&
      beamGroup.notes[0].heads &&
      beamGroup.notes[0].heads.length > 0
    ) {
      return true;
    }
    return false;
  }
}
