import type {
  ArrowHeadType,
  DerEdge,
  DerNode,
  FontFamilyOption,
  PortSide,
} from '../types/der.ts';

export interface Point {
  x: number;
  y: number;
}

export function getFontFamilyCss(family: FontFamilyOption): string {
  switch (family) {
    case 'serif':
      return 'Georgia, "Times New Roman", Times, serif';
    case 'mono':
      return '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    case 'sans':
    default:
      return 'Inter, system-ui, -apple-system, sans-serif';
  }
}

export function getPortPosition(node: DerNode, port: Exclude<PortSide, 'auto'>): Point {
  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;

  if (node.type === 'isa') {
    // Triangle vertices: top (cx, y), bottom-left (x, y+h), bottom-right (x+w, y+h)
    switch (port) {
      case 'top':
        return { x: cx, y: node.y };
      case 'bottom':
        return { x: cx, y: node.y + node.height };
      case 'left':
        return { x: node.x + node.width * 0.25, y: node.y + node.height * 0.5 };
      case 'right':
        return { x: node.x + node.width * 0.75, y: node.y + node.height * 0.5 };
    }
  }

  switch (port) {
    case 'top':
      return { x: cx, y: node.y };
    case 'right':
      return { x: node.x + node.width, y: cy };
    case 'bottom':
      return { x: cx, y: node.y + node.height };
    case 'left':
      return { x: node.x, y: cy };
  }
}

export function resolveAutoPorts(
  source: DerNode,
  target: DerNode,
  sourcePort: PortSide,
  targetPort: PortSide
): { sPort: Exclude<PortSide, 'auto'>; tPort: Exclude<PortSide, 'auto'> } {
  const scx = source.x + source.width / 2;
  const scy = source.y + source.height / 2;
  const tcx = target.x + target.width / 2;
  const tcy = target.y + target.height / 2;
  const dx = tcx - scx;
  const dy = tcy - scy;

  let sPort: Exclude<PortSide, 'auto'>;
  if (sourcePort !== 'auto') {
    sPort = sourcePort;
  } else if (Math.abs(dx) >= Math.abs(dy)) {
    sPort = dx >= 0 ? 'right' : 'left';
  } else {
    sPort = dy >= 0 ? 'bottom' : 'top';
  }

  let tPort: Exclude<PortSide, 'auto'>;
  if (targetPort !== 'auto') {
    tPort = targetPort;
  } else if (Math.abs(dx) >= Math.abs(dy)) {
    tPort = dx >= 0 ? 'left' : 'right';
  } else {
    tPort = dy >= 0 ? 'top' : 'bottom';
  }

  return { sPort, tPort };
}

