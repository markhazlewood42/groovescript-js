import { Pos2D } from '@groovescript/core';

export function drawSvgEllipse(
  svgUri: string | null,
  centerPos: Pos2D,
  radii: Pos2D
): SVGEllipseElement {
  const ellipse = document.createElementNS(svgUri, 'ellipse') as SVGEllipseElement;
  ellipse.setAttribute('cx', String(centerPos.x));
  ellipse.setAttribute('cy', String(centerPos.y));
  ellipse.setAttribute('rx', String(radii.x));
  ellipse.setAttribute('ry', String(radii.y));
  ellipse.setAttribute('fill', '#000000');
  ellipse.setAttribute('fill-opacity', '1');

  return ellipse;
}

export function drawSvgLine(
  svgUri: string | null,
  startPos: Pos2D,
  endPos: Pos2D,
  color: string,
  strokeWidth: number
): SVGLineElement {
  const line = document.createElementNS(svgUri, 'line') as SVGLineElement;

  line.setAttribute('x1', String(startPos.x));
  line.setAttribute('y1', String(startPos.y));
  line.setAttribute('x2', String(endPos.x));
  line.setAttribute('y2', String(endPos.y));
  line.setAttribute('stroke', color);
  line.setAttribute('stroke-width', String(strokeWidth));

  return line;
}
