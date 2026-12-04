import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bold,
  ChevronDown,
  Copy,
  Database,
  Download,
  FileDown,
  FolderOpen,
  Grid,
  Hand,
  Home,
  Image as ImageIcon,
  Italic,
  Layers,
  Maximize2,
  Minus,
  Moon,
  MousePointer2,
  Plus,
  Redo2,
  Save,
  Spline,
  Sun,
  Trash2,
  Type,
  Underline,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SandboxLogo } from './SandboxLogo.tsx';
import type {
  ArrowHeadType,
  DerEdge,
  DerNode,
  DerNodeType,
  EdgeLineType,
  EdgeStrokeStyle,
  FontFamilyOption,
  PortSide,
} from '../types/der.ts';
import {
  CARDINALITY_PRESETS,
  createNodeFromPalette,
  DER_PALETTE_ITEMS,
  DER_TEMPLATES,
} from '../data/derTemplates.ts';
import {
  computeDiagramBounds,
  computeEdgeGeometry,
  getFontFamilyCss,
  getPortPosition,
} from '../utils/derGeometry.ts';
import { exportDerToPdf, exportDerToPng, exportDerToSvg } from '../utils/derPdfExporter.ts';

interface DerEditorProps {
  onNavigateLanding: () => void;
  onNavigateSandbox: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

interface DiagramSnapshot {
  nodes: DerNode[];
  edges: DerEdge[];
}

const STORAGE_KEY = 'sandboxsql_der_diagram_v1';

const ARROW_HEAD_OPTIONS: Array<{ value: ArrowHeadType; label: string }> = [
  { value: 'none', label: 'Sin punta (DER)' },
  { value: 'arrow', label: 'Flecha rellena ▶' },
  { value: 'arrow-open', label: 'Flecha abierta ›' },
  { value: 'crow-many', label: 'Pata de gallo (N)' },
  { value: 'bar-one', label: 'Barra (1)' },
  { value: 'circle', label: 'Círculo (0)' },
  { value: 'diamond', label: 'Rombo ◇' },
];

const PALETTE_CATEGORIES = [
  'Entidades',
  'Relaciones',
  'Atributos',
  'Jerarquía y Agregación',
  'Anotaciones',
] as const;

const COLOR_SWATCHES = [
  '#0f172a',
  '#ffffff',
  '#f8fafc',
  '#e0f2fe',
  '#fef3c7',
  '#dcfce7',
  '#fee2e2',
  '#0284c7',
  '#dc2626',
];

function renderArrowHeadJsx(
  type: ArrowHeadType,
  x: number,
  y: number,
  angleDeg: number,
  color: string,
  strokeWidth: number,
  key: string,
  hollowFill = '#ffffff'
) {
  if (type === 'none') return null;
  const sw = Math.max(1.5, strokeWidth);
  const tf = `translate(${x}, ${y}) rotate(${angleDeg})`;

  switch (type) {
    case 'arrow':
      return (
        <g key={key} transform={tf}>
          <polygon points="0,0 -12,-5.5 -12,5.5" fill={color} />
        </g>
      );
    case 'arrow-open':
      return (
        <g key={key} transform={tf}>
          <polyline
            points="-12,-5.5 0,0 -12,5.5"
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'crow-many':
      return (
        <g key={key} transform={tf}>
          <path
            d="M -13,0 L 0,-7 M -13,0 L 0,7 M -13,0 L 0,0"
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
          />
        </g>
      );
    case 'bar-one':
      return (
        <g key={key} transform={tf}>
          <line x1="-8" y1="-7" x2="-8" y2="7" stroke={color} strokeWidth={sw} strokeLinecap="round" />
        </g>
      );
    case 'circle':
      return (
        <g key={key} transform={tf}>
          <circle cx="-7" cy="0" r="5" fill={hollowFill} stroke={color} strokeWidth={sw} />
        </g>
      );
    case 'diamond':
      return (
        <g key={key} transform={tf}>
          <polygon points="0,0 -7,-5 -14,0 -7,5" fill={hollowFill} stroke={color} strokeWidth={sw} />
        </g>
      );
    default:
      return null;
  }
}

function PaletteShapePreview({ type, theme }: { type: DerNodeType; theme: 'light' | 'dark' }) {
  const shapeFill = theme === 'dark' ? '#071022' : '#FAF8F3';
  const softFill = theme === 'dark' ? '#0f1f3d' : '#f1ede4';
  const aggFill = theme === 'dark' ? 'rgba(15, 31, 61, 0.55)' : 'rgba(250, 248, 243, 0.65)';

  return (
    <svg viewBox="0 0 46 30" className="w-10 h-7 shrink-0">
      {type === 'entity' && (
        <rect x="4" y="5" width="38" height="20" fill={shapeFill} stroke="currentColor" strokeWidth="1.8" />
      )}
      {type === 'weak-entity' && (
        <>
          <rect x="3" y="4" width="40" height="22" fill={shapeFill} stroke="currentColor" strokeWidth="1.6" />
          <rect x="7" y="8" width="32" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      {type === 'relationship' && (
        <polygon points="23,3 42,15 23,27 4,15" fill={shapeFill} stroke="currentColor" strokeWidth="1.8" />
      )}
      {type === 'weak-relationship' && (
        <>
          <polygon points="23,2 43,15 23,28 3,15" fill={shapeFill} stroke="currentColor" strokeWidth="1.5" />
          <polygon points="23,6 37,15 23,24 9,15" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </>
      )}
      {type === 'attribute' && (
        <ellipse cx="23" cy="15" rx="19" ry="11" fill={shapeFill} stroke="currentColor" strokeWidth="1.8" />
      )}
      {type === 'key-attribute' && (
        <>
          <ellipse cx="23" cy="15" rx="19" ry="11" fill={shapeFill} stroke="currentColor" strokeWidth="1.8" />
          <line x1="12" y1="19" x2="34" y2="19" stroke="currentColor" strokeWidth="1.8" />
          <text x="23" y="15" textAnchor="middle" fontSize="8" fontWeight="700" fill="currentColor">
            PK
          </text>
        </>
      )}
      {type === 'partial-key' && (
        <>
          <ellipse cx="23" cy="15" rx="19" ry="11" fill={shapeFill} stroke="currentColor" strokeWidth="1.8" />
          <line x1="11" y1="19" x2="35" y2="19" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" />
          <text x="23" y="15" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="currentColor">
            #id
          </text>
        </>
      )}
      {type === 'multivalued-attr' && (
        <>
          <ellipse cx="23" cy="15" rx="20" ry="11.5" fill={shapeFill} stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="23" cy="15" rx="16" ry="8" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </>
      )}
      {type === 'derived-attr' && (
        <ellipse
          cx="23"
          cy="15"
          rx="19"
          ry="11"
          fill={shapeFill}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
      )}
      {type === 'composite-attr' && (
        <>
          <ellipse cx="23" cy="18" rx="14" ry="8" fill={softFill} stroke="currentColor" strokeWidth="1.6" />
          <line x1="15" y1="11" x2="10" y2="5" stroke="currentColor" strokeWidth="1.3" />
          <line x1="31" y1="11" x2="36" y2="5" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="9" cy="4.5" r="2.5" fill={shapeFill} stroke="currentColor" strokeWidth="1.2" />
          <circle cx="37" cy="4.5" r="2.5" fill={shapeFill} stroke="currentColor" strokeWidth="1.2" />
        </>
      )}
      {type === 'isa' && (
        <>
          <polygon points="23,3 40,26 6,26" fill={shapeFill} stroke="currentColor" strokeWidth="1.8" />
          <text x="23" y="22" textAnchor="middle" fontSize="8" fontWeight="700" fill="currentColor">
            ISA
          </text>
        </>
      )}
      {type === 'aggregation' && (
        <>
          <rect x="3" y="4" width="40" height="22" fill={aggFill} stroke="currentColor" strokeWidth="1.5" />
          <rect x="7" y="11" width="9" height="8" fill={shapeFill} stroke="currentColor" strokeWidth="1" />
          <polygon points="23,9 28,15 23,21 18,15" fill={shapeFill} stroke="currentColor" strokeWidth="1" />
          <rect x="30" y="11" width="9" height="8" fill={shapeFill} stroke="currentColor" strokeWidth="1" />
        </>
      )}
      {type === 'text' && (
        <text x="23" y="19" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="Georgia, serif" fill="currentColor">
          A ∪ B
        </text>
      )}
    </svg>
  );
}

export const DerEditor: React.FC<DerEditorProps> = ({
  onNavigateLanding,
  onNavigateSandbox,
  theme,
  onToggleTheme,
}) => {
  // Load initial diagram from localStorage or default PDF Example 1
  const loadInitial = (): { title: string; nodes: DerNode[]; edges: DerEdge[] } => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
          return {
            title: parsed.title || 'Mi Diagrama Entidad-Relación',
            nodes: parsed.nodes,
            edges: parsed.edges,
          };
        }
      }
    } catch {
      // Ignore corrupted local storage
    }
    const tpl = DER_TEMPLATES[0];
    return {
      title: tpl.name,
      nodes: tpl.nodes.map((n) => ({ ...n })),
      edges: tpl.edges.map((e) => ({ ...e })),
    };
  };

