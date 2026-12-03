import type { DerEdge, DerNode } from '../types/der.ts';
import {
  computeDiagramBounds,
  computeEdgeGeometry,
  getArrowMarkerSvgString,
  getFontFamilyCss,
} from './derGeometry.ts';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderNodeToSvg(node: DerNode): string {
  const { x, y, width: w, height: h, fillColor, strokeColor, strokeWidth } = node;
  const cx = x + w / 2;
  const cy = y + h / 2;
  let shapeSvg = '';

  switch (node.type) {
    case 'entity':
      shapeSvg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    case 'weak-entity': {
      const inset = 6;
      shapeSvg =
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />` +
        `<rect x="${x + inset}" y="${y + inset}" width="${Math.max(4, w - inset * 2)}" height="${Math.max(4, h - inset * 2)}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    }
    case 'aggregation':
      shapeSvg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    case 'relationship': {
      const pts = `${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}`;
      shapeSvg = `<polygon points="${pts}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    }
    case 'weak-relationship': {
      const pts = `${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}`;
      const inX = 9;
      const inY = 6;
      const innerPts = `${cx},${y + inY} ${x + w - inX},${cy} ${cx},${y + h - inY} ${x + inX},${cy}`;
      shapeSvg =
        `<polygon points="${pts}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />` +
        `<polygon points="${innerPts}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    }
    case 'attribute':
    case 'key-attribute':
    case 'partial-key':
    case 'composite-attr':
      shapeSvg = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    case 'multivalued-attr': {
      const inset = 5;
      shapeSvg =
        `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(2, w / 2 - inset)}" ry="${Math.max(2, h / 2 - inset)}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    }
    case 'derived-attr':
      shapeSvg = `<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-dasharray="6 4" />`;
      break;
    case 'isa': {
      const pts = `${cx},${y} ${x + w},${y + h} ${x},${y + h}`;
      shapeSvg = `<polygon points="${pts}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`;
      break;
    }
    case 'text':
      shapeSvg =
        fillColor !== 'transparent'
          ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`
          : '';
      break;
  }

  let labelSvg = '';
  const trimmed = node.label.trim();
  if (trimmed) {
    const textY = node.type === 'isa' ? y + h * 0.72 : node.type === 'aggregation' ? y + 18 : cy;
    const fontFamily = getFontFamilyCss(node.fontFamily);
    const lines = node.label.split('\n');
    const lineHeight = node.fontSize * 1.2;
    const startY = textY - ((lines.length - 1) * lineHeight) / 2;

    const tspans = lines
      .map((line, idx) => {
        const ly = startY + idx * lineHeight;
        return `<tspan x="${cx}" y="${ly.toFixed(1)}">${escapeXml(line)}</tspan>`;
      })
      .join('');

    labelSvg = `<text x="${cx}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${node.textColor}" font-size="${node.fontSize}" font-family='${fontFamily}' font-weight="${node.fontWeight}" font-style="${node.fontStyle}">${tspans}</text>`;

    // Explicit underline line (supports both solid PK and dashed Partial Key identically in SVG & Canvas!)
    if (node.underline !== 'none') {
      const longestLine = Math.max(...lines.map((l) => l.length));
      const approxHalfWidth = Math.min(w * 0.4, Math.max(14, longestLine * node.fontSize * 0.31));
      const underlineY = startY + (lines.length - 1) * lineHeight + node.fontSize * 0.56;
      const dashAttr = node.underline === 'dashed' ? ' stroke-dasharray="4 3"' : '';
      labelSvg += `<line x1="${(cx - approxHalfWidth).toFixed(1)}" y1="${underlineY.toFixed(1)}" x2="${(cx + approxHalfWidth).toFixed(1)}" y2="${underlineY.toFixed(1)}" stroke="${node.textColor}" stroke-width="1.5"${dashAttr} />`;
    }
  }

  return `<g>${shapeSvg}${labelSvg}</g>`;
}

export function buildDiagramSvgString(
  nodes: DerNode[],
  edges: DerEdge[],
  title?: string
): { svg: string; width: number; height: number } {
  const bounds = computeDiagramBounds(nodes, edges, 52);
  const titleOffset = title && title.trim() ? 38 : 0;
  const totalWidth = bounds.width;
  const totalHeight = bounds.height + titleOffset;
  const viewMinY = bounds.minY - titleOffset;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Sort nodes by zIndex (aggregations behind entities/relationships)
  const sortedNodes = [...nodes].sort((a, b) => a.zIndex - b.zIndex);
  const backgroundNodes = sortedNodes.filter((n) => n.type === 'aggregation');
  const foregroundNodes = sortedNodes.filter((n) => n.type !== 'aggregation');

  // Group edges between same pair for clean separation
  const pairGroups = new Map<string, DerEdge[]>();
  for (const e of edges) {
    const key = [e.sourceId, e.targetId].sort().join('::');
    const arr = pairGroups.get(key) ?? [];
    arr.push(e);
    pairGroups.set(key, arr);
  }

  const edgesSvg = edges
    .map((e) => {
      const s = nodeMap.get(e.sourceId);
      const t = nodeMap.get(e.targetId);
      if (!s || !t) return '';
      const key = [e.sourceId, e.targetId].sort().join('::');
      const siblings = pairGroups.get(key) ?? [e];
      const idx = siblings.findIndex((item) => item.id === e.id);
      const geom = computeEdgeGeometry(e, s, t, idx, siblings.length);

      const dashAttr = e.strokeStyle === 'dashed' ? ' stroke-dasharray="7 5"' : '';
      let pathSvg = '';
      if (e.strokeStyle === 'double' && geom.doubleD1 && geom.doubleD2) {
        pathSvg =
          `<path d="${geom.doubleD1}" fill="none" stroke="${e.strokeColor}" stroke-width="${Math.max(1.2, e.strokeWidth * 0.85)}" stroke-linecap="round" stroke-linejoin="round" />` +
          `<path d="${geom.doubleD2}" fill="none" stroke="${e.strokeColor}" stroke-width="${Math.max(1.2, e.strokeWidth * 0.85)}" stroke-linecap="round" stroke-linejoin="round" />`;
      } else {
        pathSvg = `<path d="${geom.d}" fill="none" stroke="${e.strokeColor}" stroke-width="${e.strokeWidth}"${dashAttr} stroke-linecap="round" stroke-linejoin="round" />`;
      }

      const startMarkerSvg = getArrowMarkerSvgString(
        e.startMarker,
        geom.start.x,
        geom.start.y,
        geom.startAngle,
        e.strokeColor,
        e.strokeWidth
      );
      const endMarkerSvg = getArrowMarkerSvgString(
        e.endMarker,
        geom.end.x,
        geom.end.y,
        geom.endAngle,
        e.strokeColor,
        e.strokeWidth
      );

      let labelsSvg = '';
      const combined = [e.cardinality.trim(), e.role.trim()].filter(Boolean);
      if (combined.length > 0) {
        const text = combined.join(' · ');
        const boxW = Math.max(28, text.length * e.labelFontSize * 0.62 + 12);
        const boxH = e.labelFontSize + 8;
        labelsSvg =
          `<rect x="${(geom.labelPos.x - boxW / 2).toFixed(1)}" y="${(geom.labelPos.y - boxH / 2).toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="4" fill="#ffffff" fill-opacity="0.92" />` +
          `<text x="${geom.labelPos.x.toFixed(1)}" y="${geom.labelPos.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${e.labelColor}" font-size="${e.labelFontSize}" font-family='Georgia, "Times New Roman", serif' font-weight="600">${escapeXml(text)}</text>`;
      }

      return `<g>${pathSvg}${startMarkerSvg}${endMarkerSvg}${labelsSvg}</g>`;
    })
    .join('\n');

  const titleSvg =
    title && title.trim()
      ? `<text x="${bounds.minX + 20}" y="${viewMinY + 24}" fill="#0f172a" font-size="16" font-family='Inter, system-ui, sans-serif' font-weight="700">${escapeXml(title.trim())}</text>` +
        `<text x="${bounds.minX + totalWidth - 20}" y="${viewMinY + 24}" text-anchor="end" fill="#64748b" font-size="11" font-family='Inter, system-ui, sans-serif'>SandboxSQL · Diagrama Entidad-Relación</text>`
      : '';

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bounds.minX} ${viewMinY} ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">`,
    `<rect x="${bounds.minX}" y="${viewMinY}" width="${totalWidth}" height="${totalHeight}" fill="#ffffff" />`,
    titleSvg,
    backgroundNodes.map(renderNodeToSvg).join('\n'),
    edgesSvg,
    foregroundNodes.map(renderNodeToSvg).join('\n'),
    `</svg>`,
  ].join('\n');

  return { svg, width: totalWidth, height: totalHeight };
}

