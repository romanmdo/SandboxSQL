import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eraser,
  FileText,
  Home,
  Key,
  Layers,
  Moon,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Table2,
  Trash2,
} from 'lucide-react';
import { DATABASE_PRESETS } from './data/presets.ts';
import { evaluateSandboxQuery, LANGUAGE_METADATA } from './engine/index.ts';
import { SandboxLogo } from './components/SandboxLogo.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { DerEditor } from './components/DerEditor.tsx';
import { DocumentationView } from './components/DocumentationView.tsx';
import { MkdExportModal } from './components/MkdExportModal.tsx';
import {
  downloadMkdFile,
  generateNotebookMkd,
  generateSingleQueryMkd,
} from './utils/mkdExporter.ts';
import type {
  QueryEvaluationResult,
  QueryLanguage,
  RelationTable,
  SavedQueryEntry,
} from './types/database.ts';

const LANGUAGES: Array<{ id: QueryLanguage; label: string; short: string; badge: string }> = [
  { id: 'RA', label: 'Álgebra Relacional', short: 'Álgebra Rel.', badge: 'σ · π · ⋈' },
  { id: 'TRC', label: 'Cálculo de Tuplas', short: 'Cálc. Tuplas', badge: '{ t | P(t) }' },
  { id: 'DRC', label: 'Cálculo de Dominios', short: 'Cálc. Dominios', badge: '{ ⟨x⟩ | P(x) }' },
  { id: 'SQL_DML', label: 'SQL DML', short: 'SQL DML', badge: 'SELECT' },
  { id: 'SQL_DDL', label: 'SQL DDL', short: 'SQL DDL', badge: 'CREATE / ALTER' },
];

function clonePresetTables(presetId: string): RelationTable[] {
  const preset = DATABASE_PRESETS.find((p) => p.id === presetId) ?? DATABASE_PRESETS[0];
  return preset.tables.map((t) => ({
    ...t,
    columns: t.columns.map((c) => ({
      ...c,
      references: c.references ? { ...c.references } : undefined,
    })),
    rows: t.rows.map((r) => ({ ...r })),
  }));
}

