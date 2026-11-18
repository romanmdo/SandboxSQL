import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Download,
  Moon,
  Play,
  RotateCcw,
  Sun,
  Table2,
  Trash2,
} from 'lucide-react';
import { DATABASE_PRESETS } from './data/presets.ts';
import { evaluateSetQuery, LANGUAGE_METADATA } from './engine/index.ts';
import { DocumentationView } from './components/DocumentationView.tsx';
import { MkdExportModal } from './components/MkdExportModal.tsx';
import { downloadMkdFile, generateSingleQueryMkd } from './utils/mkdExporter.ts';
import type {
  QueryEvaluationResult,
  QueryLanguage,
  RelationTable,
  SavedQueryEntry,
} from './types/database.ts';

const LANGUAGES: Array<{ id: QueryLanguage; label: string; short: string }> = [
  { id: 'RA', label: 'Álgebra Relacional', short: 'Álgebra Rel.' },
  { id: 'TRC', label: 'Cálculo de Tuplas', short: 'Cálc. Tuplas' },
  { id: 'DRC', label: 'Cálculo de Dominios', short: 'Cálc. Dominios' },
  { id: 'SQL_DML', label: 'SQL DML', short: 'SQL DML' },
  { id: 'SQL_DDL', label: 'SQL DDL', short: 'SQL DDL' },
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

export function App() {
  // Theme: Light or Dark
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('algebradb_theme');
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
    localStorage.setItem('algebradb_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Preset and active schema
  const [presetId, setPresetId] = useState<string>('p2_ej1_stock');
  const [tables, setTables] = useState<RelationTable[]>(() => clonePresetTables('p2_ej1_stock'));
  const [selectedTableName, setSelectedTableName] = useState<string>('Articulo');

  // Query and Engine State
  const [language, setLanguage] = useState<QueryLanguage>('RA');
  const [queryText, setQueryText] = useState<string>(
    "σ_{Mes_Ult_Movim = 'AGOSTO'}(Articulo)"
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
      query: "σ_{Mes_Ult_Movim = 'AGOSTO'}(Articulo)",
      notes: 'Inciso a) del Práctico Nº 2: Selección en Álgebra Relacional.',
      presetId: 'p2_ej1_stock',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'init-2',
      title: 'Artículos a reponer (P2 Ej 1)',
      language: 'RA',
      query: 'σ_{cantidad <= Stock_Min}(Articulo)',
      notes: 'Inciso c) del Práctico Nº 2: Comparación de atributos cantidad y Stock_Min.',
      presetId: 'p2_ej1_stock',
      createdAt: new Date().toISOString(),
    },
  ]);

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
    const initialRes = evaluateSetQuery(queryText, language, tables);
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
      setQueryText(firstSample.query);
      const res = evaluateSetQuery(firstSample.query, firstSample.language, cloned);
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
      setQueryText(sample.query);
      const res = evaluateSetQuery(sample.query, nextLang, tables);
      setResult(res);
      if (res.mutatedDatabase) {
        setTables(res.mutatedDatabase);
      }
    } else {
      setQueryText(LANGUAGE_METADATA[nextLang].placeholder);
    }
  };

  const handleEvaluate = (customQuery?: string, customLang?: QueryLanguage) => {
    const q = customQuery ?? queryText;
    const l = customLang ?? language;
    const evalRes = evaluateSetQuery(q, l, tables);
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
      setQueryText((prev) => `${prev}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? queryText.length;
    const end = el.selectionEnd ?? queryText.length;
    const next = queryText.slice(0, start) + snippet + queryText.slice(end);
    setQueryText(next);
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
      generated = `π_{${firstCols.join(', ')}}(${table.name})`;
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

    setQueryText(generated);
    handleEvaluate(generated, language);
    setResultTab('table');
  };

  const handleSaveToNotebook = () => {
    if (!queryText.trim()) return;
    const currentEval = result ?? evaluateSetQuery(queryText, language, tables);
    const newEntry: SavedQueryEntry = {
      id: `sq-${Date.now()}`,
      title: `${LANGUAGE_METADATA[language].shortLabel} · ${selectedTableName || currentPreset.name}`,
      language,
      query: queryText,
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

  const handleQuickDownloadMkd = () => {
    const activeResult = result ?? evaluateSetQuery(queryText, language, tables);
    const content = generateSingleQueryMkd(
      activeResult,
      currentPreset.name,
      tables,
      `SetQuery (${LANGUAGE_METADATA[language].label})`
    );
    downloadMkdFile(content, `setquery-${language.toLowerCase()}.mkd`);
    showToast('Archivo .mkd descargado');
  };

  const langMeta = LANGUAGE_METADATA[language];
  const samplesForCurrentLang = currentPreset.sampleQueries.filter((s) => s.language === language);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-150">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-mono font-bold text-sm shadow-sm">
              ⋈
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">
                SetQuery
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                AlgebraDB
              </span>
            </div>
          </div>

          {/* Minimalist Segmented Language Switcher */}
          <nav className="hidden md:flex items-center p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg text-xs">
            {LANGUAGES.map((l) => {
              const isSelected = language === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleLanguageChange(l.id)}
                  className={`px-3 py-1 rounded-md transition font-medium ${
                    isSelected
                      ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {l.short}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Database Selector Dropdown */}
            <div className="relative">
              <select
                aria-label="Seleccionar base de datos con datos ficticios"
                value={presetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="appearance-none pl-2.5 pr-7 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 focus:outline-none cursor-pointer transition"
              >
                {Array.from(new Set(DATABASE_PRESETS.map((p) => p.category ?? 'General'))).map((category) => (
                  <optgroup
                    key={category}
                    label={category}
                    className="bg-white dark:bg-slate-900 font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {DATABASE_PRESETS.filter((p) => (p.category ?? 'General') === category).map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-white dark:bg-slate-900 font-normal text-slate-800 dark:text-slate-200"
                      >
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>

            {/* Documentation Modal Toggle */}
            <button
              type="button"
              onClick={() => setIsDocsOpen(true)}
              title="Manual de sintaxis y teoría"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition"
            >
              <BookOpen className="w-4 h-4" />
            </button>

            {/* Export .mkd Button */}
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>.mkd</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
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
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                }`}
              >
                {l.short}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Clean Tables Sidebar */}
          <aside className="lg:col-span-3 space-y-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs">
              <div className="flex items-center justify-between mb-2.5 px-0.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Tablas ({tables.length})
                </span>
                <button
                  type="button"
                  onClick={handleResetDatabase}
                  title="Restaurar datos iniciales"
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-black dark:hover:text-white transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar</span>
                </button>
              </div>

              <div className="space-y-1">
                {tables.map((t) => {
                  const isSelected = t.name === selectedTableName;
                  return (
                    <div
                      key={t.name}
                      className={`group rounded-lg transition border ${
                        isSelected
                          ? 'bg-neutral-100 dark:bg-neutral-800/80 border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100'
                          : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="px-2.5 py-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTableName(t.name);
                            setResultTab('inspect');
                          }}
                          className="flex items-center gap-2 text-left truncate flex-1"
                        >
                          <Table2 className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-black dark:text-white' : 'text-slate-400'}`} />
                          <span className="text-xs font-mono font-medium truncate">{t.name}</span>
                          <span className="text-[11px] text-slate-400 font-sans">({t.rows.length})</span>
                        </button>

                        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => handleInsertText(t.name)}
                            title={`Insertar '${t.name}'`}
                            className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickExperimentTable(t)}
                            title={`Experimentar sobre '${t.name}'`}
                            className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-black dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-black transition"
                          >
                            Probar
                          </button>
                        </div>
                      </div>

                      {/* Attribute Pills preview if selected */}
                      {isSelected && (
                        <div className="px-2.5 pb-2 pt-0.5 flex flex-wrap gap-1 border-t border-neutral-200 dark:border-neutral-700/60 mt-1">
                          {t.columns.map((c) => (
                            <button
                              key={c.name}
                              type="button"
                              onClick={() => handleInsertText(c.name)}
                              title={`Insertar '${c.name}' (${c.type})`}
                              className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white transition"
                            >
                              {c.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* RIGHT: Minimalist Query Editor & Results Area */}
          <section className="lg:col-span-9 space-y-4">
            {/* Minimalist Editor Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
              {/* Editor Top Bar: Symbols + Examples Dropdown */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                {/* Horizontal Symbols Chips */}
                <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                    Símbolos:
                  </span>
                  {langMeta.quickSymbols.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleInsertText(s.insert)}
                      title={s.title}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white font-mono text-xs font-semibold shrink-0 transition"
                    >
                      {s.symbol}
                    </button>
                  ))}
                </div>

                {/* Examples dropdown */}
                {samplesForCurrentLang.length > 0 && (
                  <div className="relative" ref={samplesRef}>
                    <button
                      type="button"
                      onClick={() => setIsSamplesOpen((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 transition"
                    >
                      <span>Cargar ejemplo</span>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </button>

                    {isSamplesOpen && (
                      <div className="absolute right-0 top-full mt-1 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-40 p-1.5 space-y-1">
                        {samplesForCurrentLang.map((sq) => (
                          <button
                            key={sq.id}
                            type="button"
                            onClick={() => {
                              setQueryText(sq.query);
                              handleEvaluate(sq.query, language);
                              setIsSamplesOpen(false);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 transition"
                          >
                            <p className="font-medium text-slate-900 dark:text-white">{sq.title}</p>
                            <p className="font-mono text-[10px] text-slate-400 truncate mt-0.5">{sq.query}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Code Textarea */}
              <div className="relative">
                <textarea
                  ref={editorRef}
                  rows={3}
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleEvaluate();
                    }
                  }}
                  placeholder={langMeta.placeholder}
                  className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-black dark:focus:border-white focus:ring-1 focus:ring-black dark:focus:ring-white focus:outline-none p-3.5 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 leading-relaxed resize-y transition"
                />
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between gap-3 pt-0.5">
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  Ctrl + Enter para evaluar
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveToNotebook}
                    title="Guardar en cuaderno"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium transition"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Guardar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEvaluate()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-xs font-semibold shadow-xs transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Evaluar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Results & Inspection Section */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
              {/* Tab Header */}
              <div className="px-4 py-2 border-b border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setResultTab('table')}
                    className={`px-3 py-1.5 rounded-md font-medium transition ${
                      resultTab === 'table'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Resultado {result?.resultRelation ? `(${result.resultRelation.rows.length})` : ''}
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('steps')}
                    className={`px-3 py-1.5 rounded-md font-medium transition ${
                      resultTab === 'steps'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Traza ({result?.steps.length ?? 0})
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('equivalences')}
                    className={`px-3 py-1.5 rounded-md font-medium transition ${
                      resultTab === 'equivalences'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Equivalencias
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('inspect')}
                    className={`px-3 py-1.5 rounded-md font-medium transition ${
                      resultTab === 'inspect'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Tabla: {inspectedTable?.name ?? '—'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setResultTab('notebook')}
                    className={`px-3 py-1.5 rounded-md font-medium transition ${
                      resultTab === 'notebook'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Cuaderno ({savedQueries.length})
                  </button>
                </div>

                {result && (
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    <span className={result.success ? 'text-emerald-600 dark:text-emerald-400 font-sans' : 'text-rose-600 dark:text-rose-400 font-sans'}>
                      {result.success ? '✓ Éxito' : '✗ Error'}
                    </span>
                    <span>·</span>
                    <span>{result.executionTimeMs} ms</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={handleQuickDownloadMkd}
                      title="Descargar esta consulta en .mkd"
                      className="inline-flex items-center gap-1 hover:text-black dark:hover:text-white font-sans transition"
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
                  <div>
                    {!result ? (
                      <p className="text-slate-400 py-6 text-center">
                        Evalúa una expresión para visualizar la relación resultante.
                      </p>
                    ) : !result.success && result.error ? (
                      <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-lg p-3.5 space-y-1.5">
                        <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-semibold text-xs">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{result.error.title}</span>
                        </div>
                        <p className="font-mono text-slate-700 dark:text-slate-300 leading-relaxed text-[11px]">
                          {result.error.detail}
                        </p>
                        {result.error.hint && (
                          <p className="text-slate-600 dark:text-slate-400 text-[11px] pt-1 border-t border-rose-100 dark:border-rose-900/40">
                            <strong>Sugerencia:</strong> {result.error.hint}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {result.message && (
                          <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                            {result.message}
                          </p>
                        )}

                        {result.resultRelation && (
                          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                                  <th className="px-3 py-2 text-slate-400 dark:text-slate-600 w-10">#</th>
                                  {result.resultRelation.columns.map((c) => (
                                    <th key={c.name} className="px-3.5 py-2 font-medium whitespace-nowrap">
                                      {c.name} <span className="text-[10px] text-slate-400 font-normal">({c.type})</span>
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono text-slate-800 dark:text-slate-200">
                                {result.resultRelation.rows.length === 0 ? (
                                  <tr>
                                    <td
                                      colSpan={result.resultRelation.columns.length + 1}
                                      className="px-4 py-8 text-center text-slate-400 font-sans"
                                    >
                                      Conjunto vacío (0 tuplas).
                                    </td>
                                  </tr>
                                ) : (
                                  result.resultRelation.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                                      <td className="px-3 py-2 text-slate-400 dark:text-slate-600">{rIdx + 1}</td>
                                      {result.resultRelation!.columns.map((c) => {
                                        const val = row[c.name];
                                        return (
                                          <td key={c.name} className="px-3.5 py-2 whitespace-nowrap">
                                            {val === null || val === undefined ? (
                                              <span className="text-slate-400 italic">NULL</span>
                                            ) : typeof val === 'boolean' ? (
                                              <span
                                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                  val
                                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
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
                  <div className="space-y-2">
                    {!result || result.steps.length === 0 ? (
                      <p className="text-slate-400 text-center py-6">
                        No hay traza registrada para la consulta actual.
                      </p>
                    ) : (
                      result.steps.map((step, idx) => (
                        <div
                          key={step.id}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-[10px] font-bold flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-white">{step.operation}</span>
                              <code className="text-[11px] font-mono text-neutral-900 dark:text-neutral-100">
                                {step.expression}
                              </code>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">{step.rowCount} tuplas</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-7">{step.description}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* 3. Equivalences Tab */}
                {resultTab === 'equivalences' && (
                  <div className="space-y-3">
                    {result?.equivalentTranslations ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                          { label: 'Álgebra Relacional (RA)', val: result.equivalentTranslations.ra },
                          { label: 'Cálculo de Tuplas (TRC)', val: result.equivalentTranslations.trc },
                          { label: 'Cálculo de Dominios (DRC)', val: result.equivalentTranslations.drc },
                          { label: 'SQL DML Equivalente', val: result.equivalentTranslations.sql },
                        ].map((item, i) => (
                          <div
                            key={i}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-1.5"
                          >
                            <span className="font-semibold text-neutral-900 dark:text-neutral-100 text-xs">
                              {item.label}
                            </span>
                            <pre className="font-mono text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-200 dark:border-slate-800 overflow-x-auto text-[11px]">
                              {item.val ?? 'N/A'}
                            </pre>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 text-center py-6">
                        Evalúa una consulta para ver las traducciones formales automáticas de Codd.
                      </p>
                    )}
                  </div>
                )}

                {/* 4. Table Inspector Tab */}
                {resultTab === 'inspect' && inspectedTable && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white font-mono text-xs">
                          {inspectedTable.name}
                        </span>
                        <span className="text-slate-400 text-xs ml-2">({inspectedTable.rows.length} tuplas)</span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{inspectedTable.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickExperimentTable(inspectedTable)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-xs font-semibold transition"
                      >
                        <Play className="w-3 h-3" />
                        <span>Experimentar</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                      <table className="w-full text-left border-collapse font-mono text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                            {inspectedTable.columns.map((c) => (
                              <th key={c.name} className="px-3 py-2 font-medium whitespace-nowrap">
                                {c.name} <span className="text-[10px] text-slate-400 font-normal">({c.type})</span>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-800 dark:text-slate-200">
                          {inspectedTable.rows.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                              {inspectedTable.columns.map((c) => (
                                <td key={c.name} className="px-3 py-1.5 whitespace-nowrap">
                                  {String(row[c.name] ?? 'NULL')}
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
                  <div className="space-y-2">
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-slate-500 text-xs">Consultas guardadas para exportar en .mkd:</span>
                      <button
                        type="button"
                        onClick={() => setIsExportModalOpen(true)}
                        className="text-black dark:text-white font-semibold text-xs hover:underline"
                      >
                        Descargar cuaderno completo (.mkd)
                      </button>
                    </div>
                    {savedQueries.map((item) => (
                      <div
                        key={item.id}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="overflow-hidden">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 mr-2">{item.title}</span>
                          <code className="font-mono text-[11px] text-neutral-900 dark:text-neutral-100 truncate block mt-0.5">
                            {item.query}
                          </code>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setLanguage(item.language);
                              setQueryText(item.query);
                              handleEvaluate(item.query, item.language);
                              setResultTab('table');
                            }}
                            className="px-2 py-1 rounded bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[11px] font-semibold"
                          >
                            Cargar
                          </button>
                          <button
                            type="button"
                            onClick={() => setSavedQueries((prev) => prev.filter((q) => q.id !== item.id))}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-3 text-center text-xs text-slate-400 dark:text-slate-500">
        <p>SetQuery (AlgebraDB) · Código Abierto (MIT) · Desplegable en Vercel</p>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 dark:bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Documentación y Sintaxis SetQuery</h3>
              <button
                type="button"
                onClick={() => setIsDocsOpen(false)}
                className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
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
                    setQueryText(q);
                    setResult(evaluateSetQuery(q, lang, fresh));
                  } else {
                    setLanguage(lang);
                    setQueryText(q);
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

export default App;
