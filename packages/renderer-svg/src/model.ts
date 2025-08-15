export type Pos2D = {
  x: number;
  y: number;
};

export interface GroovePainter {
  stem(startPos: Pos2D, endPos: Pos2D): SVGLineElement;
  noteHead(centerPos: Pos2D, noteId: string): SVGEllipseElement;
  measure(startPos: Pos2D, spacing: number, width: number): Array<SVGLineElement>;
  beatLines(measureStart: Pos2D, numBeatLines: number, measureWidth: number): Array<SVGLineElement>;
}