export interface ComputedEdgeGeometry {
  d: string;
  doubleD1?: string;
  doubleD2?: string;
  start: Point;
  end: Point;
  startAngle: number; // angle in degrees pointing OUTWARD from line toward start anchor
  endAngle: number;   // angle in degrees pointing ALONG line toward end anchor
  labelPos: Point;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

function portNormal(port: Exclude<PortSide, 'auto'>): Point {
  switch (port) {
    case 'top':
      return { x: 0, y: -1 };
    case 'right':
      return { x: 1, y: 0 };
    case 'bottom':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
  }
}

function offsetPolyline(pts: Point[], offset: number): string {
  if (pts.length < 2) return '';
  const shifted: Point[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    shifted.push({ x: pts[i].x + nx * offset, y: pts[i].y + ny * offset });
  }
  return shifted.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

export function computeEdgeGeometry(
  edge: DerEdge,
  source: DerNode,
  target: DerNode,
  siblingIndex = 0,
  siblingCount = 1
): ComputedEdgeGeometry {
  const { sPort, tPort } = resolveAutoPorts(source, target, edge.sourcePort, edge.targetPort);
  const start = getPortPosition(source, sPort);
  const end = getPortPosition(target, tPort);

  const isSamePairOverlap = siblingCount > 1 && edge.lineType === 'straight';
  const effectiveLineType = isSamePairOverlap ? 'curved' : edge.lineType;

  let d = '';
  let doubleD1: string | undefined;
  let doubleD2: string | undefined;
  let labelPos: Point = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  let startAngle = (Math.atan2(start.y - end.y, start.x - end.x) * 180) / Math.PI;
  let endAngle = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
  let allPts: Point[] = [start, end];

  if (effectiveLineType === 'straight') {
    d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    if (edge.strokeStyle === 'double') {
      doubleD1 = offsetPolyline([start, end], 2.2);
      doubleD2 = offsetPolyline([start, end], -2.2);
    }
  } else if (effectiveLineType === 'orthogonal') {
    const pad = 28 + siblingIndex * 18;
    const pts: Point[] = [start];

    if (sPort === 'top' && tPort === 'top') {
      const topY = Math.min(start.y, end.y) - pad;
      pts.push({ x: start.x, y: topY }, { x: end.x, y: topY });
      labelPos = { x: (start.x + end.x) / 2, y: topY - 8 };
    } else if (sPort === 'bottom' && tPort === 'bottom') {
      const botY = Math.max(start.y, end.y) + pad;
      pts.push({ x: start.x, y: botY }, { x: end.x, y: botY });
      labelPos = { x: (start.x + end.x) / 2, y: botY - 8 };
    } else if (sPort === 'left' && tPort === 'left') {
      const leftX = Math.min(start.x, end.x) - pad;
      pts.push({ x: leftX, y: start.y }, { x: leftX, y: end.y });
      labelPos = { x: leftX - 10, y: (start.y + end.y) / 2 };
    } else if (sPort === 'right' && tPort === 'right') {
      const rightX = Math.max(start.x, end.x) + pad;
      pts.push({ x: rightX, y: start.y }, { x: rightX, y: end.y });
      labelPos = { x: rightX + 10, y: (start.y + end.y) / 2 };
    } else if ((sPort === 'left' || sPort === 'right') && (tPort === 'left' || tPort === 'right')) {
      const midX = (start.x + end.x) / 2;
      pts.push({ x: midX, y: start.y }, { x: midX, y: end.y });
      labelPos = { x: midX, y: (start.y + end.y) / 2 - 8 };
    } else if ((sPort === 'top' || sPort === 'bottom') && (tPort === 'top' || tPort === 'bottom')) {
      const midY = (start.y + end.y) / 2;
      pts.push({ x: start.x, y: midY }, { x: end.x, y: midY });
      labelPos = { x: (start.x + end.x) / 2, y: midY - 8 };
    } else if (sPort === 'left' || sPort === 'right') {
      pts.push({ x: end.x, y: start.y });
      labelPos = { x: (start.x + end.x) / 2, y: start.y - 8 };
    } else {
      pts.push({ x: start.x, y: end.y });
      labelPos = { x: (start.x + end.x) / 2, y: end.y - 8 };
    }

    pts.push(end);
    allPts = pts;
    d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    const second = pts[1];
    const beforeLast = pts[pts.length - 2];
    startAngle = (Math.atan2(start.y - second.y, start.x - second.x) * 180) / Math.PI;
    endAngle = (Math.atan2(end.y - beforeLast.y, end.x - beforeLast.x) * 180) / Math.PI;

    if (edge.strokeStyle === 'double') {
      doubleD1 = offsetPolyline(pts, 2.2);
      doubleD2 = offsetPolyline(pts, -2.2);
    }
  } else {
    // Curved cubic Bezier
    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    const curveStrength = Math.max(45, Math.min(140, dist * 0.4));
    const sn = portNormal(sPort);
    const tn = portNormal(tPort);
    const spread = (siblingIndex - (siblingCount - 1) / 2) * 44;

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const len = Math.hypot(dx, dy) || 1;
    const perpX = (-dy / len) * spread;
    const perpY = (dx / len) * spread;

    const c1: Point = {
      x: start.x + sn.x * curveStrength + perpX,
      y: start.y + sn.y * curveStrength + perpY,
    };
    const c2: Point = {
      x: end.x + tn.x * curveStrength + perpX,
      y: end.y + tn.y * curveStrength + perpY,
    };

    d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    // Midpoint at t = 0.5 on cubic Bezier
    labelPos = {
      x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
      y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y - 6,
    };
    startAngle = (Math.atan2(start.y - c1.y, start.x - c1.x) * 180) / Math.PI;
    endAngle = (Math.atan2(end.y - c2.y, end.x - c2.x) * 180) / Math.PI;
    allPts = [start, c1, c2, end, labelPos];

    if (edge.strokeStyle === 'double') {
      const nx = -dy / len;
      const ny = dx / len;
      const off = 2.2;
      doubleD1 = `M ${(start.x + nx * off).toFixed(1)} ${(start.y + ny * off).toFixed(1)} C ${(c1.x + nx * off).toFixed(1)} ${(c1.y + ny * off).toFixed(1)}, ${(c2.x + nx * off).toFixed(1)} ${(c2.y + ny * off).toFixed(1)}, ${(end.x + nx * off).toFixed(1)} ${(end.y + ny * off).toFixed(1)}`;
      doubleD2 = `M ${(start.x - nx * off).toFixed(1)} ${(start.y - ny * off).toFixed(1)} C ${(c1.x - nx * off).toFixed(1)} ${(c1.y - ny * off).toFixed(1)}, ${(c2.x - nx * off).toFixed(1)} ${(c2.y - ny * off).toFixed(1)}, ${(end.x - nx * off).toFixed(1)} ${(end.y - ny * off).toFixed(1)}`;
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of allPts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  return {
    d,
    doubleD1,
    doubleD2,
    start,
    end,
    startAngle,
    endAngle,
    labelPos,
    bounds: { minX: minX - 24, minY: minY - 24, maxX: maxX + 24, maxY: maxY + 24 },
  };
}

/**
 * Renders SVG primitives for a given arrowhead at (x, y) rotated by angleDeg.
 * At angleDeg = 0, the tip is at (0, 0) pointing right (+X), extending back toward -X.
 */
export function getArrowMarkerSvgString(
  type: ArrowHeadType,
  x: number,
  y: number,
  angleDeg: number,
  color: string,
  strokeWidth: number
): string {
  if (type === 'none') return '';
  const sw = Math.max(1.5, strokeWidth);
  const tf = `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`;

  switch (type) {
    case 'arrow':
      return `<g transform="${tf}"><polygon points="0,0 -12,-5.5 -12,5.5" fill="${color}" /></g>`;
    case 'arrow-open':
      return `<g transform="${tf}"><polyline points="-12,-5.5 0,0 -12,5.5" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" /></g>`;
    case 'crow-many':
      return `<g transform="${tf}"><path d="M -13,0 L 0,-7 M -13,0 L 0,7 M -13,0 L 0,0" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" /></g>`;
    case 'bar-one':
      return `<g transform="${tf}"><line x1="-8" y1="-7" x2="-8" y2="7" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" /></g>`;
    case 'circle':
      return `<g transform="${tf}"><circle cx="-7" cy="0" r="5" fill="#ffffff" stroke="${color}" stroke-width="${sw}" /></g>`;
    case 'diamond':
      return `<g transform="${tf}"><polygon points="0,0 -7,-5 -14,0 -7,5" fill="#ffffff" stroke="${color}" stroke-width="${sw}" /></g>`;
    default:
      return '';
  }
}

export function computeDiagramBounds(
  nodes: DerNode[],
  edges: DerEdge[],
  padding = 48
): { minX: number; minY: number; width: number; height: number } {
  if (nodes.length === 0) {
    return { minX: 0, minY: 0, width: 800, height: 500 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const n of nodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + n.width > maxX) maxX = n.x + n.width;
    if (n.y + n.height > maxY) maxY = n.y + n.height;
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  for (const e of edges) {
    const s = nodeMap.get(e.sourceId);
    const t = nodeMap.get(e.targetId);
    if (!s || !t) continue;
    const geom = computeEdgeGeometry(e, s, t);
    if (geom.bounds.minX < minX) minX = geom.bounds.minX;
    if (geom.bounds.minY < minY) minY = geom.bounds.minY;
    if (geom.bounds.maxX > maxX) maxX = geom.bounds.maxX;
    if (geom.bounds.maxY > maxY) maxY = geom.bounds.maxY;
  }

  return {
    minX: Math.floor(minX - padding),
    minY: Math.floor(minY - padding),
    width: Math.max(200, Math.ceil(maxX - minX + padding * 2)),
    height: Math.max(150, Math.ceil(maxY - minY + padding * 2)),
  };
}