export default function App() {
  // Theme: Light or Dark (Pure black in dark mode)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('sandboxsql_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('sandboxsql_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // View: Landing Page, Studio Sandbox, or DER Diagrammer
  const [view, setView] = useState<'landing' | 'studio' | 'der'>(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#studio') return 'studio';
      if (window.location.hash === '#der') return 'der';
    }
    return 'landing';
  });

  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === '#studio') {
        setView('studio');
      } else if (window.location.hash === '#der') {
        setView('der');
      } else if (window.location.hash === '#landing' || !window.location.hash) {
        setView('landing');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const navigateToStudio = () => {
    setView('studio');
    window.location.hash = 'studio';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToDer = () => {
    setView('der');
    window.location.hash = 'der';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToLanding = () => {
    setView('landing');
    window.location.hash = 'landing';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Preset and active schema
  const [presetId, setPresetId] = useState<string>('p2_ej1_stock');
  const [tables, setTables] = useState<RelationTable[]>(() => clonePresetTables('p2_ej1_stock'));
  const [selectedTableName, setSelectedTableName] = useState<string>('Articulo');

  // Query and Engine State
  const [language, setLanguage] = useState<QueryLanguage>('RA');
  const [activeQuery, setActiveQuery] = useState<string>(
    "σ(Mes_Ult_Movim = 'AGOSTO')(Articulo)"
  );
  const [result, setResult] = useState<QueryEvaluationResult | null>(null);

  // Results View Tabs
  const [resultTab, setResultTab] = useState<'table' | 'steps' | 'equivalences' | 'inspect' | 'notebook'>(
    'table'
  );

  // Saved Queries (Notebook)
  const [savedQueries, setSavedQueries] = useState<SavedQueryEntry[]>([
    {
      id: 'init-1',
      title: 'Artículos con movimiento en AGOSTO (P2 Ej 1)',
      language: 'RA',
      query: "σ(Mes_Ult_Movim = 'AGOSTO')(Articulo)",
      notes: 'Inciso a) del Práctico Nº 2: Selección en Álgebra Relacional.',
      presetId: 'p2_ej1_stock',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'init-2',
      title: 'Artículos a reponer (P2 Ej 1)',
      language: 'RA',
      query: 'σ(cantidad <= Stock_Min)(Articulo)',
      notes: 'Inciso c) del Práctico Nº 2: Comparación de atributos cantidad y Stock_Min.',
      presetId: 'p2_ej1_stock',
      createdAt: new Date().toISOString(),
    },
  ]);

  // Sidebar interactive states
  const [tableSearch, setTableSearch] = useState<string>('');
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({});

  // Result table interactive states
  const [resultSearch, setResultSearch] = useState<string>('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Feedback states
  const [copiedQuery, setCopiedQuery] = useState(false);

  // Modals & UI Toggles
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isSamplesOpen, setIsSamplesOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const samplesRef = useRef<HTMLDivElement | null>(null);

  const currentPreset = DATABASE_PRESETS.find((p) => p.id === presetId) ?? DATABASE_PRESETS[0];
  const inspectedTable = tables.find((t) => t.name === selectedTableName) ?? tables[0] ?? null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Evaluate initial query on mount
  useEffect(() => {
    const initialRes = evaluateSandboxQuery(activeQuery, language, tables);
    setResult(initialRes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close samples dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (samplesRef.current && !samplesRef.current.contains(e.target as Node)) {
        setIsSamplesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePresetChange = (nextPresetId: string) => {
    const preset = DATABASE_PRESETS.find((p) => p.id === nextPresetId) ?? DATABASE_PRESETS[0];
    const cloned = clonePresetTables(nextPresetId);
    setPresetId(nextPresetId);
    setTables(cloned);
    const firstTable = cloned[0]?.name ?? '';
    setSelectedTableName(firstTable);

    const firstSample = preset.sampleQueries.find((sq) => sq.language === language) ?? preset.sampleQueries[0];
    if (firstSample) {
      setLanguage(firstSample.language);
      setActiveQuery(firstSample.query);
      const res = evaluateSandboxQuery(firstSample.query, firstSample.language, cloned);
      setResult(res);
    }
    showToast(`Base de datos: ${preset.name}`);
  };

  const handleResetDatabase = () => {
    const fresh = clonePresetTables(presetId);
    setTables(fresh);
    if (!fresh.some((t) => t.name === selectedTableName)) {
      setSelectedTableName(fresh[0]?.name ?? '');
    }
    showToast('Datos originales restaurados');
  };

  const handleLanguageChange = (nextLang: QueryLanguage) => {
    setLanguage(nextLang);
    const sample = currentPreset.sampleQueries.find((s) => s.language === nextLang);
    if (sample) {
      setActiveQuery(sample.query);
      const res = evaluateSandboxQuery(sample.query, nextLang, tables);
      setResult(res);
      if (res.mutatedDatabase) {
        setTables(res.mutatedDatabase);
      }
    } else {
      setActiveQuery(LANGUAGE_METADATA[nextLang].placeholder);
    }
  };

  const handleEvaluate = (customQuery?: string, customLang?: QueryLanguage) => {
    const q = customQuery ?? activeQuery;
    const l = customLang ?? language;
    const evalRes = evaluateSandboxQuery(q, l, tables);
    setResult(evalRes);

    if (evalRes.mutatedDatabase) {
      setTables(evalRes.mutatedDatabase);
      if (
        evalRes.resultRelation &&
        evalRes.mutatedDatabase.some((t) => t.name === evalRes.resultRelation?.name)
      ) {
        setSelectedTableName(evalRes.resultRelation.name);
      } else if (!evalRes.mutatedDatabase.some((t) => t.name === selectedTableName)) {
        setSelectedTableName(evalRes.mutatedDatabase[0]?.name ?? '');
      }
    }

    if (resultTab === 'inspect') {
      setResultTab('table');
    }
  };

  const handleInsertText = (snippet: string) => {
    const el = editorRef.current;
    if (!el) {
      setActiveQuery((prev) => `${prev}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? activeQuery.length;
    const end = el.selectionEnd ?? activeQuery.length;
    const next = activeQuery.slice(0, start) + snippet + activeQuery.slice(end);
    setActiveQuery(next);
    setTimeout(() => {
      el.focus();
      const cursor =
        snippet.endsWith('()') && snippet.length > 2
          ? start + snippet.length - 1
          : start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    }, 10);
  };

  const handleQuickExperimentTable = (table: RelationTable) => {
    setSelectedTableName(table.name);
    const firstCols = table.columns.slice(0, Math.min(3, table.columns.length)).map((c) => c.name);
    const firstCol = table.columns[0]?.name ?? 'id';
    let generated = '';

    if (language === 'RA') {
      generated = `π(${firstCols.join(', ')})(${table.name})`;
    } else if (language === 'TRC') {
      generated = `{ ${firstCols.map((c) => `t.${c}`).join(', ')} | ${table.name}(t) }`;
    } else if (language === 'DRC') {
      const allVars = table.columns.map((c) => c.name);
      generated = `{ <${firstCols.join(', ')}> | ${table.name}(${allVars.join(', ')}) }`;
    } else if (language === 'SQL_DML') {
      generated = `SELECT ${firstCols.join(', ')} FROM ${table.name} ORDER BY ${firstCol} ASC;`;
    } else {
      generated = `ALTER TABLE ${table.name} ADD COLUMN observacion VARCHAR DEFAULT 'Verificado';`;
    }

    setActiveQuery(generated);
    handleEvaluate(generated, language);
    setResultTab('table');
  };

  const handleSaveToNotebook = () => {
    if (!activeQuery.trim()) return;
    const currentEval = result ?? evaluateSandboxQuery(activeQuery, language, tables);
    const newEntry: SavedQueryEntry = {
      id: `sq-${Date.now()}`,
      title: `${LANGUAGE_METADATA[language].shortLabel} · ${selectedTableName || currentPreset.name}`,
      language,
      query: activeQuery,
      notes: `Esquema: ${currentPreset.name}`,
      presetId,
      createdAt: new Date().toISOString(),
      resultSummary: currentEval.resultRelation
        ? {
            columns: currentEval.resultRelation.columns.map((c) => c.name),
            rows: currentEval.resultRelation.rows,
            rowCount: currentEval.resultRelation.rows.length,
            message: currentEval.message,
            equivalentTranslations: currentEval.equivalentTranslations,
          }
        : undefined,
    };
    setSavedQueries((prev) => [newEntry, ...prev]);
    showToast('Consulta guardada en cuaderno');
  };

  const handleCopyQuery = () => {
    navigator.clipboard.writeText(activeQuery);
    setCopiedQuery(true);
    setTimeout(() => setCopiedQuery(false), 2000);
    showToast('Consulta copiada al portapapeles');
  };

  const handleClearQuery = () => {
    setActiveQuery('');
    if (editorRef.current) editorRef.current.focus();
  };

  const handleRestoreSampleCode = () => {
    const sample = currentPreset.sampleQueries.find((s) => s.language === language);
    if (sample) {
      setActiveQuery(sample.query);
      handleEvaluate(sample.query, language);
    } else {
      setActiveQuery(LANGUAGE_METADATA[language].placeholder);
    }
    showToast('Ejemplo restaurado');
  };

  const handleQuickDownloadMkd = () => {
    const activeResult = result ?? evaluateSandboxQuery(activeQuery, language, tables);
    const content = generateSingleQueryMkd(
      activeResult,
      currentPreset.name,
      tables,
      `SandboxSQL (${LANGUAGE_METADATA[language].label})`
    );
    downloadMkdFile(content, `sandboxsql-${language.toLowerCase()}.mkd`);
    showToast('Archivo .mkd descargado');
  };

  const handleDownloadNotebookMkd = () => {
    if (savedQueries.length === 0) {
      showToast('El cuaderno está vacío');
      return;
    }
    const content = generateNotebookMkd(savedQueries, currentPreset.name, tables);
    downloadMkdFile(content, `cuaderno-${currentPreset.id}.mkd`);
    showToast('Cuaderno completo descargado en .mkd');
  };

  const handleCopyAsCsv = () => {
    if (!result?.resultRelation || result.resultRelation.rows.length === 0) {
      showToast('No hay datos para copiar');
      return;
    }
    const { columns, rows } = result.resultRelation;
    const header = columns.map((c) => `"${c.name}"`).join(',');
    const body = rows
      .map((r) => columns.map((c) => `"${String(r[c.name] ?? '')}"`).join(','))
      .join('\n');
    navigator.clipboard.writeText(`${header}\n${body}`);
    showToast('Tabla copiada como CSV al portapapeles');
  };

  const handleCopyAsMarkdown = () => {
    if (!result?.resultRelation || result.resultRelation.rows.length === 0) {
      showToast('No hay datos para copiar');
      return;
    }
    const { columns, rows } = result.resultRelation;
    const header = `| ${columns.map((c) => c.name).join(' | ')} |`;
    const separator = `| ${columns.map(() => '---').join(' | ')} |`;
    const body = rows
      .map((r) => `| ${columns.map((c) => String(r[c.name] ?? '')).join(' | ')} |`)
      .join('\n');
    navigator.clipboard.writeText(`${header}\n${separator}\n${body}`);
    showToast('Tabla copiada como Markdown al portapapeles');
  };

  const toggleExpandTable = (name: string) => {
    setExpandedTables((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const langMeta = LANGUAGE_METADATA[language];
  const samplesForCurrentLang = currentPreset.sampleQueries.filter((s) => s.language === language);

  // Filtered tables for left sidebar
  const filteredTables = useMemo(() => {
    if (!tableSearch.trim()) return tables;
    const term = tableSearch.toLowerCase().trim();
    return tables.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        t.columns.some((c) => c.name.toLowerCase().includes(term))
    );
  }, [tables, tableSearch]);

  // Total database tuples
  const totalDbTuples = useMemo(() => {
    return tables.reduce((acc, t) => acc + t.rows.length, 0);
  }, [tables]);

  // Filtered and sorted rows for result table
  const filteredResultRows = useMemo(() => {
    if (!result?.resultRelation) return [];
    let rows = [...result.resultRelation.rows];

    if (resultSearch.trim()) {
      const term = resultSearch.toLowerCase().trim();
      rows = rows.filter((r) =>
        result.resultRelation!.columns.some((c) =>
          String(r[c.name] ?? '').toLowerCase().includes(term)
        )
      );
    }

    if (sortColumn) {
      rows.sort((a, b) => {
        const valA = a[sortColumn];
        const valB = b[sortColumn];
        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }
        const strA = String(valA);
        const strB = String(valB);
        return sortDirection === 'asc'
          ? strA.localeCompare(strB, undefined, { numeric: true })
          : strB.localeCompare(strA, undefined, { numeric: true });
      });
    }

    return rows;
  }, [result?.resultRelation, resultSearch, sortColumn, sortDirection]);

  // Editor line numbers
  const editorLines = useMemo(() => {
    const count = activeQuery.split('\n').length;
    return Math.max(count, 3);
  }, [activeQuery]);

  // VIEW ROUTER: LANDING, STUDIO OR DER DIAGRAMMER
  if (view === 'landing') {
    return (
      <LandingPage
        onOpenStudio={navigateToStudio}
        onOpenDer={navigateToDer}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (view === 'der') {
    return (
      <DerEditor
        onNavigateLanding={navigateToLanding}
        onNavigateSandbox={navigateToStudio}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2EB] dark:bg-[#020617] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-150">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-black px-4 py-2.5 rounded-xl shadow-2xl border border-neutral-700 dark:border-neutral-300 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-sky-400 dark:text-sky-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modern High-End Studio Header */}
      <header className="sticky top-0 z-30 border-b border-[#E2DDD0] dark:border-slate-800 bg-[#FAF8F3]/95 dark:bg-[#020617]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Brand & Home */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={navigateToLanding}
              className="flex items-center gap-2.5 group cursor-pointer"
              title="Volver a la página principal y apuntes teóricos"
            >
              <div className="w-8 h-8 rounded-lg bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 flex items-center justify-center p-1 shadow-xs group-hover:border-sky-500/50 transition">
                <SandboxLogo className="w-full h-full" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm tracking-tight text-neutral-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition">
                  SandboxSQL
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                  <span>En memoria</span>
                </span>
              </div>
            </button>
          </div>

          {/* Segmented Language Switcher (Desktop) */}
          <nav className="hidden md:flex items-center p-1 bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 rounded-xl text-xs gap-1">
            {LANGUAGES.map((l) => {
              const isSelected = language === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleLanguageChange(l.id)}
                  className={`px-3 py-1 rounded-lg transition font-medium flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-black shadow-xs font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  <span>{l.short}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls & Preset Selector */}
          <div className="flex items-center gap-2">
            {/* Database Selector Dropdown */}
            <div className="relative">
              <select
                aria-label="Seleccionar base de datos de actividades prácticas"
                value={presetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="appearance-none pl-2.5 pr-7 py-1.5 rounded-lg bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-sky-500/50 dark:hover:border-sky-500/50 focus:outline-none focus:border-sky-500 cursor-pointer transition max-w-[150px] sm:max-w-[210px] truncate"
              >
                {Array.from(new Set(DATABASE_PRESETS.map((p) => p.category ?? 'General'))).map((category) => (
                  <optgroup
                    key={category}
                    label={category}
                    className="bg-white dark:bg-neutral-950 font-semibold text-neutral-900 dark:text-neutral-100"
                  >
                    {DATABASE_PRESETS.filter((p) => (p.category ?? 'General') === category).map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-white dark:bg-neutral-950 font-normal text-neutral-800 dark:text-neutral-200"
                      >
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>

            {/* DER Diagrammer quick switch */}
            <button
              type="button"
              onClick={navigateToDer}
              title="Abrir Diagramador Entidad-Relación (DER)"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#EFECE3] hover:bg-sky-500/15 dark:bg-[#0b162c] dark:hover:bg-sky-500/20 border border-[#DCD6C7] dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition inline-flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span className="hidden lg:inline">DER</span>
            </button>

            {/* Home / Landing navigation button */}
            <button
              type="button"
              onClick={navigateToLanding}
              title="Volver a la página principal y apuntes"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 text-xs font-medium transition inline-flex items-center gap-1.5"
            >
              <Home className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
              <span className="hidden sm:inline">Inicio</span>
            </button>

            {/* Documentation Modal Toggle */}
            <button
              type="button"
              onClick={() => setIsDocsOpen(true)}
              title="Manual de sintaxis y teoría de operadores"
              className="p-1.5 rounded-lg text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 transition"
            >
              <BookOpen className="w-4 h-4" />
            </button>

            {/* Export .mkd Button */}
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              title="Exportar consultas a Markdown (.mkd)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition"
            >
              <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">.mkd</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="p-1.5 rounded-lg text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-sky-400" /> : <Moon className="w-4 h-4 text-neutral-700" />}
            </button>
          </div>
        </div>

        {/* Mobile Segmented Language Switcher */}
        <div className="md:hidden px-4 pb-2.5 flex items-center overflow-x-auto gap-1 text-xs">
          {LANGUAGES.map((l) => {
            const isSelected = language === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleLanguageChange(l.id)}
                className={`px-2.5 py-1 rounded-md whitespace-nowrap font-medium transition ${
                  isSelected
                    ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-black font-semibold'
                    : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {l.short}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Schema & Tables Explorer Sidebar */}
          <aside className="lg:col-span-3 space-y-3">
            <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl p-3.5 shadow-xs space-y-2.5">
              {/* Active Practical Context */}
              <div className="px-1 pb-2 border-b border-[#E2DDD0] dark:border-slate-800/80">
                <p className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  {currentPreset.category ?? 'Esquema Activo'}
                </p>
                <h2 className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {currentPreset.name}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                  Haz clic en una tabla o columna para insertarla en el editor.
                </p>
              </div>

              {/* Header with table and tuple counts */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                    Tablas ({tables.length})
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
                    · {totalDbTuples} tuplas
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResetDatabase}
                  title="Restaurar datos originales de la base de datos"
                  className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-sky-600 dark:text-neutral-400 dark:hover:text-sky-400 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar</span>
                </button>
              </div>

              {/* Table Search Filter */}
              <div className="relative mb-2.5">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar tabla o atributo..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 text-neutral-800 dark:text-neutral-200 placeholder-neutral-400 focus:outline-none focus:border-sky-500 transition"
                />
                {tableSearch && (
                  <button
                    type="button"
                    onClick={() => setTableSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 text-xs px-1"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Table List */}
              <div className="space-y-1.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-0.5">
                {filteredTables.length === 0 ? (
                  <p className="text-center text-neutral-400 text-xs py-4">
                    No se encontraron tablas que coincidan con "{tableSearch}".
                  </p>
                ) : (
                  filteredTables.map((t) => {
                    const isSelected = t.name === selectedTableName;
                    const isExpanded = !!expandedTables[t.name] || isSelected;

                    return (
                      <div
                        key={t.name}
                        className={`rounded-xl transition border ${
                          isSelected
                            ? 'bg-sky-50/50 dark:bg-neutral-900/80 border-sky-500/40 dark:border-sky-500/50'
                            : 'bg-neutral-50/50 dark:bg-neutral-900/30 border-neutral-200/60 dark:border-neutral-800/60 hover:border-neutral-300 dark:hover:border-neutral-700'
                        }`}
                      >
                        <div className="px-2.5 py-2 flex items-center justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleExpandTable(t.name)}
                            className="p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition"
                            title={isExpanded ? 'Ocultar columnas' : 'Ver columnas'}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTableName(t.name);
                              setResultTab('inspect');
                            }}
                            className="flex items-center gap-2 text-left truncate flex-1 min-w-0"
                            title={`Inspeccionar tabla ${t.name}`}
                          >
                            <Table2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : 'text-neutral-400'
                              }`}
                            />
                            <span className="text-xs font-mono font-medium truncate text-neutral-900 dark:text-neutral-100">
                              {t.name}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-400">
                              ({t.rows.length})
                            </span>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleInsertText(t.name)}
                              title={`Insertar '${t.name}' en editor`}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 transition"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickExperimentTable(t)}
                              title={`Experimentar sobre '${t.name}' en ${langMeta.shortLabel}`}
                              className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-black transition"
                            >
                              Probar
                            </button>
                          </div>
                        </div>

                        {/* Expandable Columns / Attributes */}
                        {isExpanded && (
                          <div className="px-2.5 pb-2.5 pt-1 border-t border-neutral-200/60 dark:border-neutral-800/80 space-y-1">
                            <div className="flex flex-wrap gap-1">
                              {t.columns.map((c) => (
                                <button
                                  key={c.name}
                                  type="button"
                                  onClick={() => handleInsertText(c.name)}
                                  title={`Insertar columna '${c.name}' (${c.type})`}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 text-[10px] font-mono text-neutral-700 dark:text-neutral-300 hover:text-sky-600 dark:hover:text-sky-400 hover:border-sky-500/50 transition group"
                                >
                                  {c.primaryKey && (
                                    <Key className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                                  )}
                                  <span>{c.name}</span>
                                  <span className="text-[9px] text-neutral-400 opacity-70">
                                    {c.type.slice(0, 3)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>

          {/* RIGHT: Studio Query Editor & Results Area */}
          <section className="lg:col-span-9 space-y-4">
            {/* Didactic Learning Guide & Quick Examples Banner */}
            <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl px-4 py-3.5 shadow-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/25">
                    {langMeta.formulaSymbol}
                  </span>
                  <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {langMeta.label}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDocsOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Ver guía de sintaxis</span>
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {langMeta.description}
              </p>

              {samplesForCurrentLang.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[#E8E3D7] dark:border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                    Ejemplos rápidos:
                  </span>
                  {samplesForCurrentLang.slice(0, 4).map((sq) => (
                    <button
                      key={sq.id}
                      type="button"
                      onClick={() => {
                        setActiveQuery(sq.query);
                        handleEvaluate(sq.query, language);
                        setResultTab('table');
                      }}
                      title={sq.query}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFECE3] hover:bg-sky-500/15 dark:bg-[#0b162c] dark:hover:bg-sky-500/20 border border-[#DCD6C7] dark:border-slate-800 hover:border-sky-400/60 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition max-w-[230px] truncate"
                    >
                      <Play className="w-2.5 h-2.5 fill-current text-sky-600 dark:text-sky-400 shrink-0" />
                      <span className="truncate">{sq.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Elevated Code Editor Card */}
            <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl p-4 shadow-xs space-y-3">
              {/* Editor Top Bar: Symbols, Utilities & Examples */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-150 dark:border-neutral-850 pb-2.5">
                {/* Horizontal Symbols Chips */}
                <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mr-1 shrink-0">
                    Operadores:
                  </span>
                  {langMeta.quickSymbols.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleInsertText(s.insert)}
                      title={s.title}
                      className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-900 hover:bg-sky-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:text-sky-600 dark:hover:text-sky-400 hover:border-sky-500/40 border border-transparent font-mono text-xs font-semibold shrink-0 transition"
                    >
                      {s.symbol}
                    </button>
                  ))}
                </div>

                {/* Right Utilities & Samples Dropdown */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Copy Query */}
                  <button
                    type="button"
                    onClick={handleCopyQuery}
                    title="Copiar consulta al portapapeles"
                    className="p-1 rounded-md text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-800 transition"
                  >
                    {copiedQuery ? (
                      <Check className="w-3.5 h-3.5 text-sky-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {/* Clear Query */}
                  <button
                    type="button"
                    onClick={handleClearQuery}
                    title="Limpiar editor"
                    className="p-1 rounded-md text-neutral-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-800 transition"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                  </button>

                  {/* Reset to Preset Sample */}
                  <button
                    type="button"
                    onClick={handleRestoreSampleCode}
                    title="Restaurar consulta de ejemplo"
                    className="p-1 rounded-md text-neutral-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-800 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  {/* Examples dropdown */}
                  {samplesForCurrentLang.length > 0 && (
                    <div className="relative" ref={samplesRef}>
                      <button
                        type="button"
                        onClick={() => setIsSamplesOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition"
                      >
                        <Sparkles className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                        <span>Ejemplos</span>
                        <ChevronDown className="w-3 h-3 text-neutral-400" />
                      </button>

                      {isSamplesOpen && (
                        <div className="absolute right-0 top-full mt-1.5 w-80 bg-[#FAF8F3] dark:bg-[#071022] border border-[#DDD7C8] dark:border-slate-800 rounded-xl shadow-2xl z-40 p-1.5 space-y-1">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-100 dark:border-neutral-850">
                            Consultas de Ejemplo ({langMeta.shortLabel})
                          </div>
                          {samplesForCurrentLang.map((sq) => (
                            <button
                              key={sq.id}
                              type="button"
                              onClick={() => {
                                setActiveQuery(sq.query);
                                handleEvaluate(sq.query, language);
                                setIsSamplesOpen(false);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-sky-50/60 dark:hover:bg-neutral-900 text-xs text-neutral-700 dark:text-neutral-300 transition"
                            >
                              <p className="font-semibold text-neutral-900 dark:text-white">
                                {sq.title}
                              </p>
                              <p className="font-mono text-[10px] text-sky-600 dark:text-sky-400 truncate mt-0.5">
                                {sq.query}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Code Textarea with Line Numbers Gutter */}
              <div className="flex border border-[#DCD6C7] dark:border-slate-800 rounded-xl overflow-hidden bg-[#F2EFE7] dark:bg-[#020617] focus-within:border-sky-500 dark:focus-within:border-sky-400 focus-within:ring-1 focus-within:ring-sky-500/25 transition">
                {/* Line numbers gutter */}
                <div
                  aria-hidden="true"
                  className="py-3 px-2 bg-[#E9E4D8] dark:bg-[#081226] select-none text-right font-mono text-xs text-slate-500 dark:text-slate-600 border-r border-[#DCD6C7] dark:border-slate-800 shrink-0 min-w-[2.25rem] leading-relaxed"
                >
                  {Array.from({ length: editorLines }).map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>

                {/* Editor Textarea */}
                <textarea
                  ref={editorRef}
                  rows={editorLines}
                  value={activeQuery}
                  onChange={(e) => setActiveQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleEvaluate();
                    } else if (e.key === 'Tab') {
                      e.preventDefault();
                      const start = e.currentTarget.selectionStart;
                      const end = e.currentTarget.selectionEnd;
                      const val = e.currentTarget.value;
                      const next = val.substring(0, start) + '  ' + val.substring(end);
                      setActiveQuery(next);
                      setTimeout(() => {
                        if (editorRef.current) {
                          editorRef.current.selectionStart = editorRef.current.selectionEnd = start + 2;
                        }
                      }, 0);
                    }
                  }}
                  placeholder={langMeta.placeholder}
                  className="w-full bg-transparent p-3 font-mono text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-600 leading-relaxed resize-y focus:outline-none"
                />
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
                    Ctrl + Enter para evaluar
                  </span>
                  <span className="text-neutral-300 dark:text-neutral-700">·</span>
                  <span className="text-[11px] text-neutral-400 font-mono">
                    Tab para sangría
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveToNotebook}
                    title="Guardar consulta en cuaderno de apuntes"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-700 dark:text-neutral-300 text-xs font-medium transition"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Guardar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEvaluate()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-black text-xs font-bold shadow-md shadow-sky-500/20 transition transform active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Evaluar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Results & Inspection Section */}
            <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl overflow-hidden shadow-xs">
              {/* Tab Header */}
              <div className="px-4 py-2 border-b border-[#E2DDD0] dark:border-slate-800 bg-[#EFECE3]/80 dark:bg-[#040c1c] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setResultTab('table')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      resultTab === 'table'
                        ? 'bg-white dark:bg-neutral-900 text-sky-600 dark:text-sky-400 shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    Resultado {result?.resultRelation ? `(${result.resultRelation.rows.length})` : ''}
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('steps')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      resultTab === 'steps'
                        ? 'bg-white dark:bg-neutral-900 text-sky-600 dark:text-sky-400 shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    Traza ({result?.steps.length ?? 0})
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('equivalences')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      resultTab === 'equivalences'
                        ? 'bg-white dark:bg-neutral-900 text-sky-600 dark:text-sky-400 shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    Equivalencias
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('inspect')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      resultTab === 'inspect'
                        ? 'bg-white dark:bg-neutral-900 text-sky-600 dark:text-sky-400 shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    Tabla: {inspectedTable?.name ?? '—'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('notebook')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      resultTab === 'notebook'
                        ? 'bg-white dark:bg-neutral-900 text-sky-600 dark:text-sky-400 shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    Cuaderno ({savedQueries.length})
                  </button>
                </div>

                {result && (
                  <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                    <span
                      className={
                        result.success
                          ? 'text-sky-600 dark:text-sky-400 font-sans font-semibold'
                          : 'text-rose-600 dark:text-rose-400 font-sans font-semibold'
                      }
                    >
                      {result.success ? '✓ Éxito' : '✗ Error'}
                    </span>
                    <span>·</span>
                    <span>{result.executionTimeMs} ms</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={handleQuickDownloadMkd}
                      title="Descargar esta consulta en .mkd"
                      className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-sans transition"
                    >
                      <Download className="w-3 h-3" />
                      <span>.mkd</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Tab Body */}
              <div className="p-4 text-xs">
                {/* 1. Results Table Tab */}
                {resultTab === 'table' && (
                  <div className="space-y-3">
                    {!result ? (
                      <p className="text-neutral-400 py-8 text-center font-sans">
                        Evalúa una expresión para visualizar la relación resultante.
                      </p>
                    ) : !result.success && result.error ? (
                      <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-xl p-4 space-y-2">
                        <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-xs">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{result.error.title}</span>
                        </div>
                        <p className="font-mono text-neutral-800 dark:text-neutral-200 leading-relaxed text-[11px]">
                          {result.error.detail}
                        </p>
                        {result.error.hint && (
                          <p className="text-neutral-600 dark:text-neutral-400 text-[11px] pt-1.5 border-t border-rose-100 dark:border-rose-900/40">
                            <strong>Sugerencia:</strong> {result.error.hint}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Results Toolbar: Filter + Copy CSV / Markdown */}
                        {result.resultRelation && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                            {/* In-results Search */}
                            <div className="relative">
                              <Search className="w-3 h-3 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="text"
                                placeholder="Filtrar tuplas en resultado..."
                                value={resultSearch}
                                onChange={(e) => setResultSearch(e.target.value)}
                                className="pl-7 pr-6 py-1 text-xs rounded-lg bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:border-sky-500 w-48 sm:w-56 transition"
                              />
                              {resultSearch && (
                                <button
                                  type="button"
                                  onClick={() => setResultSearch('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 text-xs px-0.5"
                                >
                                  ×
                                </button>
                              )}
                            </div>

                            {/* Export / Copy Options */}
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleCopyAsCsv}
                                title="Copiar resultados como CSV"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 text-[11px] font-medium transition"
                              >
                                <Copy className="w-3 h-3" />
                                <span>CSV</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleCopyAsMarkdown}
                                title="Copiar resultados como tabla Markdown"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 text-[11px] font-medium transition"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Markdown</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {result.message && (
                          <p className="text-neutral-600 dark:text-neutral-400 text-[11px]">
                            {result.message}
                          </p>
                        )}

                        {/* Interactive Table with Column Sorting */}
                        {result.resultRelation && (
                          <div className="overflow-x-auto border border-neutral-200 dark:border-neutral-800 rounded-xl">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-[#EFECE3] dark:bg-[#040c1c] border-b border-[#E2DDD0] dark:border-slate-800 text-neutral-600 dark:text-neutral-400 font-mono">
                                  <th className="px-3 py-2 text-neutral-400 dark:text-neutral-600 w-10">
                                    #
                                  </th>
                                  {result.resultRelation.columns.map((c) => (
                                    <th
                                      key={c.name}
                                      onClick={() => {
                                        if (sortColumn === c.name) {
                                          if (sortDirection === 'asc') setSortDirection('desc');
                                          else {
                                            setSortColumn(null);
                                            setSortDirection('asc');
                                          }
                                        } else {
                                          setSortColumn(c.name);
                                          setSortDirection('asc');
                                        }
                                      }}
                                      className="px-3.5 py-2 font-medium whitespace-nowrap cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-900 transition select-none group"
                                      title={`Ordenar por ${c.name}`}
                                    >
                                      <div className="flex items-center gap-1.5">
                                        <span>{c.name}</span>
                                        <span className="text-[10px] text-neutral-400 font-normal">
                                          ({c.type})
                                        </span>
                                        <span className="text-neutral-400 group-hover:text-sky-500 transition">
                                          {sortColumn === c.name ? (
                                            sortDirection === 'asc' ? (
                                              <ArrowUp className="w-3 h-3 text-sky-500" />
                                            ) : (
                                              <ArrowDown className="w-3 h-3 text-sky-500" />
                                            )
                                          ) : (
                                            <ArrowUpDown className="w-2.5 h-2.5 opacity-40 group-hover:opacity-100" />
                                          )}
                                        </span>
                                      </div>
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-neutral-150 dark:divide-neutral-850 font-mono text-neutral-800 dark:text-neutral-200">
                                {filteredResultRows.length === 0 ? (
                                  <tr>
                                    <td
                                      colSpan={result.resultRelation.columns.length + 1}
                                      className="px-4 py-8 text-center text-neutral-400 font-sans"
                                    >
                                      {resultSearch
                                        ? `No hay tuplas que coincidan con "${resultSearch}".`
                                        : 'Conjunto vacío (0 tuplas devueltas).'}
                                    </td>
                                  </tr>
                                ) : (
                                  filteredResultRows.map((row, rIdx) => (
                                    <tr
                                      key={rIdx}
                                      className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition"
                                    >
                                      <td className="px-3 py-2 text-neutral-400 dark:text-neutral-600">
                                        {rIdx + 1}
                                      </td>
                                      {result.resultRelation!.columns.map((c) => {
                                        const val = row[c.name];
                                        return (
                                          <td key={c.name} className="px-3.5 py-2 whitespace-nowrap">
                                            {val === null || val === undefined ? (
                                              <span className="text-neutral-400 italic">NULL</span>
                                            ) : typeof val === 'boolean' ? (
                                              <span
                                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                  val
                                                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                                                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                                                }`}
                                              >
                                                {String(val)}
                                              </span>
                                            ) : (
                                              String(val)
                                            )}
                                          </td>
                                        );
                                      })}
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Execution Steps Tab */}
                {resultTab === 'steps' && (
                  <div className="space-y-2.5">
                    {!result || result.steps.length === 0 ? (
                      <p className="text-neutral-400 text-center py-8">
                        No hay pasos de traza registrados para la consulta actual.
                      </p>
                    ) : (
                      result.steps.map((step, idx) => (
                        <div
                          key={step.id}
                          className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-3.5 text-xs space-y-1.5 hover:border-sky-500/30 transition"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300 text-[10px] font-bold flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span className="font-bold text-neutral-900 dark:text-white">
                                {step.operation}
                              </span>
                              <code className="text-[11px] font-mono text-sky-600 dark:text-sky-400 bg-white dark:bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-800">
                                {step.expression}
                              </code>
                            </div>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-900 text-neutral-500">
                              {step.rowCount} tuplas
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 pl-7">
                            {step.description}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* 3. Equivalences Tab */}
                {resultTab === 'equivalences' && (
                  <div className="space-y-4">
                    {result?.equivalentTranslations ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {[
                          {
                            key: 'RA' as QueryLanguage,
                            label: 'Álgebra Relacional (RA)',
                            val: result.equivalentTranslations.ra,
                          },
                          {
                            key: 'TRC' as QueryLanguage,
                            label: 'Cálculo de Tuplas (TRC)',
                            val: result.equivalentTranslations.trc,
                          },
                          {
                            key: 'DRC' as QueryLanguage,
                            label: 'Cálculo de Dominios (DRC)',
                            val: result.equivalentTranslations.drc,
                          },
                          {
                            key: 'SQL_DML' as QueryLanguage,
                            label: 'SQL DML Equivalente',
                            val: result.equivalentTranslations.sql,
                          },
                        ].map((item) => (
                          <div
                            key={item.key}
                            className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-3.5 space-y-2 flex flex-col justify-between"
                          >
                            <div className="space-y-1.5">
                              <span className="font-bold text-sky-600 dark:text-sky-400 text-xs">
                                {item.label}
                              </span>
                              <pre className="font-mono text-neutral-800 dark:text-neutral-200 bg-white dark:bg-neutral-950 p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 overflow-x-auto text-[11px] leading-relaxed">
                                {item.val ?? 'N/A'}
                              </pre>
                            </div>
                            {item.val && (
                              <button
                                type="button"
                                onClick={() => {
                                  setLanguage(item.key);
                                  setActiveQuery(item.val!);
                                  handleEvaluate(item.val!, item.key);
                                  setResultTab('table');
                                  showToast(`Cargada versión en ${item.label}`);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-[11px] font-semibold transition self-start"
                              >
                                <Play className="w-3 h-3 fill-current text-sky-600 dark:text-sky-400" />
                                <span>Cargar en editor y probar</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-neutral-400 text-center py-8">
                        Evalúa una consulta para ver las traducciones formales automáticas de Codd.
                      </p>
                    )}
                  </div>
                )}

                {/* 4. Table Inspector Tab */}
                {resultTab === 'inspect' && inspectedTable && (
                  <div className="space-y-3.5">
                    {/* Table switcher selector pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {tables.map((tbl) => (
                        <button
                          key={tbl.name}
                          type="button"
                          onClick={() => setSelectedTableName(tbl.name)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-mono transition ${
                            tbl.name === inspectedTable.name
                              ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-black font-semibold'
                              : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                          }`}
                        >
                          {tbl.name} ({tbl.rows.length})
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-neutral-900 dark:text-white font-mono text-sm">
                          {inspectedTable.name}
                        </span>
                        <span className="text-neutral-400 text-xs ml-2">
                          ({inspectedTable.rows.length} tuplas · {inspectedTable.columns.length} columnas)
                        </span>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {inspectedTable.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickExperimentTable(inspectedTable)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-black text-xs font-semibold transition"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Experimentar</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-neutral-200 dark:border-neutral-800 rounded-xl">
                      <table className="w-full text-left border-collapse font-mono text-xs">
                        <thead>
                          <tr className="bg-[#EFECE3] dark:bg-[#040c1c] border-b border-[#E2DDD0] dark:border-slate-800 text-neutral-600 dark:text-neutral-400">
                            {inspectedTable.columns.map((c) => (
                              <th key={c.name} className="px-3.5 py-2 font-medium whitespace-nowrap">
                                <div className="flex items-center gap-1">
                                  {c.primaryKey && <Key className="w-2.5 h-2.5 text-amber-500" />}
                                  <span>{c.name}</span>
                                  <span className="text-[10px] text-neutral-400 font-normal">
                                    ({c.type})
                                  </span>
                                </div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-150 dark:divide-neutral-850 text-neutral-800 dark:text-neutral-200">
                          {inspectedTable.rows.map((row, idx) => (
                            <tr
                              key={idx}
                              className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition"
                            >
                              {inspectedTable.columns.map((c) => (
                                <td key={c.name} className="px-3.5 py-2 whitespace-nowrap">
                                  {row[c.name] === null || row[c.name] === undefined ? (
                                    <span className="text-neutral-400 italic">NULL</span>
                                  ) : typeof row[c.name] === 'boolean' ? (
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                        row[c.name]
                                          ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                                      }`}
                                    >
                                      {String(row[c.name])}
                                    </span>
                                  ) : (
                                    String(row[c.name])
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. Notebook Tab */}
                {resultTab === 'notebook' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                      <div>
                        <h4 className="font-bold text-sm text-neutral-900 dark:text-white">
                          Cuaderno de Consultas Guardadas
                        </h4>
                        <p className="text-neutral-500 text-[11px]">
                          {savedQueries.length} consultas almacenadas en la sesión actual.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadNotebookMkd}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition"
                      >
                        <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        <span>Exportar Cuaderno (.mkd)</span>
                      </button>
                    </div>

                    {savedQueries.length === 0 ? (
                      <p className="text-neutral-400 text-center py-8">
                        No tienes consultas guardadas aún. Utiliza el botón "Guardar" en el editor.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {savedQueries.map((item) => (
                          <div
                            key={item.id}
                            className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-sky-500/40 transition"
                          >
                            <div className="space-y-1 flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-sky-500/15 text-sky-600 dark:text-sky-400">
                                  {item.language}
                                </span>
                                <h5 className="font-semibold text-xs text-neutral-900 dark:text-white truncate">
                                  {item.title}
                                </h5>
                                <span className="text-[10px] text-neutral-400 font-mono">
                                  {new Date(item.createdAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="font-mono text-sky-600 dark:text-sky-400 text-[11px] truncate">
                                {item.query}
                              </p>
                              {item.notes && (
                                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                  {item.notes}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setLanguage(item.language);
                                  setActiveQuery(item.query);
                                  handleEvaluate(item.query, item.language);
                                  setResultTab('table');
                                  showToast('Consulta cargada en editor');
                                }}
                                className="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-black text-xs font-semibold transition"
                              >
                                Cargar
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setSavedQueries((prev) => prev.filter((q) => q.id !== item.id))
                                }
                                title="Eliminar del cuaderno"
                                className="p-1 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#E2DDD0] dark:border-slate-800 py-3 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-3">
        <span>SandboxSQL · Sandbox Relacional · Licencia MIT</span>
        <span>·</span>
        <button
          type="button"
          onClick={navigateToLanding}
          className="text-sky-600 dark:text-sky-400 hover:underline font-semibold"
        >
          Ver Landing Page y Teoría
        </button>
      </footer>

      {/* Export .mkd Modal */}
      <MkdExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        currentResult={result}
        savedQueries={savedQueries}
        presetName={currentPreset.name}
        tables={tables}
      />

      {/* Documentation Modal */}
      {isDocsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2DDD0] dark:border-slate-800 bg-[#EFECE3]/80 dark:bg-[#040c1c]">
              <div className="flex items-center gap-2">
                <SandboxLogo className="w-5 h-5 text-neutral-900 dark:text-white" />
                <h3 className="font-semibold text-sm text-neutral-900 dark:text-white">
                  Documentación y Sintaxis SandboxSQL
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDocsOpen(false)}
                className="px-2.5 py-1 rounded-md text-xs font-medium text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition"
              >
                Cerrar
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              <DocumentationView
                onTryExample={(lang, q, targetPreset) => {
                  if (targetPreset && targetPreset !== presetId) {
                    const fresh = clonePresetTables(targetPreset);
                    setPresetId(targetPreset);
                    setTables(fresh);
                    setLanguage(lang);
                    setActiveQuery(q);
                    setResult(evaluateSandboxQuery(q, lang, fresh));
                  } else {
                    setLanguage(lang);
                    setActiveQuery(q);
                    handleEvaluate(q, lang);
                  }
                  setIsDocsOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