function renderSvgToCanvas(
  svg: string,
  width: number,
  height: number,
  maxDimension = 3800
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const baseScale = 2.5;
    const maxScale = Math.min(baseScale, maxDimension / Math.max(width, height));
    const scale = Math.max(1, maxScale);
    const canvasW = Math.round(width * scale);
    const canvasH = Math.round(height * scale);

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvasW;
      canvas.height = canvasH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('No se pudo inicializar el contexto de renderizado.'));
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasW, canvasH);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Error al renderizar el diagrama SVG.'));
    };

    img.src = url;
  });
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generates a standards-compliant PDF 1.4 binary document embedding the high-res JPEG
 * fitted completely inside an A4 (or landscape A4) page so the ENTIRE diagram is always visible.
 */
function buildSinglePageJpegPdf(
  jpegBytes: Uint8Array,
  imgPxWidth: number,
  imgPxHeight: number
): Uint8Array {
  // Choose A4 Landscape or Portrait depending on diagram aspect ratio
  const isLandscape = imgPxWidth >= imgPxHeight;
  const pageW = isLandscape ? 841.89 : 595.28; // A4 in PDF points (72pt/inch)
  const pageH = isLandscape ? 595.28 : 841.89;
  const margin = 28;

  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  const scale = Math.min(availW / imgPxWidth, availH / imgPxHeight);
  const drawW = imgPxWidth * scale;
  const drawH = imgPxHeight * scale;
  const drawX = (pageW - drawW) / 2;
  const drawY = (pageH - drawH) / 2;

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let currentOffset = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    currentOffset += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    currentOffset += b.length;
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // 1: Catalog
  offsets.push(currentOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(currentOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(currentOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject (DCTDecode JPEG)
  offsets.push(currentOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgPxWidth} /Height ${imgPxHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Page Content Stream
  const contentStream = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm\n/Im0 Do\nQ\n`;
  offsets.push(currentOffset);
  pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  // XRef Table
  const xrefStart = currentOffset;
  pushStr(`xref\n0 ${offsets.length + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (const off of offsets) {
    pushStr(`${String(off).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );

  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const result = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    result.set(c, pos);
    pos += c.length;
  }
  return result;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportDerToPdf(
  nodes: DerNode[],
  edges: DerEdge[],
  title: string
): Promise<void> {
  const { svg, width, height } = buildDiagramSvgString(nodes, edges, title);
  const canvas = await renderSvgToCanvas(svg, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.96);
  const base64 = dataUrl.split(',')[1];
  const jpegBytes = base64ToUint8Array(base64);
  const pdfBytes = buildSinglePageJpegPdf(jpegBytes, canvas.width, canvas.height);

  const safeName = (title || 'diagrama-der')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  const pdfBlob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  triggerDownload(pdfBlob, `${safeName || 'diagrama-der'}.pdf`);
}

export function exportDerToSvg(nodes: DerNode[], edges: DerEdge[], title: string): void {
  const { svg } = buildDiagramSvgString(nodes, edges, title);
  const safeName = (title || 'diagrama-der')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `${safeName || 'diagrama-der'}.svg`);
}

export async function exportDerToPng(
  nodes: DerNode[],
  edges: DerEdge[],
  title: string
): Promise<void> {
  const { svg, width, height } = buildDiagramSvgString(nodes, edges, title);
  const canvas = await renderSvgToCanvas(svg, width, height);
  const safeName = (title || 'diagrama-der')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  canvas.toBlob((blob) => {
    if (blob) triggerDownload(blob, `${safeName || 'diagrama-der'}.png`);
  }, 'image/png');
}

