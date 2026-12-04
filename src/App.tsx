import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Key,
  Layers,
  Moon,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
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
import {
  DER_ROUTE_PATH,
  getRouteByLanguage,
  LANDING_ROUTE_PATH,
  QUERY_SECTION_ROUTES,
  resolveLocationRoute,
} from './utils/routes.ts';
import type { AppView } from './utils/routes.ts';
import type {
  QueryEvaluationResult,
  QueryLanguage,
  RelationTable,
  SavedQueryEntry,
} from './types/database.ts';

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

function getDefaultQueryForLanguage(presetId: string, lang: QueryLanguage): string {
  const preset = DATABASE_PRESETS.find((p) => p.id === presetId) ?? DATABASE_PRESETS[0];
  const sample = preset.sampleQueries.find((s) => s.language === lang);
  return sample ? sample.query : LANGUAGE_METADATA[lang].placeholder;
}

export default function App() {
  // Theme: Light (warm beige) or Dark (potent midnight blue)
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

  // Initial URL route resolution
  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') return { view: 'landing' as AppView, language: 'RA' as QueryLanguage };
    const resolved = resolveLocationRoute(window.location.pathname, window.location.hash);
    return {
      view: resolved.view,
      language: resolved.language ?? ('RA' as QueryLanguage),
    };
  }, []);

  const [view, setView] = useState<AppView>(initialRoute.view);
  const [presetId, setPresetId] = useState<string>('p2_ej1_stock');
  const [tables, setTables] = useState<RelationTable[]>(() => clonePresetTables('p2_ej1_stock'));
  const [selectedTableName, setSelectedTableName] = useState<string>('Articulo');

  // Query & Engine state
  const [language, setLanguage] = useState<QueryLanguage>(initialRoute.language);
  const [activeQuery, setActiveQuery] = useState<string>(() =>
    getDefaultQueryForLanguage('p2_ej1_stock', initialRoute.language)
  );
  const [result, setResult] = useState<QueryEvaluationResult | null>(null);

  // Results tabs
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

  // UI helper states
  const [tableSearch, setTableSearch] = useState<string>('');
  const [collapsedTables, setCollapsedTables] = useState<Record<string, boolean>>({});
  const [resultSearch, setResultSearch] = useState<string>('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [copiedQuery, setCopiedQuery] = useState(false);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isSamplesOpen, setIsSamplesOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const samplesRef = useRef<HTMLDivElement | null>(null);
  const tablesRef = useRef(tables);
  const presetIdRef = useRef(presetId);
  tablesRef.current = tables;
  presetIdRef.current = presetId;

  const currentPreset = DATABASE_PRESETS.find((p) => p.id === presetId) ?? DATABASE_PRESETS[0];
  const inspectedTable = tables.find((t) => t.name === selectedTableName) ?? tables[0] ?? null;
  const activeRouteMeta = getRouteByLanguage(language);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Sync browser document title with active route
  useEffect(() => {
    if (view === 'landing') {
      document.title = 'SandboxSQL — Relational Studio';
    } else if (view === 'der') {
      document.title = 'SandboxSQL — Diagramador DER';
    } else {
      document.title = `SandboxSQL — ${activeRouteMeta.title}`;
    }
  }, [view, activeRouteMeta.title]);

  // Switch active query language + load matching sample + evaluate
  const activateQueryLanguage = useCallback((nextLang: QueryLanguage) => {
    const preset = DATABASE_PRESETS.find((p) => p.id === presetIdRef.current) ?? DATABASE_PRESETS[0];
    const sample = preset.sampleQueries.find((s) => s.language === nextLang);
    setLanguage(nextLang);
    if (sample) {
      setActiveQuery(sample.query);
      const res = evaluateSandboxQuery(sample.query, nextLang, tablesRef.current);
      setResult(res);
      if (res.mutatedDatabase) {
        setTables(res.mutatedDatabase);
      }
    } else {
      const placeholder = LANGUAGE_METADATA[nextLang].placeholder;
      setActiveQuery(placeholder);
      setResult(null);
    }
    setResultTab('table');
    setResultSearch('');
    setSortColumn(null);
  }, []);

  // Push-state URL navigators
  const pushUrl = (path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  };

  const navigateToQuerySection = useCallback(
    (nextLang: QueryLanguage = 'RA') => {
      const route = getRouteByLanguage(nextLang);
      setView('studio');
      pushUrl(route.path);
      activateQueryLanguage(nextLang);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activateQueryLanguage]
  );

  const navigateToDer = useCallback(() => {
    setView('der');
    pushUrl(DER_ROUTE_PATH);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToLanding = useCallback(() => {
    setView('landing');
    pushUrl(LANDING_ROUTE_PATH);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Listen to browser Back / Forward buttons (popstate) & hashchange
  useEffect(() => {
    const syncFromBrowserLocation = () => {
      const resolved = resolveLocationRoute(window.location.pathname, window.location.hash);
      setView(resolved.view);
      if (resolved.view === 'studio' && resolved.language) {
        activateQueryLanguage(resolved.language);
      }
    };
    window.addEventListener('popstate', syncFromBrowserLocation);
    window.addEventListener('hashchange', syncFromBrowserLocation);
    return () => {
      window.removeEventListener('popstate', syncFromBrowserLocation);
      window.removeEventListener('hashchange', syncFromBrowserLocation);
    };
  }, [activateQueryLanguage]);

  // Evaluate initial query on mount
  useEffect(() => {
    const initialRes = evaluateSandboxQuery(activeQuery, language, tables);
    setResult(initialRes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close examples dropdown on outside click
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
    setSelectedTableName(cloned[0]?.name ?? '');

    const matchingSample = preset.sampleQueries.find((sq) => sq.language === language);
    if (matchingSample) {
      setActiveQuery(matchingSample.query);
      const res = evaluateSandboxQuery(matchingSample.query, language, cloned);
      setResult(res);
    } else {
      setActiveQuery(LANGUAGE_METADATA[language].placeholder);
      setResult(null);
    }
    showToast(`Base de datos: ${preset.name}`);
  };

  const handleResetDatabase = () => {
    const fresh = clonePresetTables(presetId);
    setTables(fresh);
    if (!fresh.some((t) => t.name === selectedTableName)) {
      setSelectedTableName(fresh[0]?.name ?? '');
    }
    showToast('Esquema y tuplas restaurados');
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
      generated = `{ ${firstCols.map((c) => `t[${c}]`).join(', ')} | t ∈ ${table.name} }`;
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
    showToast('Consulta copiada');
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
    showToast('Cuaderno descargado en .mkd');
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
    showToast('Tabla copiada como CSV');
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
    showToast('Tabla copiada como Markdown');
  };

  const langMeta = LANGUAGE_METADATA[language];
  const samplesForCurrentLang = currentPreset.sampleQueries.filter((s) => s.language === language);

  const filteredTables = useMemo(() => {
    if (!tableSearch.trim()) return tables;
    const term = tableSearch.toLowerCase().trim();
    return tables.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        t.columns.some((c) => c.name.toLowerCase().includes(term))
    );
  }, [tables, tableSearch]);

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

  const editorLines = useMemo(() => {
    const count = activeQuery.split('\n').length;
    return Math.max(count, 3);
  }, [activeQuery]);

  // VIEW ROUTER: LANDING, DER DIAGRAMMER OR 5-URL QUERY STUDIO
  if (view === 'landing') {
    return (
      <LandingPage
        onOpenStudio={navigateToQuerySection}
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
        onNavigateSandbox={() => navigateToQuerySection(language)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8] dark:bg-[#070D1F] text-[#191B23] dark:text-[#E1E7F5] font-sans antialiased transition-colors duration-150 selection:bg-[#2563EB] selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-[#191B23] dark:bg-[#2563EB] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-[#323644] dark:border-[#60A5FA]/40 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#4EDEA3] dark:text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Minimal Studio Header (sandboxsql_consultas.html layout) */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0] dark:bg-[#070D1F] border-b border-[#D8D0BE] dark:border-[#1E335C]">
        {/* Row 1: Brand, Preset Selector & Top Actions */}
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <a
              href={LANDING_ROUTE_PATH}
              onClick={(e) => {
                e.preventDefault();
                navigateToLanding();
              }}
              className="flex items-center gap-2.5 group shrink-0"
              title="Volver al inicio"
            >
              <div className="w-9 h-9 rounded-lg bg-[#EDE8DC] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] flex items-center justify-center p-1 group-hover:border-[#2563EB] dark:group-hover:border-[#60A5FA] transition-colors">
                <SandboxLogo className="w-full h-full" />
              </div>
              <span className="font-display font-bold text-base text-[#191B23] dark:text-[#EEF2FF] group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                SandboxSQL
              </span>
            </a>

            <span className="w-px h-5 bg-[#D8D0BE] dark:bg-[#1E335C] hidden sm:inline-block" aria-hidden="true" />

            {/* Database Preset Dropdown */}
            <div className="relative min-w-0">
              <select
                aria-label="Seleccionar base de datos de actividades prácticas"
                value={presetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-[#EDE8DC] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-xs font-medium text-[#191B23] dark:text-[#E8EEFF] focus:outline-none focus:border-[#2563EB] cursor-pointer transition-colors max-w-[170px] sm:max-w-[260px] truncate"
              >
                {Array.from(new Set(DATABASE_PRESETS.map((p) => p.category ?? 'General'))).map((category) => (
                  <optgroup
                    key={category}
                    label={category}
                    className="bg-[#FAF7F0] dark:bg-[#0C152B] font-semibold text-[#191B23] dark:text-[#E8EEFF]"
                  >
                    {DATABASE_PRESETS.filter((p) => (p.category ?? 'General') === category).map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-[#FAF7F0] dark:bg-[#0C152B] font-normal text-[#191B23] dark:text-[#E8EEFF]"
                      >
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#7E96C4] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Export .mkd Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              title="Exportar consultas a Markdown (.mkd)"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#111E3C] dark:hover:bg-[#182B54] border border-[#D8D0BE] dark:border-[#243B6B] text-xs font-medium text-[#191B23] dark:text-[#E8EEFF] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
              <span>.mkd</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Cambiar a modo claro beige' : 'Cambiar a modo oscuro azul'}
              className="p-2 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#111E3C] dark:hover:bg-[#182B54] border border-[#D8D0BE] dark:border-[#243B6B] text-[#434655] dark:text-[#93C5FD] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Diagramas DER Button */}
            <a
              href={DER_ROUTE_PATH}
              onClick={(e) => {
                e.preventDefault();
                navigateToDer();
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#111E3C] dark:hover:bg-[#182B54] text-[#191B23] dark:text-[#E8EEFF] border border-[#D8D0BE] dark:border-[#243B6B] hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors text-xs font-semibold whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
              <span className="hidden sm:inline">Diagramas DER</span>
              <span className="sm:hidden">DER</span>
            </a>
          </div>
        </div>

        {/* Row 2: 5 Dedicated URL Query Sections Bar */}
        <div className="px-4 sm:px-6 py-2 bg-[#EDE8DC] dark:bg-[#0C152B] border-t border-[#D8D0BE] dark:border-[#1E335C] flex items-center justify-between gap-4 overflow-x-auto">
          <nav
            role="tablist"
            aria-label="Secciones de consultas por paradigma"
            className="inline-flex items-center gap-1.5"
          >
            {QUERY_SECTION_ROUTES.map((route) => {
              const isSelected = language === route.language;
              return (
                <a
                  key={route.language}
                  href={route.path}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToQuerySection(route.language);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#2563EB] text-white font-semibold shadow-xs shadow-blue-600/25'
                      : 'text-[#434655] dark:text-[#A9BCE0] hover:text-[#191B23] dark:hover:text-[#EEF2FF] hover:bg-[#E2DBCC] dark:hover:bg-[#182B54]'
                  }`}
                >
                  {route.navLabel}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setIsDocsOpen(true)}
            className="inline-flex items-center gap-1.5 text-[#434655] dark:text-[#A9BCE0] hover:text-[#2563EB] dark:hover:text-[#60A5FA] text-[13px] font-medium shrink-0 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span className="whitespace-nowrap">Sintaxis</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace (Edge-to-edge like sandboxsql_consultas.html) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Schema Explorer */}
        <aside className="lg:col-span-3 bg-[#EDE8DC] dark:bg-[#0C152B] border-b lg:border-b-0 lg:border-r border-[#D8D0BE] dark:border-[#1E335C] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#7E96C4]">
              Esquema · {tables.length} {tables.length === 1 ? 'tabla' : 'tablas'}
            </span>
            <button
              type="button"
              onClick={handleResetDatabase}
              className="text-xs font-semibold text-[#434655] dark:text-[#A9BCE0] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              Restaurar
            </button>
          </div>

          {/* Compact Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#7E96C4] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar tabla o atributo..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#FAF7F0] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] text-xs text-[#191B23] dark:text-[#E8EEFF] placeholder-[#6B7280] dark:placeholder-[#7E96C4] focus:outline-none focus:border-[#2563EB]"
            />
            {tableSearch && (
              <button
                type="button"
                onClick={() => setTableSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#191B23] dark:hover:text-white text-xs"
              >
                ×
              </button>
            )}
          </div>

          {/* Tables List */}
          <div className="space-y-3 lg:max-h-[calc(100vh-220px)] overflow-y-auto pr-0.5">
            {filteredTables.length === 0 ? (
              <p className="text-center text-xs text-[#6B7280] dark:text-[#7E96C4] py-4">
                Sin coincidencias para "{tableSearch}".
              </p>
            ) : (
              filteredTables.map((t) => {
                const isCollapsed = !!collapsedTables[t.name];
                const isSelected = t.name === selectedTableName;
                return (
                  <div
                    key={t.name}
                    className={`rounded-xl bg-[#FAF7F0] dark:bg-[#111E3C] border overflow-hidden transition-colors ${
                      isSelected
                        ? 'border-[#2563EB] dark:border-[#60A5FA]'
                        : 'border-[#D8D0BE] dark:border-[#243B6B]'
                    }`}
                  >
                    <div className="px-3.5 py-2.5 bg-[#E6DFD0]/70 dark:bg-[#182B54] border-b border-[#D8D0BE] dark:border-[#243B6B] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedTables((prev) => ({ ...prev, [t.name]: !prev[t.name] }))
                        }
                        className="flex items-center gap-1.5 min-w-0 text-left flex-1"
                        title="Expandir / contraer atributos"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#7E96C4] shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#7E96C4] shrink-0" />
                        )}
                        <span className="font-display font-bold text-sm text-[#191B23] dark:text-[#EEF2FF] truncate">
                          {t.name}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTableName(t.name);
                            setResultTab('inspect');
                          }}
                          title={`Ver tuplas de ${t.name}`}
                          className="font-mono text-[11px] text-[#6B7280] dark:text-[#93C5FD] hover:underline"
                        >
                          {t.rows.length} tuplas
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickExperimentTable(t)}
                          title={`Probar sobre ${t.name}`}
                          className="px-2 py-0.5 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] font-semibold transition-colors"
                        >
                          Probar
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <ul className="divide-y divide-[#D8D0BE]/70 dark:divide-[#1E335C]">
                        {t.columns.map((c) => (
                          <li
                            key={c.name}
                            onClick={() => handleInsertText(c.name)}
                            title={`Clic para insertar '${c.name}' en el editor`}
                            className="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-[#EDE8DC] dark:hover:bg-[#182B54] cursor-pointer transition-colors"
                          >
                            <span
                              className={`font-mono text-xs truncate flex items-center gap-1.5 ${
                                c.primaryKey
                                  ? 'text-[#2563EB] dark:text-[#60A5FA] font-semibold'
                                  : 'text-[#191B23] dark:text-[#E1E7F5]'
                              }`}
                            >
                              {c.primaryKey && <Key className="w-3 h-3 shrink-0" />}
                              <span className="truncate">
                                {c.name}
                                {c.primaryKey ? ' (PK)' : ''}
                              </span>
                            </span>
                            <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#7E96C4] shrink-0">
                              {c.type.slice(0, 7)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Editor & Results */}
        <main className="lg:col-span-9 p-5 sm:p-8 flex flex-col gap-6 min-w-0">
          {/* Compact Paradigm Header with Dedicated URL Badge */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                  {activeRouteMeta.paradigmTag}
                </span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#EDE8DC] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] text-[#6B7280] dark:text-[#93C5FD]">
                  {activeRouteMeta.path}
                </span>
              </div>
              <h1 className="font-display font-bold text-2xl text-[#191B23] dark:text-[#EEF2FF]">
                {activeRouteMeta.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#434655] dark:text-[#A9BCE0] max-w-prose">
                {activeRouteMeta.subtitle}
              </p>
            </div>

            {/* Examples Dropdown */}
            {samplesForCurrentLang.length > 0 && (
              <div className="relative" ref={samplesRef}>
                <button
                  type="button"
                  onClick={() => setIsSamplesOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FAF7F0] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] hover:border-[#2563EB] dark:hover:border-[#60A5FA] text-[#191B23] dark:text-[#EEF2FF] text-xs font-semibold transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>Ejemplos ({samplesForCurrentLang.length})</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#7E96C4]" />
                </button>

                {isSamplesOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-80 bg-[#FAF7F0] dark:bg-[#0C152B] border border-[#D8D0BE] dark:border-[#243B6B] rounded-xl shadow-2xl z-40 p-1.5 space-y-1">
                    <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#7E96C4] border-b border-[#D8D0BE] dark:border-[#1E335C]">
                      Ejemplos · {currentPreset.name}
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
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#EDE8DC] dark:hover:bg-[#182B54] text-xs transition-colors"
                      >
                        <p className="font-semibold text-[#191B23] dark:text-[#EEF2FF]">{sq.title}</p>
                        <p className="font-mono text-[11px] text-[#2563EB] dark:text-[#60A5FA] truncate mt-0.5">
                          {sq.query}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Minimal Code Editor Card */}
          <section className="rounded-xl bg-[#FAF7F0] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] overflow-hidden flex flex-col">
            {/* Operators Bar */}
            <div className="px-4 py-2.5 bg-[#EDE8DC] dark:bg-[#0C152B] border-b border-[#D8D0BE] dark:border-[#1E335C] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {langMeta.quickSymbols.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleInsertText(s.insert)}
                    title={s.title}
                    className="px-2.5 py-1 rounded-md bg-[#FAF7F0] dark:bg-[#182B54] border border-[#D8D0BE] dark:border-[#2A4580] hover:border-[#2563EB] dark:hover:border-[#60A5FA] font-mono text-xs text-[#191B23] dark:text-[#EEF2FF] transition-colors"
                  >
                    {s.symbol}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyQuery}
                  title="Copiar consulta"
                  className="p-1.5 rounded-md text-[#434655] dark:text-[#A9BCE0] hover:bg-[#E2DBCC] dark:hover:bg-[#182B54] transition-colors"
                >
                  {copiedQuery ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClearQuery}
                  title="Limpiar editor"
                  className="p-1.5 rounded-md text-[#434655] dark:text-[#A9BCE0] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[#E2DBCC] dark:hover:bg-[#182B54] transition-colors"
                >
                  <Eraser className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRestoreSampleCode}
                  title="Restaurar ejemplo"
                  className="p-1.5 rounded-md text-[#434655] dark:text-[#A9BCE0] hover:text-[#2563EB] dark:hover:text-[#60A5FA] hover:bg-[#E2DBCC] dark:hover:bg-[#182B54] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-xs text-[#6B7280] dark:text-[#7E96C4] hidden sm:inline ml-1">
                  Ctrl + Enter
                </span>
              </div>
            </div>

            {/* Code Well */}
            <div className="flex bg-[#F2EDE2] dark:bg-[#040914] min-h-[124px] focus-within:ring-1 focus-within:ring-[#2563EB]/40">
              <div
                aria-hidden="true"
                className="py-4 px-3 select-none text-right font-mono text-xs text-[#6B7280] dark:text-[#5B75A6] border-r border-[#D8D0BE] dark:border-[#1E335C] shrink-0 min-w-[2.5rem] leading-relaxed"
              >
                {Array.from({ length: editorLines }).map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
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
                className="w-full bg-transparent p-4 font-mono text-sm text-[#191B23] dark:text-[#EEF2FF] placeholder-[#7A8291] dark:placeholder-[#5B75A6] leading-relaxed resize-y focus:outline-none"
              />
            </div>

            {/* Action Footer */}
            <div className="px-4 py-3 bg-[#EDE8DC] dark:bg-[#0C152B] border-t border-[#D8D0BE] dark:border-[#1E335C] flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {samplesForCurrentLang.slice(0, 3).map((sq) => (
                  <button
                    key={sq.id}
                    type="button"
                    onClick={() => {
                      setActiveQuery(sq.query);
                      handleEvaluate(sq.query, language);
                      setResultTab('table');
                    }}
                    title={sq.query}
                    className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FAF7F0] dark:bg-[#111E3C] hover:border-[#2563EB] dark:hover:border-[#60A5FA] border border-[#D8D0BE] dark:border-[#243B6B] text-[11px] font-medium text-[#434655] dark:text-[#A9BCE0] max-w-[190px] truncate transition-colors"
                  >
                    <Play className="w-2.5 h-2.5 fill-current text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                    <span className="truncate">{sq.title}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveToNotebook}
                  title="Guardar consulta en cuaderno"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FAF7F0] hover:bg-[#E6DFD0] dark:bg-[#111E3C] dark:hover:bg-[#182B54] border border-[#D8D0BE] dark:border-[#243B6B] text-[#191B23] dark:text-[#E8EEFF] text-xs font-semibold transition-colors"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>Guardar</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleEvaluate()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white text-xs font-bold shadow-sm shadow-blue-600/25 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Evaluar</span>
                </button>
              </div>
            </div>
          </section>

          {/* Minimal Results Panel */}
          <section className="rounded-xl bg-[#FAF7F0] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] overflow-hidden flex flex-col">
            {/* Result Tabs Header */}
            <div className="px-4 py-3 bg-[#EDE8DC] dark:bg-[#0C152B] border-b border-[#D8D0BE] dark:border-[#1E335C] flex flex-wrap items-center justify-between gap-3">
              <div role="tablist" aria-label="Vistas de resultado" className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    {
                      id: 'table',
                      label: `Resultado${result?.resultRelation ? ` (${result.resultRelation.rows.length})` : ''}`,
                    },
                    { id: 'steps', label: `Traza (${result?.steps.length ?? 0})` },
                    { id: 'equivalences', label: 'Equivalencias' },
                    { id: 'inspect', label: `Tabla: ${inspectedTable?.name ?? '—'}` },
                    { id: 'notebook', label: `Cuaderno (${savedQueries.length})` },
                  ] as const
                ).map((t) => {
                  const active = resultTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setResultTab(t.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#434655] dark:text-[#A9BCE0] hover:text-[#191B23] dark:hover:text-[#EEF2FF] hover:bg-[#E2DBCC] dark:hover:bg-[#182B54]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {result && (
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span
                    className={
                      result.success
                        ? 'text-emerald-600 dark:text-[#4EDEA3] font-semibold tabular-nums'
                        : 'text-rose-600 dark:text-rose-400 font-semibold'
                    }
                  >
                    {result.success ? `${result.executionTimeMs} ms` : 'Error'}
                  </span>
                  <button
                    type="button"
                    onClick={handleQuickDownloadMkd}
                    className="text-[#2563EB] dark:text-[#60A5FA] hover:underline font-semibold"
                  >
                    Exportar .mkd
                  </button>
                </div>
              )}
            </div>

            {/* Tab Body */}
            <div className="p-5 text-xs">
              {/* 1. Resultado */}
              {resultTab === 'table' && (
                <div className="space-y-3">
                  {!result ? (
                    <p className="text-[#6B7280] dark:text-[#7E96C4] py-8 text-center">
                      Evalúa una expresión para visualizar la relación resultante.
                    </p>
                  ) : !result.success && result.error ? (
                    <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-xl p-4 space-y-2">
                      <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-xs">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{result.error.title}</span>
                      </div>
                      <p className="font-mono text-[#191B23] dark:text-[#E1E7F5] leading-relaxed">
                        {result.error.detail}
                      </p>
                      {result.error.hint && (
                        <p className="text-[#434655] dark:text-[#A9BCE0] pt-1.5 border-t border-rose-200/60 dark:border-rose-900/40">
                          <strong>Sugerencia:</strong> {result.error.hint}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {result.resultRelation && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#7E96C4] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              placeholder="Filtrar tuplas..."
                              value={resultSearch}
                              onChange={(e) => setResultSearch(e.target.value)}
                              className="pl-8 pr-6 py-1.5 text-xs rounded-lg bg-[#F2EDE2] dark:bg-[#040914] border border-[#D8D0BE] dark:border-[#1E335C] text-[#191B23] dark:text-[#EEF2FF] focus:outline-none focus:border-[#2563EB] w-48 sm:w-56"
                            />
                            {resultSearch && (
                              <button
                                type="button"
                                onClick={() => setResultSearch('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280]"
                              >
                                ×
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleCopyAsCsv}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#0C152B] dark:hover:bg-[#182B54] border border-[#D8D0BE] dark:border-[#243B6B] text-[11px] font-medium transition-colors"
                            >
                              <Copy className="w-3 h-3" />
                              <span>CSV</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleCopyAsMarkdown}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#0C152B] dark:hover:bg-[#182B54] border border-[#D8D0BE] dark:border-[#243B6B] text-[11px] font-medium transition-colors"
                            >
                              <FileText className="w-3 h-3" />
                              <span>Markdown</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {result.message && (
                        <p className="text-[#6B7280] dark:text-[#7E96C4] text-[11px]">{result.message}</p>
                      )}

                      {result.resultRelation && (
                        <div className="w-full rounded-lg border border-[#D8D0BE] dark:border-[#1E335C] bg-[#F2EDE2] dark:bg-[#040914] overflow-x-auto">
                          <table className="w-full text-left border-collapse font-mono text-xs">
                            <thead>
                              <tr className="border-b border-[#D8D0BE] dark:border-[#1E335C] bg-[#EDE8DC] dark:bg-[#0C152B] text-[#6B7280] dark:text-[#7E96C4]">
                                <th className="px-3.5 py-2.5 w-10">#</th>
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
                                    className="px-4 py-2.5 font-medium whitespace-nowrap cursor-pointer hover:text-[#2563EB] dark:hover:text-[#60A5FA] select-none transition-colors"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span>{c.name}</span>
                                      {sortColumn === c.name ? (
                                        sortDirection === 'asc' ? (
                                          <ArrowUp className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />
                                        ) : (
                                          <ArrowDown className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />
                                        )
                                      ) : (
                                        <ArrowUpDown className="w-2.5 h-2.5 opacity-40" />
                                      )}
                                    </div>
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#D8D0BE]/80 dark:divide-[#1E335C]/80 text-[#191B23] dark:text-[#E1E7F5]">
                              {filteredResultRows.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={result.resultRelation.columns.length + 1}
                                    className="px-4 py-8 text-center text-[#6B7280] dark:text-[#7E96C4] font-sans"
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
                                    className="hover:bg-[#EDE8DC]/60 dark:hover:bg-[#0C152B] transition-colors"
                                  >
                                    <td className="px-3.5 py-2.5 text-[#6B7280] dark:text-[#5B75A6] tabular-nums">
                                      {rIdx + 1}
                                    </td>
                                    {result.resultRelation!.columns.map((c) => {
                                      const val = row[c.name];
                                      return (
                                        <td key={c.name} className="px-4 py-2.5 whitespace-nowrap">
                                          {val === null || val === undefined ? (
                                            <span className="text-[#6B7280] italic">NULL</span>
                                          ) : typeof val === 'boolean' ? (
                                            <span
                                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                val
                                                  ? 'bg-[#2563EB]/15 text-[#1D4ED8] dark:text-[#93C5FD]'
                                                  : 'bg-[#EDE8DC] dark:bg-[#182B54] text-[#6B7280] dark:text-[#7E96C4]'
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

              {/* 2. Traza */}
              {resultTab === 'steps' && (
                <div className="flex flex-col gap-3">
                  {!result || result.steps.length === 0 ? (
                    <p className="text-[#6B7280] dark:text-[#7E96C4] text-center py-8">
                      No hay pasos de traza registrados para la consulta actual.
                    </p>
                  ) : (
                    result.steps.map((step, idx) => (
                      <div
                        key={step.id}
                        className="p-3.5 rounded-lg bg-[#F2EDE2] dark:bg-[#040914] border border-[#D8D0BE] dark:border-[#1E335C] flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] font-semibold">
                            {idx + 1}. {step.operation}: {step.expression}
                          </span>
                          <span className="font-mono text-xs text-emerald-600 dark:text-[#4EDEA3] tabular-nums shrink-0">
                            {step.rowCount} tuplas
                          </span>
                        </div>
                        <p className="text-xs text-[#434655] dark:text-[#A9BCE0]">{step.description}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 3. Equivalencias */}
              {resultTab === 'equivalences' && (
                <div>
                  {result?.equivalentTranslations ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(
                        [
                          { key: 'RA' as QueryLanguage, label: 'Álgebra Relacional (RA)', val: result.equivalentTranslations.ra },
                          { key: 'TRC' as QueryLanguage, label: 'Cálculo de Tuplas (CRT)', val: result.equivalentTranslations.trc },
                          { key: 'DRC' as QueryLanguage, label: 'Cálculo de Dominios (CRD)', val: result.equivalentTranslations.drc },
                          { key: 'SQL_DML' as QueryLanguage, label: 'SQL DML Equivalente', val: result.equivalentTranslations.sql },
                        ]
                      ).map((item) => (
                        <div
                          key={item.key}
                          className="p-4 rounded-lg bg-[#F2EDE2] dark:bg-[#040914] border border-[#D8D0BE] dark:border-[#1E335C] flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2">
                            <span className="font-bold text-xs text-[#2563EB] dark:text-[#60A5FA]">
                              {item.label}
                            </span>
                            <pre className="font-mono text-xs text-[#191B23] dark:text-[#E1E7F5] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                              {item.val ?? 'N/A'}
                            </pre>
                          </div>
                          {item.val && (
                            <button
                              type="button"
                              onClick={() => {
                                const route = getRouteByLanguage(item.key);
                                pushUrl(route.path);
                                setLanguage(item.key);
                                setActiveQuery(item.val!);
                                handleEvaluate(item.val!, item.key);
                                setResultTab('table');
                                showToast(`Abierto en ${route.path}`);
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline self-start"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>Abrir en {getRouteByLanguage(item.key).path}</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[#6B7280] dark:text-[#7E96C4] text-center py-8">
                      Evalúa una consulta para ver las equivalencias formales de Codd.
                    </p>
                  )}
                </div>
              )}

              {/* 4. Inspector de Tabla */}
              {resultTab === 'inspect' && inspectedTable && (
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {tables.map((tbl) => (
                      <button
                        key={tbl.name}
                        type="button"
                        onClick={() => setSelectedTableName(tbl.name)}
                        className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors ${
                          tbl.name === inspectedTable.name
                            ? 'bg-[#2563EB] text-white font-semibold'
                            : 'bg-[#EDE8DC] dark:bg-[#0C152B] text-[#434655] dark:text-[#A9BCE0] hover:text-[#191B23] dark:hover:text-white'
                        }`}
                      >
                        {tbl.name} ({tbl.rows.length})
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="font-display font-bold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                        {inspectedTable.name}
                      </span>
                      <span className="font-mono text-xs text-[#6B7280] dark:text-[#7E96C4] ml-2">
                        ({inspectedTable.rows.length} tuplas · {inspectedTable.columns.length} columnas)
                      </span>
                      <p className="text-xs text-[#434655] dark:text-[#A9BCE0] mt-0.5">
                        {inspectedTable.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickExperimentTable(inspectedTable)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Experimentar</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto border border-[#D8D0BE] dark:border-[#1E335C] rounded-lg bg-[#F2EDE2] dark:bg-[#040914]">
                    <table className="w-full text-left border-collapse font-mono text-xs">
                      <thead>
                        <tr className="bg-[#EDE8DC] dark:bg-[#0C152B] border-b border-[#D8D0BE] dark:border-[#1E335C] text-[#6B7280] dark:text-[#7E96C4]">
                          {inspectedTable.columns.map((c) => (
                            <th key={c.name} className="px-4 py-2.5 font-medium whitespace-nowrap">
                              <div className="flex items-center gap-1">
                                {c.primaryKey && <Key className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />}
                                <span>{c.name}</span>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D8D0BE]/80 dark:divide-[#1E335C]/80">
                        {inspectedTable.rows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-[#EDE8DC]/60 dark:hover:bg-[#0C152B]">
                            {inspectedTable.columns.map((c) => (
                              <td key={c.name} className="px-4 py-2.5 whitespace-nowrap">
                                {row[c.name] === null || row[c.name] === undefined ? (
                                  <span className="text-[#6B7280] italic">NULL</span>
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

              {/* 5. Cuaderno */}
              {resultTab === 'notebook' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#D8D0BE] dark:border-[#1E335C] pb-3">
                    <div>
                      <h4 className="font-display font-bold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                        Cuaderno de Consultas Guardadas
                      </h4>
                      <p className="text-xs text-[#6B7280] dark:text-[#7E96C4]">
                        {savedQueries.length} consultas almacenadas en la sesión actual.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadNotebookMkd}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#0C152B] dark:hover:bg-[#182B54] border border-[#D8D0BE] dark:border-[#243B6B] text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                      <span>Exportar Cuaderno (.mkd)</span>
                    </button>
                  </div>

                  {savedQueries.length === 0 ? (
                    <p className="text-[#6B7280] dark:text-[#7E96C4] text-center py-8">
                      No tienes consultas guardadas aún.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {savedQueries.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#F2EDE2] dark:bg-[#040914] border border-[#D8D0BE] dark:border-[#1E335C] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-[#2563EB]/15 text-[#1D4ED8] dark:text-[#93C5FD]">
                                {item.language}
                              </span>
                              <h5 className="font-semibold text-xs text-[#191B23] dark:text-[#EEF2FF] truncate">
                                {item.title}
                              </h5>
                            </div>
                            <p className="font-mono text-[#2563EB] dark:text-[#60A5FA] text-[11px] truncate">
                              {item.query}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const route = getRouteByLanguage(item.language);
                                pushUrl(route.path);
                                setLanguage(item.language);
                                setActiveQuery(item.query);
                                handleEvaluate(item.query, item.language);
                                setResultTab('table');
                                showToast('Consulta cargada');
                              }}
                              className="px-3 py-1 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                            >
                              Cargar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSavedQueries((prev) => prev.filter((q) => q.id !== item.id))
                              }
                              title="Eliminar"
                              className="p-1 rounded-lg text-[#6B7280] hover:text-rose-500 transition-colors"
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
          </section>
        </main>
      </div>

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="bg-[#FAF7F0] dark:bg-[#0C152B] border border-[#D8D0BE] dark:border-[#243B6B] rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#D8D0BE] dark:border-[#1E335C] bg-[#EDE8DC] dark:bg-[#070D1F]">
              <div className="flex items-center gap-2">
                <SandboxLogo className="w-5 h-5" />
                <h3 className="font-display font-bold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                  Documentación y Sintaxis SandboxSQL
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDocsOpen(false)}
                className="px-2.5 py-1 rounded-md text-xs font-semibold text-[#434655] dark:text-[#A9BCE0] hover:bg-[#E2DBCC] dark:hover:bg-[#182B54] transition-colors"
              >
                Cerrar
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              <DocumentationView
                onTryExample={(lang, q, targetPreset) => {
                  const route = getRouteByLanguage(lang);
                  pushUrl(route.path);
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