  const initial = useMemo(loadInitial, []);

  const [diagramTitle, setDiagramTitle] = useState<string>(initial.title);
  const [nodes, setNodes] = useState<DerNode[]>(initial.nodes);
  const [edges, setEdges] = useState<DerEdge[]>(initial.edges);

  // History for Undo / Redo
  const [history, setHistory] = useState<DiagramSnapshot[]>([
    { nodes: initial.nodes, edges: initial.edges },
  ]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);

  // Selection & Modes
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [toolMode, setToolMode] = useState<'select' | 'connect' | 'pan'>('select');
  const [connectStartNodeId, setConnectStartNodeId] = useState<string | null>(null);

  // Inline text editing
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);

  // Viewport Pan & Zoom
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 30, y: 20 });
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);

  // Dropdowns & feedback
  const [isTemplatesOpen, setIsTemplatesOpen] = useState<boolean>(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Dragging states
  const [draggingNode, setDraggingNode] = useState<{
    id: string;
    startMouseX: number;
    startMouseY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [resizingNode, setResizingNode] = useState<{
    id: string;
    corner: 'nw' | 'ne' | 'sw' | 'se';
    startMouseX: number;
    startMouseY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const [panning, setPanning] = useState<{
    startMouseX: number;
    startMouseY: number;
    origPanX: number;
    origPanY: number;
  } | null>(null);

  const [draftWire, setDraftWire] = useState<{
    sourceId: string;
    sourcePort: Exclude<PortSide, 'auto'>;
    startX: number;
    startY: number;
    currX: number;
    currY: number;
  } | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  nodesRef.current = nodes;
  edgesRef.current = edges;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ title: diagramTitle, nodes, edges }));
    } catch {
      // ignore quota
    }
  }, [diagramTitle, nodes, edges]);

  const commitHistory = useCallback(
    (nextNodes: DerNode[], nextEdges: DerEdge[]) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const updated = [...sliced, { nodes: nextNodes, edges: nextEdges }].slice(-40);
        setHistoryIdx(updated.length - 1);
        return updated;
      });
    },
    [historyIdx]
  );

  const handleUndo = useCallback(() => {
    if (historyIdx <= 0) return;
    const prevIdx = historyIdx - 1;
    const snap = history[prevIdx];
    setNodes(snap.nodes);
    setEdges(snap.edges);
    setHistoryIdx(prevIdx);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, [history, historyIdx]);

  const handleRedo = useCallback(() => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    const snap = history[nextIdx];
    setNodes(snap.nodes);
    setEdges(snap.edges);
    setHistoryIdx(nextIdx);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, [history, historyIdx]);

  // Convert client pointer to canvas world coordinates
  const clientToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan, zoom]
  );

  // Add node at world coordinates
  const addNodeAt = useCallback(
    (type: DerNodeType, wx: number, wy: number) => {
      const gx = snapToGrid ? Math.round(wx / 10) * 10 : wx;
      const gy = snapToGrid ? Math.round(wy / 10) * 10 : wy;
      const newNode = createNodeFromPalette(type, gx, gy);

      // If composite attribute, spawn it plus 2 sub-attributes connected automatically!
      if (type === 'composite-attr') {
        const sub1 = {
          ...createNodeFromPalette('attribute', gx - 75, gy - 80),
          label: 'parte_1',
          width: 96,
          height: 42,
          fontSize: 12,
        };
        const sub2 = {
          ...createNodeFromPalette('attribute', gx + 75, gy - 80),
          label: 'parte_2',
          width: 96,
          height: 42,
          fontSize: 12,
        };
        const edge1: DerEdge = {
          id: `edge_${Date.now()}_1`,
          sourceId: newNode.id,
          targetId: sub1.id,
          sourcePort: 'top',
          targetPort: 'bottom',
          startMarker: 'none',
          endMarker: 'none',
          lineType: 'straight',
          strokeStyle: 'solid',
          strokeColor: '#0f172a',
          strokeWidth: 1.5,
          cardinality: '',
          role: '',
          labelFontSize: 12,
          labelColor: '#0f172a',
        };
        const edge2: DerEdge = {
          ...edge1,
          id: `edge_${Date.now()}_2`,
          targetId: sub2.id,
        };
        const nextNodes = [...nodesRef.current, newNode, sub1, sub2];
        const nextEdges = [...edgesRef.current, edge1, edge2];
        setNodes(nextNodes);
        setEdges(nextEdges);
        commitHistory(nextNodes, nextEdges);
        setSelectedNodeId(newNode.id);
        setSelectedEdgeId(null);
        return;
      }

      const nextNodes = [...nodesRef.current, newNode];
      setNodes(nextNodes);
      commitHistory(nextNodes, edgesRef.current);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
    },
    [snapToGrid, commitHistory]
  );

  // Add node to viewport center (on sidebar click)
  const addNodeAtCenter = useCallback(
    (type: DerNodeType) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      const centerX = rect ? (rect.width / 2 - pan.x) / zoom : 400;
      const centerY = rect ? (rect.height / 2 - pan.y) / zoom : 260;
      const jitter = (Math.random() - 0.5) * 40;
      addNodeAt(type, centerX + jitter, centerY + jitter);
    },
    [pan, zoom, addNodeAt]
  );

  // Create connection between two nodes
  const createConnection = useCallback(
    (
      sourceId: string,
      targetId: string,
      sourcePort: PortSide = 'auto',
      targetPort: PortSide = 'auto'
    ) => {
      if (sourceId === targetId) return;
      // Check if an edge between same pair already exists (e.g. recursive relation!)
      const existingBetweenPair = edgesRef.current.filter(
        (e) =>
          (e.sourceId === sourceId && e.targetId === targetId) ||
          (e.sourceId === targetId && e.targetId === sourceId)
      );

      const newEdge: DerEdge = {
        id: `edge_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sourceId,
        targetId,
        sourcePort,
        targetPort,
        startMarker: 'none',
        endMarker: 'none',
        lineType: existingBetweenPair.length > 0 ? 'curved' : 'straight',
        strokeStyle: 'solid',
        strokeColor: '#0f172a',
        strokeWidth: 1.8,
        cardinality: '',
        role: '',
        labelFontSize: 13,
        labelColor: '#0f172a',
      };
      const nextEdges = [...edgesRef.current, newEdge];
      setEdges(nextEdges);
      commitHistory(nodesRef.current, nextEdges);
      setSelectedEdgeId(newEdge.id);
      setSelectedNodeId(null);
    },
    [commitHistory]
  );

  // Update node helper
  const updateNode = useCallback(
    (id: string, patch: Partial<DerNode>, record = true) => {
      const nextNodes = nodesRef.current.map((n) => (n.id === id ? { ...n, ...patch } : n));
      setNodes(nextNodes);
      if (record) commitHistory(nextNodes, edgesRef.current);
    },
    [commitHistory]
  );

  // Update edge helper
  const updateEdge = useCallback(
    (id: string, patch: Partial<DerEdge>, record = true) => {
      const nextEdges = edgesRef.current.map((e) => (e.id === id ? { ...e, ...patch } : e));
      setEdges(nextEdges);
      if (record) commitHistory(nodesRef.current, nextEdges);
    },
    [commitHistory]
  );

  // Delete selected item
  const handleDeleteSelected = useCallback(() => {
    if (selectedNodeId) {
      const nextNodes = nodesRef.current.filter((n) => n.id !== selectedNodeId);
      const nextEdges = edgesRef.current.filter(
        (e) => e.sourceId !== selectedNodeId && e.targetId !== selectedNodeId
      );
      setNodes(nextNodes);
      setEdges(nextEdges);
      commitHistory(nextNodes, nextEdges);
      setSelectedNodeId(null);
    } else if (selectedEdgeId) {
      const nextEdges = edgesRef.current.filter((e) => e.id !== selectedEdgeId);
      setEdges(nextEdges);
      commitHistory(nodesRef.current, nextEdges);
      setSelectedEdgeId(null);
    }
  }, [selectedNodeId, selectedEdgeId, commitHistory]);

  // Duplicate selected node
  const handleDuplicateNode = useCallback(() => {
    if (!selectedNodeId) return;
    const orig = nodesRef.current.find((n) => n.id === selectedNodeId);
    if (!orig) return;
    const clone: DerNode = {
      ...orig,
      id: `node_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      x: orig.x + 28,
      y: orig.y + 28,
    };
    const nextNodes = [...nodesRef.current, clone];
    setNodes(nextNodes);
    commitHistory(nextNodes, edgesRef.current);
    setSelectedNodeId(clone.id);
  }, [selectedNodeId, commitHistory]);

  // Fit entire diagram into current viewport
  const handleFitView = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || nodesRef.current.length === 0) {
      setZoom(1);
      setPan({ x: 30, y: 20 });
      return;
    }
    const bounds = computeDiagramBounds(nodesRef.current, edgesRef.current, 45);
    const scaleX = rect.width / bounds.width;
    const scaleY = rect.height / bounds.height;
    const nextZoom = Math.max(0.3, Math.min(1.3, Math.min(scaleX, scaleY)));
    const nextPanX = (rect.width - bounds.width * nextZoom) / 2 - bounds.minX * nextZoom;
    const nextPanY = (rect.height - bounds.height * nextZoom) / 2 - bounds.minY * nextZoom;
    setZoom(Number(nextZoom.toFixed(2)));
    setPan({ x: Math.round(nextPanX), y: Math.round(nextPanY) });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement;
      const isInputFocused =
        active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');
      if (isInputFocused) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId || selectedEdgeId) {
          e.preventDefault();
          handleDeleteSelected();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        if (selectedNodeId) {
          e.preventDefault();
          handleDuplicateNode();
        }
      } else if (e.key === 'Escape') {
        setConnectStartNodeId(null);
        setDraftWire(null);
        setToolMode('select');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedNodeId, selectedEdgeId, handleDeleteSelected, handleUndo, handleRedo, handleDuplicateNode]);

  // Global mouse move / up handlers for smooth dragging, resizing, panning, and wire drawing
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (draggingNode) {
        const dx = (e.clientX - draggingNode.startMouseX) / zoom;
        const dy = (e.clientY - draggingNode.startMouseY) / zoom;
        let nx = draggingNode.origX + dx;
        let ny = draggingNode.origY + dy;
        if (snapToGrid) {
          nx = Math.round(nx / 10) * 10;
          ny = Math.round(ny / 10) * 10;
        }
        setNodes((prev) =>
          prev.map((n) => (n.id === draggingNode.id ? { ...n, x: nx, y: ny } : n))
        );
      } else if (resizingNode) {
        const dx = (e.clientX - resizingNode.startMouseX) / zoom;
        const dy = (e.clientY - resizingNode.startMouseY) / zoom;
        let nx = resizingNode.origX;
        let ny = resizingNode.origY;
        let nw = resizingNode.origW;
        let nh = resizingNode.origH;
        const minW = 54;
        const minH = 30;

        if (resizingNode.corner.includes('e')) {
          nw = Math.max(minW, resizingNode.origW + dx);
        }
        if (resizingNode.corner.includes('s')) {
          nh = Math.max(minH, resizingNode.origH + dy);
        }
        if (resizingNode.corner.includes('w')) {
          const nextW = Math.max(minW, resizingNode.origW - dx);
          nx = resizingNode.origX + (resizingNode.origW - nextW);
          nw = nextW;
        }
        if (resizingNode.corner.includes('n')) {
          const nextH = Math.max(minH, resizingNode.origH - dy);
          ny = resizingNode.origY + (resizingNode.origH - nextH);
          nh = nextH;
        }

        if (snapToGrid) {
          nx = Math.round(nx / 5) * 5;
          ny = Math.round(ny / 5) * 5;
          nw = Math.round(nw / 5) * 5;
          nh = Math.round(nh / 5) * 5;
        }

        setNodes((prev) =>
          prev.map((n) =>
            n.id === resizingNode.id ? { ...n, x: nx, y: ny, width: nw, height: nh } : n
          )
        );
      } else if (panning) {
        setPan({
          x: panning.origPanX + (e.clientX - panning.startMouseX),
          y: panning.origPanY + (e.clientY - panning.startMouseY),
        });
      } else if (draftWire) {
        const w = clientToWorld(e.clientX, e.clientY);
        setDraftWire((prev) => (prev ? { ...prev, currX: w.x, currY: w.y } : null));
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (draggingNode) {
        commitHistory(nodesRef.current, edgesRef.current);
        setDraggingNode(null);
      }
      if (resizingNode) {
        commitHistory(nodesRef.current, edgesRef.current);
        setResizingNode(null);
      }
      if (panning) {
        setPanning(null);
      }
      if (draftWire) {
        const w = clientToWorld(e.clientX, e.clientY);
        // Find top-most node under drop point (excluding source)
        const sortedDesc = [...nodesRef.current].sort((a, b) => b.zIndex - a.zIndex);
        const target = sortedDesc.find(
          (n) =>
            n.id !== draftWire.sourceId &&
            w.x >= n.x - 10 &&
            w.x <= n.x + n.width + 10 &&
            w.y >= n.y - 10 &&
            w.y <= n.y + n.height + 10
        );
        if (target) {
          // Pick closest port on target
          const ports: Array<Exclude<PortSide, 'auto'>> = ['top', 'right', 'bottom', 'left'];
          let bestPort: Exclude<PortSide, 'auto'> = 'left';
          let bestDist = Infinity;
          for (const p of ports) {
            const pt = getPortPosition(target, p);
            const d = Math.hypot(pt.x - w.x, pt.y - w.y);
            if (d < bestDist) {
              bestDist = d;
              bestPort = p;
            }
          }
          createConnection(draftWire.sourceId, target.id, draftWire.sourcePort, bestPort);
        }
        setDraftWire(null);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [draggingNode, resizingNode, panning, draftWire, zoom, snapToGrid, clientToWorld, commitHistory, createConnection]);

  // Export handlers
  const handleExportPdf = async () => {
    if (nodes.length === 0) {
      showToast('El diagrama está vacío');
      return;
    }
    try {
      await exportDerToPdf(nodes, edges, diagramTitle);
      showToast('PDF exportado con el diagrama completo');
    } catch {
      showToast('Error al exportar a PDF');
    }
  };

  const handleExportPng = async () => {
    if (nodes.length === 0) return;
    await exportDerToPng(nodes, edges, diagramTitle);
    showToast('Imagen PNG descargada');
  };

  const handleExportSvg = () => {
    if (nodes.length === 0) return;
    exportDerToSvg(nodes, edges, diagramTitle);
    showToast('Archivo SVG vectorial descargado');
  };

  const handleSaveJson = () => {
    const payload = JSON.stringify({ title: diagramTitle, nodes, edges }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${diagramTitle.toLowerCase().replace(/[^a-z0-9-_]+/gi, '-') || 'diagrama-der'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Proyecto DER guardado (.json)');
  };

  const handleLoadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
          setDiagramTitle(parsed.title || 'Diagrama Importado');
          setNodes(parsed.nodes);
          setEdges(parsed.edges);
          commitHistory(parsed.nodes, parsed.edges);
          setSelectedNodeId(null);
          setSelectedEdgeId(null);
          showToast('Diagrama cargado correctamente');
        }
      } catch {
        showToast('Archivo JSON inválido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadTemplate = (templateId: string) => {
    if (templateId === 'blank') {
      setDiagramTitle('Nuevo Diagrama Entidad-Relación');
      setNodes([]);
      setEdges([]);
      commitHistory([], []);
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setIsTemplatesOpen(false);
      showToast('Lienzo en blanco listo');
      return;
    }
    const tpl = DER_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const clonedNodes = tpl.nodes.map((n) => ({ ...n }));
    const clonedEdges = tpl.edges.map((e) => ({ ...e }));
    setDiagramTitle(tpl.name);
    setNodes(clonedNodes);
    setEdges(clonedEdges);
    commitHistory(clonedNodes, clonedEdges);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setIsTemplatesOpen(false);
    setTimeout(handleFitView, 30);
    showToast(`Cargado: ${tpl.name}`);
  };

  // Precompute sibling groupings for clean parallel/recursive edges
  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const sortedNodes = useMemo(() => [...nodes].sort((a, b) => a.zIndex - b.zIndex), [nodes]);
  const backgroundNodes = useMemo(() => sortedNodes.filter((n) => n.type === 'aggregation'), [sortedNodes]);
  const foregroundNodes = useMemo(() => sortedNodes.filter((n) => n.type !== 'aggregation'), [sortedNodes]);

  const edgePairGroups = useMemo(() => {
    const map = new Map<string, DerEdge[]>();
    for (const e of edges) {
      const key = [e.sourceId, e.targetId].sort().join('::');
      const arr = map.get(key) ?? [];
      arr.push(e);
      map.set(key, arr);
    }
    return map;
  }, [edges]);

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;
  const selectedEdge = selectedEdgeId ? edges.find((e) => e.id === selectedEdgeId) ?? null : null;

  // Theme-adaptive color resolvers: keep PDF printable (white/dark ink) while adapting the live canvas to Light/Dark mode!
  const isDark = theme === 'dark';
  const resolveFillColor = (color: string, isAgg = false): string => {
    if (!isDark) return color === '#ffffff' ? '#FAF8F3' : color;
    if (isAgg && color === 'rgba(255, 255, 255, 0.45)') return 'rgba(11, 22, 44, 0.55)';
    if (color === '#ffffff' || color === '#f8fafc' || color === '#FAF8F3') return '#0b162c';
    return color;
  };
  const resolveInkColor = (color: string): string => {
    if (!isDark) return color;
    if (color === '#0f172a') return '#e2e8f0';
    return color;
  };

  const renderSvgNode = (node: DerNode) => {
    const isSelected = node.id === selectedNodeId;
    const isConnectStart = node.id === connectStartNodeId;
    const isHovered = node.id === hoveredNodeId;
    const { x, y, width: w, height: h, strokeWidth } = node;
    const fillColor = resolveFillColor(node.fillColor, node.type === 'aggregation');
    const strokeColor = node.strokeColor === 'transparent' ? 'transparent' : resolveInkColor(node.strokeColor);
    const textColor = resolveInkColor(node.textColor);
    const cx = x + w / 2;
    const cy = y + h / 2;

    const activeStroke = isConnectStart
      ? '#38bdf8'
      : isSelected
        ? isDark
          ? '#38bdf8'
          : '#0284c7'
        : strokeColor;

    const lines = node.label.split('\n');
    const textY = node.type === 'isa' ? y + h * 0.72 : node.type === 'aggregation' ? y + 18 : cy;
    const lineHeight = node.fontSize * 1.2;
    const startY = textY - ((lines.length - 1) * lineHeight) / 2;
    const longestLine = Math.max(1, ...lines.map((l) => l.length));
    const approxHalfWidth = Math.min(w * 0.4, Math.max(14, longestLine * node.fontSize * 0.31));
    const underlineY = startY + (lines.length - 1) * lineHeight + node.fontSize * 0.56;

    const ports: Array<Exclude<PortSide, 'auto'>> = ['top', 'right', 'bottom', 'left'];

    return (
      <g
        key={node.id}
        onMouseEnter={() => setHoveredNodeId(node.id)}
        onMouseLeave={() => setHoveredNodeId((prev) => (prev === node.id ? null : prev))}
        onMouseDown={(e) => {
          if (toolMode === 'pan' || e.button === 1) return;
          e.stopPropagation();

          if (toolMode === 'connect') {
            if (!connectStartNodeId) {
              setConnectStartNodeId(node.id);
              setSelectedNodeId(node.id);
              setSelectedEdgeId(null);
            } else if (connectStartNodeId !== node.id) {
              createConnection(connectStartNodeId, node.id, 'auto', 'auto');
              setConnectStartNodeId(null);
            } else {
              setConnectStartNodeId(null);
            }
            return;
          }

          setSelectedNodeId(node.id);
          setSelectedEdgeId(null);
          setDraggingNode({
            id: node.id,
            startMouseX: e.clientX,
            startMouseY: e.clientY,
            origX: node.x,
            origY: node.y,
          });
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setSelectedNodeId(node.id);
          setEditingNodeId(node.id);
        }}
        style={{ cursor: toolMode === 'connect' ? 'crosshair' : toolMode === 'pan' ? 'grab' : 'move' }}
      >
        {/* Main shape */}
        {node.type === 'entity' && (
          <rect x={x} y={y} width={w} height={h} fill={fillColor} stroke={activeStroke} strokeWidth={strokeWidth} />
        )}
        {node.type === 'weak-entity' && (
          <>
            <rect x={x} y={y} width={w} height={h} fill={fillColor} stroke={activeStroke} strokeWidth={strokeWidth} />
            <rect
              x={x + 6}
              y={y + 6}
              width={Math.max(4, w - 12)}
              height={Math.max(4, h - 12)}
              fill="none"
              stroke={activeStroke}
              strokeWidth={strokeWidth}
            />
          </>
        )}
        {node.type === 'aggregation' && (
          <rect x={x} y={y} width={w} height={h} fill={fillColor} stroke={activeStroke} strokeWidth={strokeWidth} />
        )}
        {node.type === 'relationship' && (
          <polygon
            points={`${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}`}
            fill={fillColor}
            stroke={activeStroke}
            strokeWidth={strokeWidth}
          />
        )}
        {node.type === 'weak-relationship' && (
          <>
            <polygon
              points={`${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}`}
              fill={fillColor}
              stroke={activeStroke}
              strokeWidth={strokeWidth}
            />
            <polygon
              points={`${cx},${y + 6} ${x + w - 9},${cy} ${cx},${y + h - 6} ${x + 9},${cy}`}
              fill="none"
              stroke={activeStroke}
              strokeWidth={strokeWidth}
            />
          </>
        )}
        {(node.type === 'attribute' ||
          node.type === 'key-attribute' ||
          node.type === 'partial-key' ||
          node.type === 'composite-attr') && (
          <ellipse
            cx={cx}
            cy={cy}
            rx={w / 2}
            ry={h / 2}
            fill={fillColor}
            stroke={activeStroke}
            strokeWidth={strokeWidth}
          />
        )}
        {node.type === 'multivalued-attr' && (
          <>
            <ellipse
              cx={cx}
              cy={cy}
              rx={w / 2}
              ry={h / 2}
              fill={fillColor}
              stroke={activeStroke}
              strokeWidth={strokeWidth}
            />
            <ellipse
              cx={cx}
              cy={cy}
              rx={Math.max(2, w / 2 - 5)}
              ry={Math.max(2, h / 2 - 5)}
              fill="none"
              stroke={activeStroke}
              strokeWidth={strokeWidth}
            />
          </>
        )}
        {node.type === 'derived-attr' && (
          <ellipse
            cx={cx}
            cy={cy}
            rx={w / 2}
            ry={h / 2}
            fill={fillColor}
            stroke={activeStroke}
            strokeWidth={strokeWidth}
            strokeDasharray="6 4"
          />
        )}
        {node.type === 'isa' && (
          <polygon
            points={`${cx},${y} ${x + w},${y + h} ${x},${y + h}`}
            fill={fillColor}
            stroke={activeStroke}
            strokeWidth={strokeWidth}
          />
        )}
        {node.type === 'text' && (
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            rx={4}
            fill={fillColor}
            stroke={isSelected ? '#0284c7' : strokeColor === 'transparent' && isHovered ? '#94a3b8' : strokeColor}
            strokeWidth={isSelected || (strokeColor === 'transparent' && isHovered) ? 1.2 : strokeWidth}
            strokeDasharray={strokeColor === 'transparent' ? '4 3' : undefined}
          />
        )}

        {/* Text label */}
        {editingNodeId !== node.id && node.label.trim() !== '' && (
          <>
            <text
              x={cx}
              y={textY}
              textAnchor="middle"
              dominantBaseline="central"
              fill={textColor}
              fontSize={node.fontSize}
              fontFamily={getFontFamilyCss(node.fontFamily)}
              fontWeight={node.fontWeight}
              fontStyle={node.fontStyle}
              className="select-none pointer-events-none"
            >
              {lines.map((line, i) => (
                <tspan key={i} x={cx} y={startY + i * lineHeight}>
                  {line}
                </tspan>
              ))}
            </text>
            {node.underline !== 'none' && (
              <line
                x1={cx - approxHalfWidth}
                y1={underlineY}
                x2={cx + approxHalfWidth}
                y2={underlineY}
                stroke={textColor}
                strokeWidth={1.5}
                strokeDasharray={node.underline === 'dashed' ? '4 3' : undefined}
                className="pointer-events-none"
              />
            )}
          </>
        )}

        {/* Selection Bounding Box & 4 Corner Resize Handles */}
        {isSelected && (
          <>
            <rect
              x={x - 3}
              y={y - 3}
              width={w + 6}
              height={h + 6}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth={1.3}
              strokeDasharray="4 3"
              className="pointer-events-none"
            />
            {(
              [
                { c: 'nw', hx: x - 3, hy: y - 3, cur: 'nwse-resize' },
                { c: 'ne', hx: x + w + 3, hy: y - 3, cur: 'nesw-resize' },
                { c: 'sw', hx: x - 3, hy: y + h + 3, cur: 'nesw-resize' },
                { c: 'se', hx: x + w + 3, hy: y + h + 3, cur: 'nwse-resize' },
              ] as const
            ).map((hnd) => (
              <rect
                key={hnd.c}
                x={hnd.hx - 4.5}
                y={hnd.hy - 4.5}
                width={9}
                height={9}
                rx={2}
                fill={isDark ? '#0b162c' : '#ffffff'}
                stroke={isDark ? '#38bdf8' : '#0284c7'}
                strokeWidth={1.8}
                style={{ cursor: hnd.cur }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setResizingNode({
                    id: node.id,
                    corner: hnd.c,
                    startMouseX: e.clientX,
                    startMouseY: e.clientY,
                    origX: node.x,
                    origY: node.y,
                    origW: node.width,
                    origH: node.height,
                  });
                }}
              />
            ))}
          </>
        )}

        {/* 4 Connection Ports (drag from here to connect ANY object to ANY object!) */}
        {(isHovered || isSelected || draftWire !== null) &&
          ports.map((p) => {
            const pt = getPortPosition(node, p);
            return (
              <circle
                key={p}
                cx={pt.x}
                cy={pt.y}
                r={5.5}
                fill={draftWire ? '#38bdf8' : '#0ea5e9'}
                stroke={isDark ? '#071022' : '#ffffff'}
                strokeWidth={2}
                style={{ cursor: 'crosshair' }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setDraftWire({
                    sourceId: node.id,
                    sourcePort: p,
                    startX: pt.x,
                    startY: pt.y,
                    currX: pt.x,
                    currY: pt.y,
                  });
                }}
              />
            );
          })}
      </g>
    );
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#F5F2EB] dark:bg-[#020617] text-slate-900 dark:text-slate-100 flex flex-col font-sans select-none">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 px-4 py-2 rounded-xl shadow-2xl text-xs font-semibold">
          {toast}
        </div>
      )}

      {/* Hidden JSON File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleLoadJson}
      />

      {/* TOP TOOLBAR */}
      <header className="h-14 shrink-0 border-b border-[#E2DDD0] dark:border-slate-800 bg-[#FAF8F3] dark:bg-[#071022] px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
        {/* Left: Brand, Mode Switcher & Diagram Title */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onNavigateLanding}
            className="flex items-center gap-2 group shrink-0"
            title="Volver al inicio"
          >
            <div className="w-8 h-8 rounded-lg bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 p-1">
              <SandboxLogo className="w-full h-full" />
            </div>
            <span className="font-extrabold text-sm tracking-tight hidden sm:inline text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition">
              SandboxSQL
            </span>
          </button>

          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>

          <input
            type="text"
            value={diagramTitle}
            onChange={(e) => setDiagramTitle(e.target.value)}
            className="px-2.5 py-1 rounded-lg bg-[#EFECE3] dark:bg-[#0b162c] border border-[#DCD6C7] dark:border-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-500 w-36 sm:w-56 truncate"
            title="Título del diagrama (se usa en el PDF)"
          />

          {/* PDF Examples Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsTemplatesOpen((v) => !v);
                setIsExportMenuOpen(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFECE3] hover:bg-[#E5E0D3] dark:bg-[#0b162c] dark:hover:bg-[#132547] border border-[#DCD6C7] dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition"
            >
              <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span className="hidden md:inline">Ejemplos PDF</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isTemplatesOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-80 bg-[#FAF8F3] dark:bg-[#071022] border border-[#DCD6C7] dark:border-slate-800 rounded-xl shadow-2xl p-1.5 z-50 space-y-1">
                <button
                  type="button"
                  onClick={() => handleLoadTemplate('blank')}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-sky-500/15 text-xs font-semibold text-sky-700 dark:text-sky-400 transition"
                >
                  + Nuevo Diagrama en Blanco
                </button>
                <div className="border-t border-[#E2DDD0] dark:border-slate-800 my-1" />
                {DER_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleLoadTemplate(tpl.id)}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-[#0b162c] transition"
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{tpl.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                      {tpl.description}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Interactive Tools (Select / Connect / Pan / Undo / Redo / Grid) */}
        <div className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setToolMode('select');
              setConnectStartNodeId(null);
            }}
            title="Seleccionar y mover objetos"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              toolMode === 'select'
                ? 'bg-sky-500 text-white dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MousePointer2 className="w-3.5 h-3.5" />
            <span>Mover</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setToolMode('connect');
              setConnectStartNodeId(null);
            }}
            title="Conectar cualquier objeto con otro (clic en origen y clic en destino)"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              toolMode === 'connect'
                ? 'bg-sky-500 text-white dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Spline className="w-3.5 h-3.5" />
            <span>Conectar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setToolMode('pan');
              setConnectStartNodeId(null);
            }}
            title="Arrastrar lienzo"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              toolMode === 'pan'
                ? 'bg-sky-500 text-white dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span>Lienzo</span>
          </button>

          <div className="w-px h-4 bg-[#DCD6C7] dark:bg-slate-700 mx-1" />

          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIdx <= 0}
            title="Deshacer (Ctrl+Z)"
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800 disabled:opacity-35 transition"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIdx >= history.length - 1}
            title="Rehacer (Ctrl+Y)"
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800 disabled:opacity-35 transition"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            title="Mostrar/ocultar cuadrícula"
            className={`p-1.5 rounded-lg transition ${
              showGrid
                ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10'
                : 'text-slate-500 hover:bg-white/60 dark:hover:bg-slate-800'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Navigation + Export PDF + Save/Load + Theme */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onNavigateSandbox}
            title="Ir al Sandbox SQL"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#EFECE3] hover:bg-[#E5E0D3] dark:bg-[#0b162c] dark:hover:bg-[#132547] border border-[#DCD6C7] dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
          >
            <Database className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span className="hidden md:inline">Sandbox SQL</span>
          </button>

          <button
            type="button"
            onClick={onNavigateLanding}
            title="Inicio"
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-[#EFECE3] dark:hover:bg-slate-800 transition"
          >
            <Home className="w-4 h-4" />
          </button>

          {/* Primary Export PDF Button */}
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-bold text-xs shadow-md shadow-sky-500/20 transition"
            title="Exportar todo el diagrama completo a PDF"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Exportar PDF</span>
          </button>

          {/* Extra Export / Save / Load menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsExportMenuOpen((v) => !v);
                setIsTemplatesOpen(false);
              }}
              title="Más opciones de guardado y exportación"
              className="p-1.5 rounded-lg bg-[#EFECE3] hover:bg-[#E5E0D3] dark:bg-[#0b162c] dark:hover:bg-[#132547] border border-[#DCD6C7] dark:border-slate-800 text-slate-700 dark:text-slate-300 transition"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-[#FAF8F3] dark:bg-[#071022] border border-[#DCD6C7] dark:border-slate-800 rounded-xl shadow-2xl p-1.5 z-50 space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    handleExportPng();
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-[#0b162c] text-slate-800 dark:text-slate-200 transition"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-sky-500" />
                  <span>Descargar PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleExportSvg();
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-[#0b162c] text-slate-800 dark:text-slate-200 transition"
                >
                  <FileDown className="w-3.5 h-3.5 text-sky-500" />
                  <span>Descargar SVG</span>
                </button>
                <div className="border-t border-[#E2DDD0] dark:border-slate-800 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    handleSaveJson();
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-[#0b162c] text-slate-800 dark:text-slate-200 transition"
                >
                  <Save className="w-3.5 h-3.5 text-sky-500" />
                  <span>Guardar JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    fileInputRef.current?.click();
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-[#0b162c] text-slate-800 dark:text-slate-200 transition"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-sky-500" />
                  <span>Cargar JSON</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo claro beige' : 'Cambiar a modo oscuro'}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-[#EFECE3] dark:hover:bg-slate-800 transition"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-sky-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* MAIN 3-PANEL STUDIO BODY */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT PALETTE: ALL DER OBJECTS FROM PDF */}
        <aside className="w-60 sm:w-64 shrink-0 border-r border-[#E2DDD0] dark:border-slate-800 bg-[#FAF8F3] dark:bg-[#071022] flex flex-col overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-[#E2DDD0] dark:border-slate-800">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Componentes DER
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Arrastra un objeto al espacio gris o haz clic para insertarlo.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {PALETTE_CATEGORIES.map((category) => {
              const items = DER_PALETTE_ITEMS.filter((i) => i.category === category);
              return (
                <div key={category} className="space-y-1.5">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 px-1">
                    {category}
                  </h3>
                  <div className="space-y-1.5">
                    {items.map((item) => (
                      <div
                        key={item.type}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/der-node-type', item.type);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                        onClick={() => addNodeAtCenter(item.type)}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F2EFE7] dark:bg-[#0b162c] hover:bg-sky-500/15 dark:hover:bg-sky-500/15 border border-[#E2DDD0] dark:border-slate-800 hover:border-sky-400 cursor-grab active:cursor-grabbing transition group"
                        title={`Arrastrar o hacer clic para agregar: ${item.title}`}
                      >
                        <div className="text-slate-800 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition">
                          <PaletteShapePreview type={item.type} theme={theme} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER: BIG GRAY INTERACTIVE WORKSPACE CANVAS */}
        <main
          ref={canvasRef}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
          }}
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('application/der-node-type') as DerNodeType;
            if (!type) return;
            const w = clientToWorld(e.clientX, e.clientY);
            addNodeAt(type, w.x, w.y);
          }}
          onWheel={(e) => {
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              const delta = e.deltaY < 0 ? 0.1 : -0.1;
              setZoom((z) => Number(Math.max(0.3, Math.min(2.4, z + delta)).toFixed(2)));
            }
          }}
          onMouseDown={(e) => {
            setIsTemplatesOpen(false);
            setIsExportMenuOpen(false);
            if (toolMode === 'pan' || e.button === 1) {
              setPanning({
                startMouseX: e.clientX,
                startMouseY: e.clientY,
                origPanX: pan.x,
                origPanY: pan.y,
              });
              return;
            }
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
            setEditingNodeId(null);
            if (toolMode === 'connect') setConnectStartNodeId(null);
          }}
          className="flex-1 relative overflow-hidden bg-[#E5E7EB] dark:bg-[#252b38]"
          style={{
            cursor: panning ? 'grabbing' : toolMode === 'pan' ? 'grab' : toolMode === 'connect' ? 'crosshair' : 'default',
            backgroundImage: showGrid
              ? theme === 'dark'
                ? 'radial-gradient(rgba(148,163,184,0.22) 1px, transparent 1px)'
                : 'radial-gradient(rgba(15,23,42,0.16) 1px, transparent 1px)'
              : 'none',
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
          }}
        >
          {/* Active Mode Hint Pill */}
          {toolMode === 'connect' && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-full bg-sky-600 text-white text-xs font-semibold shadow-lg pointer-events-none">
              {connectStartNodeId
                ? 'Ahora haz clic en el objeto destino para crear la flecha (Esc para cancelar)'
                : 'Modo Conectar: haz clic en el objeto origen y luego en el destino'}
            </div>
          )}

          {/* SVG Interactive Diagram Layer */}
          <svg className="w-full h-full block">
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {/* 1. Aggregations in background */}
              {backgroundNodes.map(renderSvgNode)}

              {/* 2. Edges / Arrows */}
              {edges.map((edge) => {
                const s = nodeMap.get(edge.sourceId);
                const t = nodeMap.get(edge.targetId);
                if (!s || !t) return null;
                const key = [edge.sourceId, edge.targetId].sort().join('::');
                const siblings = edgePairGroups.get(key) ?? [edge];
                const idx = siblings.findIndex((item) => item.id === edge.id);
                const geom = computeEdgeGeometry(edge, s, t, idx, siblings.length);
                const isSelected = edge.id === selectedEdgeId;
                const strokeCol = isSelected ? '#38bdf8' : resolveInkColor(edge.strokeColor);
                const labelInk = resolveInkColor(edge.labelColor);
                const hollowFill = isDark ? '#0b162c' : '#FAF8F3';
                const combinedLabel = [edge.cardinality.trim(), edge.role.trim()].filter(Boolean).join(' · ');

                return (
                  <g
                    key={edge.id}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setSelectedEdgeId(edge.id);
                      setSelectedNodeId(null);
                      setEditingNodeId(null);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Wide invisible hit target for easy selection */}
                    <path d={geom.d} fill="none" stroke="transparent" strokeWidth={16} />

                    {/* Visible stroke (single, dashed or double total-participation line) */}
                    {edge.strokeStyle === 'double' && geom.doubleD1 && geom.doubleD2 ? (
                      <>
                        <path
                          d={geom.doubleD1}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={Math.max(1.2, edge.strokeWidth * 0.85)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={geom.doubleD2}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={Math.max(1.2, edge.strokeWidth * 0.85)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </>
                    ) : (
                      <path
                        d={geom.d}
                        fill="none"
                        stroke={strokeCol}
                        strokeWidth={isSelected ? edge.strokeWidth + 0.8 : edge.strokeWidth}
                        strokeDasharray={edge.strokeStyle === 'dashed' ? '7 5' : undefined}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {/* Custom Editable Arrowheads (start & end) */}
                    {renderArrowHeadJsx(
                      edge.startMarker,
                      geom.start.x,
                      geom.start.y,
                      geom.startAngle,
                      strokeCol,
                      edge.strokeWidth,
                      `${edge.id}_start`,
                      hollowFill
                    )}
                    {renderArrowHeadJsx(
                      edge.endMarker,
                      geom.end.x,
                      geom.end.y,
                      geom.endAngle,
                      strokeCol,
                      edge.strokeWidth,
                      `${edge.id}_end`,
                      hollowFill
                    )}

                    {/* Edge Cardinality & Role Pill */}
                    {combinedLabel && (
                      <g>
                        <rect
                          x={geom.labelPos.x - Math.max(26, combinedLabel.length * edge.labelFontSize * 0.62 + 12) / 2}
                          y={geom.labelPos.y - (edge.labelFontSize + 8) / 2}
                          width={Math.max(26, combinedLabel.length * edge.labelFontSize * 0.62 + 12)}
                          height={edge.labelFontSize + 8}
                          rx={4}
                          fill={isDark ? '#0b162c' : '#FAF8F3'}
                          fillOpacity={0.95}
                          stroke={isSelected ? '#38bdf8' : isDark ? '#334155' : '#cbd5e1'}
                          strokeWidth={isSelected ? 1.4 : 0.9}
                        />
                        <text
                          x={geom.labelPos.x}
                          y={geom.labelPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={labelInk}
                          fontSize={edge.labelFontSize}
                          fontFamily='Georgia, "Times New Roman", serif'
                          fontWeight="600"
                          className="select-none"
                        >
                          {combinedLabel}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 3. Foreground Entities, Relationships, Attributes, ISA, Texts */}
              {foregroundNodes.map(renderSvgNode)}

              {/* 4. Draft Wire while dragging from a port */}
              {draftWire && (
                <line
                  x1={draftWire.startX}
                  y1={draftWire.startY}
                  x2={draftWire.currX}
                  y2={draftWire.currY}
                  stroke="#0284c7"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  className="pointer-events-none"
                />
              )}
            </g>
          </svg>

          {/* Inline Text Editor Overlay (on double-click) */}
          {editingNodeId &&
            (() => {
              const n = nodeMap.get(editingNodeId);
              if (!n) return null;
              const left = n.x * zoom + pan.x;
              const top = n.y * zoom + pan.y;
              const width = n.width * zoom;
              const height = n.height * zoom;
              return (
                <textarea
                  autoFocus
                  value={n.label}
                  onChange={(e) => updateNode(n.id, { label: e.target.value }, false)}
                  onBlur={() => {
                    commitHistory(nodesRef.current, edgesRef.current);
                    setEditingNodeId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      commitHistory(nodesRef.current, edgesRef.current);
                      setEditingNodeId(null);
                    } else if (e.key === 'Escape') {
                      setEditingNodeId(null);
                    }
                  }}
                  style={{
                    position: 'absolute',
                    left,
                    top,
                    width: Math.max(80, width),
                    height: Math.max(36, height),
                    fontSize: n.fontSize * zoom,
                    fontFamily: getFontFamilyCss(n.fontFamily),
                  }}
                  className="z-30 bg-[#FAF8F3]/95 dark:bg-[#0b162c]/95 text-slate-900 dark:text-slate-100 text-center rounded-lg border-2 border-sky-500 shadow-xl px-2 py-1 resize-none focus:outline-none"
                />
              );
            })()}

          {/* Bottom-Left Floating Zoom & View Controls */}
          <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F3]/95 dark:bg-[#071022]/95 border border-[#DCD6C7] dark:border-slate-700 shadow-lg text-xs">
            <button
              type="button"
              onClick={() => setZoom((z) => Number(Math.max(0.3, z - 0.1).toFixed(2)))}
              title="Alejar"
              className="p-1.5 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              title="Restablecer zoom 100%"
              className="px-2 py-1 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-slate-800 font-mono font-semibold text-slate-800 dark:text-slate-200 min-w-[3.2rem] text-center"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Number(Math.min(2.4, z + 0.1).toFixed(2)))}
              title="Acercar"
              className="p-1.5 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-[#DCD6C7] dark:bg-slate-700 mx-0.5" />
            <button
              type="button"
              onClick={handleFitView}
              title="Encuadrar todo el diagrama"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[#EFECE3] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Encuadrar</span>
            </button>
          </div>

          {/* Mobile/Compact Tool Switcher */}
          <div className="xl:hidden absolute top-3 left-3 z-20 flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F3]/95 dark:bg-[#071022]/95 border border-[#DCD6C7] dark:border-slate-700 shadow-lg">
            <button
              type="button"
              onClick={() => setToolMode('select')}
              className={`p-1.5 rounded-lg ${toolMode === 'select' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-slate-300'}`}
              title="Mover"
            >
              <MousePointer2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setToolMode('connect')}
              className={`p-1.5 rounded-lg ${toolMode === 'connect' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-slate-300'}`}
              title="Conectar"
            >
              <Spline className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setToolMode('pan')}
              className={`p-1.5 rounded-lg ${toolMode === 'pan' ? 'bg-sky-500 text-white' : 'text-slate-600 dark:text-slate-300'}`}
              title="Mover lienzo"
            >
              <Hand className="w-3.5 h-3.5" />
            </button>
          </div>
        </main>

        {/* RIGHT INSPECTOR PANEL: TYPOGRAPHY, SIZE, ARROWHEADS, CARDINALITY */}
        <aside className="w-64 sm:w-72 shrink-0 border-l border-[#E2DDD0] dark:border-slate-800 bg-[#FAF8F3] dark:bg-[#071022] flex flex-col overflow-y-auto">
          {selectedNode ? (
            <div className="p-3.5 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[#E2DDD0] dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <Type className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <h3 className="font-bold text-slate-900 dark:text-white">Propiedades del Objeto</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleDuplicateNode}
                    title="Duplicar (Ctrl+D)"
                    className="p-1 rounded-md hover:bg-[#EFECE3] dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    title="Eliminar (Supr)"
                    className="p-1 rounded-md hover:bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Label Text */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Texto interior</label>
                <textarea
                  rows={2}
                  value={selectedNode.label}
                  onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
                  placeholder="Escribe el nombre..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Shape Type Converter */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Tipo de componente DER</label>
                <select
                  value={selectedNode.type}
                  onChange={(e) => {
                    const nextType = e.target.value as DerNodeType;
                    const patch: Partial<DerNode> = { type: nextType };
                    if (nextType === 'key-attribute') patch.underline = 'solid';
                    else if (nextType === 'partial-key') patch.underline = 'dashed';
                    else if (nextType === 'attribute' || nextType === 'derived-attr' || nextType === 'multivalued-attr')
                      patch.underline = 'none';
                    updateNode(selectedNode.id, patch);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                >
                  {DER_PALETTE_ITEMS.map((item) => (
                    <option key={item.type} value={item.type}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Font Controls (Size, Family, Bold, Italic, Underline PK/Partial) */}
              <div className="space-y-2.5 pt-2 border-t border-[#E2DDD0] dark:border-slate-800">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">
                  Fuente y Tipografía
                </label>

                {/* Font Size - / + and Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Tamaño de fuente</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateNode(selectedNode.id, { fontSize: Math.max(8, selectedNode.fontSize - 1) })
                        }
                        className="p-1 rounded bg-[#EFECE3] dark:bg-[#0b162c] hover:bg-sky-500/20 border border-[#DCD6C7] dark:border-slate-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold w-9 text-center">{selectedNode.fontSize}px</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateNode(selectedNode.id, { fontSize: Math.min(48, selectedNode.fontSize + 1) })
                        }
                        className="p-1 rounded bg-[#EFECE3] dark:bg-[#0b162c] hover:bg-sky-500/20 border border-[#DCD6C7] dark:border-slate-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={48}
                    value={selectedNode.fontSize}
                    onChange={(e) => updateNode(selectedNode.id, { fontSize: Number(e.target.value) })}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>

                {/* Font Family */}
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'serif', label: 'Serif' },
                      { id: 'sans', label: 'Sans' },
                      { id: 'mono', label: 'Mono' },
                    ] as Array<{ id: FontFamilyOption; label: string }>
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateNode(selectedNode.id, { fontFamily: f.id })}
                      className={`py-1 rounded-lg border text-[11px] font-medium transition ${
                        selectedNode.fontFamily === f.id
                          ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950 font-semibold'
                          : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Style Toggles: Bold, Italic, Solid Underline (PK), Dashed Underline (Partial Key) */}
                <div className="grid grid-cols-4 gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateNode(selectedNode.id, {
                        fontWeight: selectedNode.fontWeight === 'bold' ? 'normal' : 'bold',
                      })
                    }
                    title="Negrita"
                    className={`py-1.5 rounded-lg border flex items-center justify-center transition ${
                      selectedNode.fontWeight === 'bold'
                        ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950'
                        : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800'
                    }`}
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateNode(selectedNode.id, {
                        fontStyle: selectedNode.fontStyle === 'italic' ? 'normal' : 'italic',
                      })
                    }
                    title="Cursiva"
                    className={`py-1.5 rounded-lg border flex items-center justify-center transition ${
                      selectedNode.fontStyle === 'italic'
                        ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950'
                        : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800'
                    }`}
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateNode(selectedNode.id, {
                        underline: selectedNode.underline === 'solid' ? 'none' : 'solid',
                      })
                    }
                    title="Subrayado continuo (Clave Primaria)"
                    className={`py-1.5 rounded-lg border flex items-center justify-center transition ${
                      selectedNode.underline === 'solid'
                        ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950'
                        : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800'
                    }`}
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateNode(selectedNode.id, {
                        underline: selectedNode.underline === 'dashed' ? 'none' : 'dashed',
                      })
                    }
                    title="Subrayado punteado (Clave Parcial / Determinante)"
                    className={`py-1.5 rounded-lg border font-mono text-[11px] font-bold transition ${
                      selectedNode.underline === 'dashed'
                        ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950'
                        : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800'
                    }`}
                  >
                    U--
                  </button>
                </div>
              </div>

              {/* Dimensions (Resize freely) */}
              <div className="space-y-2 pt-2 border-t border-[#E2DDD0] dark:border-slate-800">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">
                  Dimensiones (o arrastra las esquinas)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500">Ancho (px)</span>
                    <input
                      type="number"
                      min={50}
                      max={1200}
                      value={Math.round(selectedNode.width)}
                      onChange={(e) =>
                        updateNode(selectedNode.id, { width: Math.max(50, Number(e.target.value) || 50) })
                      }
                      className="w-full mt-0.5 px-2 py-1 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500">Alto (px)</span>
                    <input
                      type="number"
                      min={30}
                      max={900}
                      value={Math.round(selectedNode.height)}
                      onChange={(e) =>
                        updateNode(selectedNode.id, { height: Math.max(30, Number(e.target.value) || 30) })
                      }
                      className="w-full mt-0.5 px-2 py-1 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Colors & Border */}
              <div className="space-y-2 pt-2 border-t border-[#E2DDD0] dark:border-slate-800">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">Colores y Borde</label>
                <div className="grid grid-cols-3 gap-2">
                  <label className="flex flex-col items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 cursor-pointer">
                    <span>Texto</span>
                    <input
                      type="color"
                      value={resolveInkColor(selectedNode.textColor)}
                      onChange={(e) => updateNode(selectedNode.id, { textColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer border border-[#DCD6C7] dark:border-slate-700 bg-transparent"
                    />
                  </label>
                  <label className="flex flex-col items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 cursor-pointer">
                    <span>Relleno</span>
                    <input
                      type="color"
                      value={
                        resolveFillColor(selectedNode.fillColor, selectedNode.type === 'aggregation').startsWith('#')
                          ? resolveFillColor(selectedNode.fillColor, selectedNode.type === 'aggregation')
                          : isDark
                            ? '#0b162c'
                            : '#FAF8F3'
                      }
                      onChange={(e) => updateNode(selectedNode.id, { fillColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer border border-[#DCD6C7] dark:border-slate-700 bg-transparent"
                    />
                  </label>
                  <label className="flex flex-col items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 cursor-pointer">
                    <span>Borde</span>
                    <input
                      type="color"
                      value={
                        selectedNode.strokeColor.startsWith('#')
                          ? resolveInkColor(selectedNode.strokeColor)
                          : isDark
                            ? '#e2e8f0'
                            : '#0f172a'
                      }
                      onChange={(e) => updateNode(selectedNode.id, { strokeColor: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer border border-[#DCD6C7] dark:border-slate-700 bg-transparent"
                    />
                  </label>
                </div>

                {/* Quick Fill Swatches */}
                <div className="flex items-center gap-1 flex-wrap pt-1">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => updateNode(selectedNode.id, { fillColor: c })}
                      style={{ backgroundColor: c }}
                      title={`Relleno ${c}`}
                      className="w-5 h-5 rounded-full border border-slate-400/60 hover:scale-110 transition"
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => updateNode(selectedNode.id, { fillColor: 'transparent' })}
                    className="px-1.5 py-0.5 rounded text-[10px] border border-[#DCD6C7] dark:border-slate-700 hover:bg-sky-500/10"
                  >
                    Sin fondo
                  </button>
                </div>
              </div>

              {/* Layer Order (essential for Aggregation boxes) */}
              <div className="space-y-1.5 pt-2 border-t border-[#E2DDD0] dark:border-slate-800">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">Orden de Capa</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateNode(selectedNode.id, { zIndex: selectedNode.zIndex + 5 })}
                    className="py-1.5 rounded-lg bg-[#EFECE3] dark:bg-[#0b162c] hover:bg-sky-500/15 border border-[#DCD6C7] dark:border-slate-800 text-[11px] font-medium"
                  >
                    Traer al frente
                  </button>
                  <button
                    type="button"
                    onClick={() => updateNode(selectedNode.id, { zIndex: Math.max(0, selectedNode.zIndex - 5) })}
                    className="py-1.5 rounded-lg bg-[#EFECE3] dark:bg-[#0b162c] hover:bg-sky-500/15 border border-[#DCD6C7] dark:border-slate-800 text-[11px] font-medium"
                  >
                    Enviar atrás
                  </button>
                </div>
              </div>
            </div>
          ) : selectedEdge ? (
            <div className="p-3.5 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[#E2DDD0] dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <Spline className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <h3 className="font-bold text-slate-900 dark:text-white">Conexión / Flecha</h3>
                </div>
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  title="Eliminar conexión"
                  className="p-1 rounded-md hover:bg-rose-500/15 text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Editable Arrowheads (Start & End) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 dark:text-slate-200">Puntas de Flecha</label>
                  <button
                    type="button"
                    onClick={() =>
                      updateEdge(selectedEdge.id, {
                        startMarker: selectedEdge.endMarker,
                        endMarker: selectedEdge.startMarker,
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                    title="Intercambiar puntas de inicio y fin"
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    <span>Invertir</span>
                  </button>
                </div>

                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Punta de inicio</span>
                  <select
                    value={selectedEdge.startMarker}
                    onChange={(e) =>
                      updateEdge(selectedEdge.id, { startMarker: e.target.value as ArrowHeadType })
                    }
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                  >
                    {ARROW_HEAD_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Punta final</span>
                  <select
                    value={selectedEdge.endMarker}
                    onChange={(e) =>
                      updateEdge(selectedEdge.id, { endMarker: e.target.value as ArrowHeadType })
                    }
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                  >
                    {ARROW_HEAD_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Line Routing & Stroke Style */}
              <div className="space-y-2.5 pt-2 border-t border-[#E2DDD0] dark:border-slate-800">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">Trazado y Estilo</label>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'straight', label: 'Recta' },
                      { id: 'orthogonal', label: 'Codo 90°' },
                      { id: 'curved', label: 'Curva' },
                    ] as Array<{ id: EdgeLineType; label: string }>
                  ).map((lt) => (
                    <button
                      key={lt.id}
                      type="button"
                      onClick={() => updateEdge(selectedEdge.id, { lineType: lt.id })}
                      className={`py-1 rounded-lg border text-[11px] font-medium transition ${
                        selectedEdge.lineType === lt.id
                          ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950 font-semibold'
                          : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800'
                      }`}
                    >
                      {lt.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'solid', label: 'Sólida' },
                      { id: 'dashed', label: 'Punteada' },
                      { id: 'double', label: 'Doble (Total)' },
                    ] as Array<{ id: EdgeStrokeStyle; label: string }>
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => updateEdge(selectedEdge.id, { strokeStyle: st.id })}
                      className={`py-1 rounded-lg border text-[11px] font-medium transition ${
                        selectedEdge.strokeStyle === st.id
                          ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950 font-semibold'
                          : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cardinality & Role (from PDF page 10 & 12) */}
              <div className="space-y-2 pt-2 border-t border-[#E2DDD0] dark:border-slate-800">
                <label className="font-bold text-slate-800 dark:text-slate-200 block">
                  Cardinalidad (Teórico 2)
                </label>
                <input
                  type="text"
                  value={selectedEdge.cardinality}
                  onChange={(e) => updateEdge(selectedEdge.id, { cardinality: e.target.value })}
                  placeholder="Ej: 0..1, 1, 0..N, 1..N"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 font-mono text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                />
                <div className="flex flex-wrap gap-1">
                  {CARDINALITY_PRESETS.map((card) => (
                    <button
                      key={card}
                      type="button"
                      onClick={() => updateEdge(selectedEdge.id, { cardinality: card })}
                      className={`px-2 py-0.5 rounded font-mono text-[11px] border transition ${
                        selectedEdge.cardinality === card
                          ? 'bg-sky-500 border-sky-500 text-white dark:text-slate-950 font-bold'
                          : 'bg-[#F2EFE7] dark:bg-[#0b162c] border-[#DCD6C7] dark:border-slate-800 hover:border-sky-400'
                      }`}
                    >
                      {card}
                    </button>
                  ))}
                  {selectedEdge.cardinality && (
                    <button
                      type="button"
                      onClick={() => updateEdge(selectedEdge.id, { cardinality: '' })}
                      className="px-2 py-0.5 rounded text-[10px] text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-800"
                    >
                      Quitar
                    </button>
                  )}
                </div>

                <div className="pt-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Rol (ej: esposa, esposo)
                  </label>
                  <input
                    type="text"
                    value={selectedEdge.role}
                    onChange={(e) => updateEdge(selectedEdge.id, { role: e.target.value })}
                    placeholder="Opcional..."
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-[#F2EFE7] dark:bg-[#020617] border border-[#DCD6C7] dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                {/* Label font size & color */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500">Fuente etiqueta</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateEdge(selectedEdge.id, {
                          labelFontSize: Math.max(9, selectedEdge.labelFontSize - 1),
                        })
                      }
                      className="p-1 rounded bg-[#EFECE3] dark:bg-[#0b162c] border border-[#DCD6C7] dark:border-slate-700"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono font-bold w-8 text-center">{selectedEdge.labelFontSize}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateEdge(selectedEdge.id, {
                          labelFontSize: Math.min(28, selectedEdge.labelFontSize + 1),
                        })
                      }
                      className="p-1 rounded bg-[#EFECE3] dark:bg-[#0b162c] border border-[#DCD6C7] dark:border-slate-700"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Color de línea</span>
                  <input
                    type="color"
                    value={resolveInkColor(selectedEdge.strokeColor)}
                    onChange={(e) =>
                      updateEdge(selectedEdge.id, {
                        strokeColor: e.target.value,
                        labelColor: e.target.value,
                      })
                    }
                    className="w-8 h-6 rounded cursor-pointer border border-[#DCD6C7]"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-4 text-xs">
              <div className="border-b border-[#E2DDD0] dark:border-slate-800 pb-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Editor de Diagramas DER
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Basado en el Teórico 2 (Modelo Entidad-Relación).
                </p>
              </div>

              <div className="space-y-2.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="p-2.5 rounded-xl bg-[#F2EFE7] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white mb-0.5">1. Agregar objetos</p>
                  <p>Arrastra cualquier figura desde la izquierda hacia el espacio gris, o haz clic para insertarla.</p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#F2EFE7] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white mb-0.5">2. Conectar todo con todo</p>
                  <p>Pasa el cursor sobre un objeto y arrastra desde cualquiera de sus 4 puntos celestes hacia otro objeto (o usa el botón <strong>Conectar</strong>).</p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#F2EFE7] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white mb-0.5">3. Editar puntas y cardinalidad</p>
                  <p>Haz clic sobre cualquier línea o flecha para elegir puntas de inicio/fin, cardinalidad (<code>0..1</code>, <code>1</code>, <code>0..N</code>, <code>1..N</code>) y roles.</p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#F2EFE7] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white mb-0.5">4. Texto, fuente y tamaño</p>
                  <p>Haz doble clic en un objeto para escribir, arrastra sus esquinas para redimensionarlo, o ajusta su tipografía aquí.</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E2DDD0] dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Objetos: {nodes.length}</span>
                <span>Conexiones: {edges.length}</span>
              </div>

              <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={snapToGrid}
                  onChange={(e) => setSnapToGrid(e.target.checked)}
                  className="accent-sky-500 rounded"
                />
                <span>Ajustar automáticamente a la cuadrícula</span>
              </label>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

