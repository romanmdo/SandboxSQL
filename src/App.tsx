import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  BookmarkPlus,
  CheckCircle2,
  ChevronRight,
  Code2,
  Database,
  Download,
  Eye,
  FileCode,
  GitBranch,
  History,
  KeyRound,
  Layers,
  Link2,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
  Terminal,
  Trash2,
  Unlock,
  AlertTriangle,
} from 'lucide-react';
import { DATABASE_PRESETS } from './data/presets';
import { evaluateSetQuery, LANGUAGE_METADATA } from './engine';
import { DocumentationView } from './components/DocumentationView';
import { MkdExportModal } from './components/MkdExportModal';
import { downloadMkdFile, generateSingleQueryMkd } from './utils/mkdExporter';
import type {
  QueryEvaluationResult,
  QueryLanguage,
  RelationTable,
  SavedQueryEntry,
} from './types/database';

const LANGUAGES: QueryLanguage[] = ['RA', 'TRC', 'DRC', 'SQL_DML', 'SQL_DDL'];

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
  const [activeNav, setActiveNav] = useState<'workspace' | 'explorer' | 'notebook' | 'docs'>(
    'workspace'
  );
  const [presetId, setPresetId] = useState<string>('universidad');
  const [tables, setTables] = useState<RelationTable[]>(() => clonePresetTables('universidad'));
  const [selectedTableName, setSelectedTableName] = useState<string>('Estudiante');
  const [language, setLanguage] = useState<QueryLanguage>('RA');
  const [queryText, setQueryText] = useState<string>(
    'π_{id_est, nombre, carrera, promedio}(σ_{promedio >= 9.0 ∧ semestre >= 6}(Estudiante))'
  );
  const [result, setResult] = useState<QueryEvaluationResult | null>(null);
  const [resultTab, setResultTab] = useState<'table' | 'steps' | 'equivalences' | 'inspect'>(
    'table'
  );
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [savedQueries, setSavedQueries] = useState<SavedQueryEntry[]>([
    {
      id: 'init-1',
      title: 'Estudiantes Destacados de Semestres Avanzados',
      language: 'RA',
      query:
        'π_{id_est, nombre, carrera, promedio}(σ_{promedio >= 9.0 ∧ semestre >= 6}(Estudiante))',
      notes: 'Consulta inicial de Álgebra Relacional con Selección y Proyección.',
      presetId: 'universidad',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'init-2',
      title: 'División Relacional: Aprobación de Cursos Troncales',
      language: 'RA',
      query: 'π_{id_est, id_curso}(Inscripcion) ÷ CursoTroncal',
      notes: 'Demostración del operador de división relacional ÷.',
      presetId: 'universidad',
      createdAt: new Date().toISOString(),
    },
  ]);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const currentPreset =
    DATABASE_PRESETS.find((p) => p.id === presetId) ?? DATABASE_PRESETS[0];
  const inspectedTable =
    tables.find((t) => t.name === selectedTableName) ?? tables[0] ?? null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Evaluate initial query on mount
  useEffect(() => {
    const initialRes = evaluateSetQuery(queryText, language, tables);
    setResult(initialRes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePresetChange = (nextPresetId: string) => {
    const preset =
      DATABASE_PRESETS.find((p) => p.id === nextPresetId) ?? DATABASE_PRESETS[0];
    const cloned = clonePresetTables(nextPresetId);
    setPresetId(nextPresetId);
    setTables(cloned);
    const firstTable = cloned[0]?.name ?? '';
    setSelectedTableName(firstTable);

    const firstSample =
      preset.sampleQueries.find((sq) => sq.language === language) ??
      preset.sampleQueries[0];
    if (firstSample) {
      setLanguage(firstSample.language);
      setQueryText(firstSample.query);
      const res = evaluateSetQuery(firstSample.query, firstSample.language, cloned);
      setResult(res);
    }
    showToast(`Esquema '${preset.name}' cargado con datos ficticios listos.`);
  };

  const handleResetDatabase = () => {
    const fresh = clonePresetTables(presetId);
    setTables(fresh);
    if (!fresh.some((t) => t.name === selectedTableName)) {
      setSelectedTableName(fresh[0]?.name ?? '');
    }
    showToast('Tablas y tuplas restauradas a su estado original.');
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
    showToast(`Experimentando sobre la tabla '${table.name}' en ${LANGUAGE_METADATA[language].shortLabel}`);
  };

  const handleSaveToNotebook = () => {
    if (!queryText.trim()) return;
    const currentEval = result ?? evaluateSetQuery(queryText, language, tables);
    const newEntry: SavedQueryEntry = {
      id: `sq-${Date.now()}`,
      title: `${LANGUAGE_METADATA[language].shortLabel} sobre ${selectedTableName || currentPreset.name}`,
      language,
      query: queryText,
      notes: `Consulta evaluada en el esquema ${currentPreset.name}.`,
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
    showToast('Consulta guardada en el Cuaderno (.mkd).');
  };

  const handleQuickDownloadMkd = () => {
    const activeResult = result ?? evaluateSetQuery(queryText, language, tables);
    const content = generateSingleQueryMkd(
      activeResult,
      currentPreset.name,
      tables,
      `SetQuery (${LANGUAGE_METADATA[language].label}) — ${currentPreset.name}`
    );
    downloadMkdFile(content, `setquery-${language.toLowerCase()}-${presetId}.mkd`);
    showToast('Archivo .mkd descargado correctamente.');
  };

  const langMeta = LANGUAGE_METADATA[language];
  const samplesForCurrentLang = currentPreset.sampleQueries.filter(
    (s) => s.language === language
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-indigo-950/95 border border-indigo-500/50 text-indigo-100 text-xs font-medium shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-cyan-500 p-[1px] shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center font-mono font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-300">
                ⋈
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  Set<span className="text-indigo-400">Query</span>
                </h1>
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  AlgebraDB Engine
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                  <Unlock className="w-3 h-3" />
                  Sin Sesión Requerida · Open Source
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Evaluador Interactivo de Álgebra Relacional, Cálculo de Tuplas, Cálculo de Dominios
                y SQL (DML &amp; DDL)
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveNav('workspace')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeNav === 'workspace'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Evaluador SetQuery</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('explorer')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeNav === 'explorer'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Tablas &amp; Datos ({tables.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('notebook')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeNav === 'notebook'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Cuaderno ({savedQueries.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('docs')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeNav === 'docs'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Documentación</span>
            </button>
          </nav>

          {/* Preset Selector & .mkd Export */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5">
              <Database className="w-3.5 h-3.5 text-indigo-400" />
              <select
                aria-label="Seleccionar base de datos con datos ficticios"
                value={presetId}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
              >
                {DATABASE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100">
                    Esquema: {p.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleResetDatabase}
              title="Restaurar tablas y datos ficticios originales"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Restaurar Datos</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Exportar .mkd</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeNav === 'docs' && (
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
              setActiveNav('workspace');
            }}
          />
        )}

        {activeNav === 'explorer' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Catálogo de Relaciones con Datos Ficticios
                </span>
                <h2 className="text-xl font-bold text-white mt-0.5">
                  {currentPreset.name} ({tables.length} Tablas Activas)
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-3xl">
                  {currentPreset.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {DATABASE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePresetChange(p.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition ${
                      presetId === p.id
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {tables.map((table) => (
                <div
                  key={table.name}
                  className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Table2 className="w-4 h-4 text-indigo-400" />
                        <h3 className="text-base font-bold text-white font-mono">{table.name}</h3>
                        <span className="px-2 py-0.5 text-[11px] rounded-full bg-slate-800 text-slate-300">
                          {table.rows.length} tuplas · {table.columns.length} atributos
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{table.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleQuickExperimentTable(table);
                        setActiveNav('workspace');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium shrink-0 transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Experimentar</span>
                    </button>
                  </div>

                  {/* Schema Pills */}
                  <div className="px-5 py-2.5 bg-slate-950/30 border-b border-slate-800/80 flex flex-wrap gap-1.5">
                    {table.columns.map((col) => (
                      <span
                        key={col.name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300"
                      >
                        {col.primaryKey && <KeyRound className="w-3 h-3 text-amber-400" />}
                        {col.references && <Link2 className="w-3 h-3 text-cyan-400" />}
                        <span>{col.name}</span>
                        <span className="text-slate-500">:{col.type}</span>
                      </span>
                    ))}
                  </div>

                  {/* Data Table */}
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-mono">
                          {table.columns.map((col) => (
                            <th key={col.name} className="px-3.5 py-2.5 whitespace-nowrap">
                              {col.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono text-slate-200">
                        {table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-800/40">
                            {table.columns.map((col) => (
                              <td key={col.name} className="px-3.5 py-2 whitespace-nowrap">
                                {row[col.name] === null || row[col.name] === undefined ? (
                                  <span className="text-slate-500 italic">NULL</span>
                                ) : typeof row[col.name] === 'boolean' ? (
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] ${
                                      row[col.name]
                                        ? 'bg-emerald-500/15 text-emerald-300'
                                        : 'bg-slate-800 text-slate-400'
                                    }`}
                                  >
                                    {String(row[col.name])}
                                  </span>
                                ) : (
                                  String(row[col.name])
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === 'notebook' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Cuaderno de Consultas Guardadas ({savedQueries.length})
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Todas tus expresiones evaluadas pueden re-ejecutarse en el editor o exportarse en
                  un único archivo <code>.mkd</code> documentado.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Cuaderno Completo (.mkd)</span>
              </button>
            </div>

            <div className="space-y-3">
              {savedQueries.map((item) => {
                const meta = LANGUAGE_METADATA[item.language];
                return (
                  <div
                    key={item.id}
                    className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 text-[11px] font-semibold">
                          {meta.label}
                        </span>
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                      </div>
                      <pre className="text-xs font-mono text-slate-200 bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 overflow-x-auto">
                        {item.query}
                      </pre>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setLanguage(item.language);
                          setQueryText(item.query);
                          handleEvaluate(item.query, item.language);
                          setActiveNav('workspace');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Cargar y Evaluar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSavedQueries((prev) => prev.filter((q) => q.id !== item.id))
                        }
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 transition"
                        title="Eliminar del cuaderno"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeNav === 'workspace' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT SIDEBAR: Pre-populated Tables & Attributes Explorer */}
            <aside className="lg:col-span-3 space-y-4">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                      Tablas con Datos Ficticios
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Elige una tabla para inspeccionar o experimentar
                    </p>
                  </div>
                  <span className="px-2 py-0.5 text-[11px] font-mono rounded-md bg-slate-800 text-slate-300">
                    {tables.length} tablas
                  </span>
                </div>

                <div className="divide-y divide-slate-800/70 max-h-[620px] overflow-y-auto">
                  {tables.map((table) => {
                    const isSelected = table.name === selectedTableName;
                    return (
                      <div
                        key={table.name}
                        className={`p-3.5 transition ${
                          isSelected ? 'bg-indigo-950/30' : 'hover:bg-slate-800/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTableName(table.name);
                              setResultTab('inspect');
                            }}
                            className="flex items-center gap-2 text-left group"
                          >
                            <Table2
                              className={`w-4 h-4 ${
                                isSelected ? 'text-indigo-400' : 'text-slate-400'
                              }`}
                            />
                            <div>
                              <span className="text-xs font-bold font-mono text-white group-hover:text-indigo-300 transition">
                                {table.name}
                              </span>
                              <span className="ml-2 text-[11px] text-slate-400">
                                ({table.rows.length} filas)
                              </span>
                            </div>
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleInsertText(table.name)}
                              title={`Insertar '${table.name}' en el editor`}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300 transition"
                            >
                              +Insertar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickExperimentTable(table)}
                              title={`Experimentar con '${table.name}' en ${langMeta.shortLabel}`}
                              className="px-2 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 text-[10px] font-medium text-indigo-300 transition"
                            >
                              Probar
                            </button>
                          </div>
                        </div>

                        {/* Column badges */}
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {table.columns.map((col) => (
                            <button
                              key={col.name}
                              type="button"
                              onClick={() => handleInsertText(col.name)}
                              title={`${col.name} (${col.type}) — Clic para insertar en la consulta`}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/90 hover:bg-indigo-950/80 border border-slate-800 hover:border-indigo-500/40 text-[11px] font-mono text-slate-300 transition"
                            >
                              {col.primaryKey && (
                                <KeyRound className="w-2.5 h-2.5 text-amber-400" />
                              )}
                              {col.references && <Link2 className="w-2.5 h-2.5 text-cyan-400" />}
                              <span>{col.name}</span>
                              <span className="text-[10px] text-slate-500">
                                {col.type.slice(0, 3)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* RIGHT MAIN AREA: Multi-Paradigm Query Editor + Results */}
            <section className="lg:col-span-9 space-y-5">
              {/* 5-Paradigm Selector */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    1. Selecciona el Paradigma / Lenguaje Formal de Consulta
                  </span>
                  <span className="text-xs text-indigo-300 font-mono">
                    {langMeta.formulaSymbol}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2.5">
                  {LANGUAGES.map((langKey) => {
                    const meta = LANGUAGE_METADATA[langKey];
                    const isSelected = language === langKey;
                    return (
                      <button
                        key={langKey}
                        type="button"
                        onClick={() => handleLanguageChange(langKey)}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-gradient-to-br from-indigo-600/25 to-slate-900 border-indigo-500 shadow-lg shadow-indigo-500/10'
                            : 'bg-slate-950/70 border-slate-800/90 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className={`text-xs font-bold ${
                              isSelected ? 'text-white' : 'text-slate-300'
                            }`}
                          >
                            {meta.shortLabel}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-indigo-300 border border-slate-800">
                            {meta.formulaSymbol}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug">
                          {meta.label}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-slate-400 bg-slate-950/60 border border-slate-800/80 rounded-xl px-3.5 py-2">
                  <strong className="text-indigo-300">{langMeta.label}:</strong>{' '}
                  {langMeta.description}
                </p>

                {/* Symbol Toolbar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Operadores y Símbolos Rápidos (clic para insertar en el editor):
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {langMeta.quickSymbols.map((sym, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleInsertText(sym.insert)}
                        title={sym.title}
                        className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-indigo-950/80 border border-slate-800 hover:border-indigo-500/50 text-xs font-mono font-semibold text-indigo-200 transition shadow-sm"
                      >
                        {sym.symbol}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Curated Sample Queries for Current Paradigm */}
                {samplesForCurrentLang.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-400">
                      Ejemplos precargados para {langMeta.label} en {currentPreset.name}:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {samplesForCurrentLang.map((sq) => (
                        <button
                          key={sq.id}
                          type="button"
                          onClick={() => {
                            setQueryText(sq.query);
                            handleEvaluate(sq.query, language);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 hover:text-white transition"
                        >
                          <Sparkles className="w-3 h-3 text-indigo-400" />
                          <span>{sq.title}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900 text-slate-400">
                            {sq.difficulty}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Code Editor Area */}
                <div className="space-y-2">
                  <div className="relative">
                    <textarea
                      ref={editorRef}
                      rows={4}
                      value={queryText}
                      onChange={(e) => setQueryText(e.target.value)}
                      onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                          e.preventDefault();
                          handleEvaluate();
                        }
                      }}
                      placeholder={langMeta.placeholder}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:outline-none p-4 font-mono text-sm text-slate-100 placeholder-slate-600 leading-relaxed resize-y"
                    />
                    <span className="absolute bottom-3 right-3 text-[11px] font-mono text-slate-500 pointer-events-none">
                      Ctrl + Enter para evaluar
                    </span>
                  </div>

                  {/* Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEvaluate()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Evaluar Expresión</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveToNotebook}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                      >
                        <BookmarkPlus className="w-4 h-4 text-indigo-400" />
                        <span>Guardar en Cuaderno</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleQuickDownloadMkd}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium transition"
                      >
                        <Download className="w-4 h-4 text-cyan-400" />
                        <span>Descargar .mkd Rápido</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* EVALUATION RESULT & TABLE INSPECTOR PANEL */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
                {/* Result Tabs Header */}
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setResultTab('table')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        resultTab === 'table'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-slate-200 bg-slate-900'
                      }`}
                    >
                      <Table2 className="w-3.5 h-3.5" />
                      <span>
                        Relación Resultante
                        {result?.resultRelation
                          ? ` (${result.resultRelation.rows.length})`
                          : ''}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setResultTab('steps')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        resultTab === 'steps'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-slate-200 bg-slate-900'
                      }`}
                    >
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>Traza Paso a Paso ({result?.steps.length ?? 0})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setResultTab('equivalences')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        resultTab === 'equivalences'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-slate-200 bg-slate-900'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Equivalencias (RA ↔ TRC ↔ DRC ↔ SQL)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setResultTab('inspect')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        resultTab === 'inspect'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-slate-200 bg-slate-900'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>
                        Ver Tabla: {inspectedTable?.name ?? 'Ninguna'} (
                        {inspectedTable?.rows.length ?? 0})
                      </span>
                    </button>
                  </div>

                  {result && (
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-medium ${
                          result.success
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {result.success ? 'Evaluación Exitosa' : 'Error de Consulta'}
                      </span>
                      <span className="font-mono text-slate-400">
                        {result.executionTimeMs} ms
                      </span>
                    </div>
                  )}
                </div>

                {/* Result Tab Contents */}
                <div className="p-5">
                  {resultTab === 'table' && (
                    <div>
                      {!result ? (
                        <p className="text-xs text-slate-400">
                          Ejecuta una expresión para visualizar la relación resultante.
                        </p>
                      ) : !result.success && result.error ? (
                        <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-4 space-y-2">
                          <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{result.error.title}</span>
                          </div>
                          <p className="text-xs text-rose-200/90 font-mono leading-relaxed">
                            {result.error.detail}
                          </p>
                          {result.error.hint && (
                            <p className="text-xs text-slate-300 bg-slate-950/70 rounded-lg p-2.5 border border-slate-800">
                              <strong className="text-indigo-300">Sugerencia:</strong>{' '}
                              {result.error.hint}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {result.message && (
                            <div className="flex items-center justify-between bg-emerald-950/25 border border-emerald-500/30 rounded-xl px-4 py-2.5 text-xs text-emerald-200">
                              <span>{result.message}</span>
                              {result.resultRelation && (
                                <span className="font-mono text-emerald-300 font-semibold">
                                  Grado: {result.resultRelation.columns.length} · Cardinalidad:{' '}
                                  {result.resultRelation.rows.length}
                                </span>
                              )}
                            </div>
                          )}

                          {result.resultRelation && (
                            <div className="overflow-x-auto border border-slate-800 rounded-xl">
                              <table className="w-full text-xs text-left border-collapse">
                                <thead>
                                  <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-300 font-mono">
                                    <th className="px-3 py-2.5 text-slate-500 w-10">#</th>
                                    {result.resultRelation.columns.map((col) => (
                                      <th
                                        key={col.name}
                                        className="px-4 py-2.5 whitespace-nowrap"
                                      >
                                        <div className="flex items-center gap-1.5">
                                          <span>{col.name}</span>
                                          <span className="text-[10px] text-slate-500 font-normal">
                                            ({col.type})
                                          </span>
                                        </div>
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/70 font-mono text-slate-200">
                                  {result.resultRelation.rows.length === 0 ? (
                                    <tr>
                                      <td
                                        colSpan={result.resultRelation.columns.length + 1}
                                        className="px-4 py-8 text-center text-slate-400 font-sans"
                                      >
                                        Conjunto vacío (∅) — La consulta es válida pero ninguna
                                        tupla satisface la condición.
                                      </td>
                                    </tr>
                                  ) : (
                                    result.resultRelation.rows.map((row, idx) => (
                                      <tr
                                        key={idx}
                                        className="hover:bg-indigo-950/20 transition-colors"
                                      >
                                        <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                                        {result.resultRelation!.columns.map((col) => {
                                          const val = row[col.name];
                                          return (
                                            <td
                                              key={col.name}
                                              className="px-4 py-2.5 whitespace-nowrap"
                                            >
                                              {val === null || val === undefined ? (
                                                <span className="text-slate-500 italic">NULL</span>
                                              ) : typeof val === 'boolean' ? (
                                                <span
                                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                                    val
                                                      ? 'bg-emerald-500/15 text-emerald-300'
                                                      : 'bg-slate-800 text-slate-400'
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

                  {resultTab === 'steps' && (
                    <div className="space-y-3">
                      {!result || result.steps.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          No hay pasos de ejecución registrados para la consulta actual.
                        </p>
                      ) : (
                        result.steps.map((step, idx) => {
                          const isExpanded = expandedStepId === step.id;
                          return (
                            <div
                              key={step.id}
                              className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedStepId(isExpanded ? null : step.id)
                                }
                                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-900/60 transition"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-bold flex items-center justify-center">
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-white">
                                        {step.operation}
                                      </span>
                                      <code className="text-[11px] font-mono text-indigo-300 bg-slate-900 px-2 py-0.5 rounded">
                                        {step.expression}
                                      </code>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                      {step.description}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded bg-slate-900 text-[11px] font-mono text-slate-300">
                                    {step.rowCount} tuplas
                                  </span>
                                  <ChevronRight
                                    className={`w-4 h-4 text-slate-400 transition-transform ${
                                      isExpanded ? 'rotate-90' : ''
                                    }`}
                                  />
                                </div>
                              </button>

                              {isExpanded && step.outputColumns.length > 0 && (
                                <div className="p-3 border-t border-slate-800 overflow-x-auto">
                                  <table className="w-full text-xs text-left font-mono">
                                    <thead>
                                      <tr className="border-b border-slate-800 text-slate-400">
                                        {step.outputColumns.map((col) => (
                                          <th key={col} className="px-3 py-1.5">
                                            {col}
                                          </th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/50 text-slate-300">
                                      {step.outputRows.slice(0, 10).map((r, rIdx) => (
                                        <tr key={rIdx}>
                                          {step.outputColumns.map((col) => (
                                            <td key={col} className="px-3 py-1.5">
                                              {String(r[col] ?? 'NULL')}
                                            </td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {resultTab === 'equivalences' && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-400">
                        Traducciones formales equivalentes generadas por el motor de equivalencias
                        de SetQuery (Teorema de Codd):
                      </p>
                      {result?.equivalentTranslations ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {(
                            [
                              {
                                key: 'ra',
                                label: 'Álgebra Relacional (RA)',
                                lang: 'RA' as QueryLanguage,
                                val: result.equivalentTranslations.ra,
                              },
                              {
                                key: 'trc',
                                label: 'Cálculo Relacional de Tuplas (TRC)',
                                lang: 'TRC' as QueryLanguage,
                                val: result.equivalentTranslations.trc,
                              },
                              {
                                key: 'drc',
                                label: 'Cálculo Relacional de Dominios (DRC)',
                                lang: 'DRC' as QueryLanguage,
                                val: result.equivalentTranslations.drc,
                              },
                              {
                                key: 'sql',
                                label: 'Consulta SQL DML Equivalente',
                                lang: 'SQL_DML' as QueryLanguage,
                                val: result.equivalentTranslations.sql,
                              },
                            ] as const
                          ).map((item) => (
                            <div
                              key={item.key}
                              className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-indigo-300">
                                  {item.label}
                                </span>
                                <Layers className="w-3.5 h-3.5 text-slate-500" />
                              </div>
                              <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap break-words bg-slate-900/70 p-2.5 rounded-lg border border-slate-800/80">
                                {item.val ?? 'N/A'}
                              </pre>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Evalúa una consulta de selección/proyección para ver sus equivalencias.
                        </p>
                      )}
                    </div>
                  )}

                  {resultTab === 'inspect' && inspectedTable && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-white font-mono">
                            Tabla: {inspectedTable.name} ({inspectedTable.rows.length} tuplas)
                          </h3>
                          <p className="text-xs text-slate-400">{inspectedTable.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickExperimentTable(inspectedTable)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Consultar esta tabla ahora</span>
                        </button>
                      </div>

                      <div className="overflow-x-auto border border-slate-800 rounded-xl">
                        <table className="w-full text-xs text-left border-collapse font-mono">
                          <thead>
                            <tr className="bg-slate-950 border-b border-slate-800 text-slate-300">
                              {inspectedTable.columns.map((c) => (
                                <th key={c.name} className="px-3.5 py-2.5">
                                  {c.name}{' '}
                                  <span className="text-[10px] text-slate-500 font-normal">
                                    ({c.type})
                                  </span>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 text-slate-200">
                            {inspectedTable.rows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-slate-800/40">
                                {inspectedTable.columns.map((c) => (
                                  <td key={c.name} className="px-3.5 py-2">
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
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-6 text-xs text-slate-500">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong className="text-slate-300">SetQuery — AlgebraDB</strong> · Motor Relacional Open
            Source (Licencia MIT) · React + TypeScript + Vite (Deploy Ready para Vercel)
          </div>
          <div>
            Álgebra Relacional · Cálculo de Tuplas · Cálculo de Dominios · SQL DML · SQL DDL ·
            Exportación <code>.mkd</code>
          </div>
        </div>
      </footer>

      {/* .mkd Export Modal */}
      <MkdExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        currentResult={result}
        savedQueries={savedQueries}
        presetName={currentPreset.name}
        tables={tables}
      />
    </div>
  );
}

export default App;
