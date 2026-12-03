import React, { useState } from 'react';
import { Check, Copy, Download, FileCode, X } from 'lucide-react';
import {
  downloadMkdFile,
  generateNotebookMkd,
  generateSingleQueryMkd,
} from '../utils/mkdExporter.ts';
import type {
  QueryEvaluationResult,
  RelationTable,
  SavedQueryEntry,
} from '../types/database.ts';

interface MkdExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentResult: QueryEvaluationResult | null;
  savedQueries: SavedQueryEntry[];
  presetName: string;
  tables: RelationTable[];
}

export const MkdExportModal: React.FC<MkdExportModalProps> = ({
  isOpen,
  onClose,
  currentResult,
  savedQueries,
  presetName,
  tables,
}) => {
  const [exportMode, setExportMode] = useState<'single' | 'notebook'>(
    currentResult ? 'single' : 'notebook'
  );
  const [filename, setFilename] = useState('sandboxsql-consulta.mkd');
  const [customTitle, setCustomTitle] = useState(
    'Reporte de Evaluación Relacional — SandboxSQL'
  );
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const mkdContent =
    exportMode === 'single' && currentResult
      ? generateSingleQueryMkd(currentResult, presetName, tables, customTitle)
      : generateNotebookMkd(savedQueries, presetName, tables);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(mkdContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadMkdFile(mkdContent, filename);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 dark:bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2DDD0] dark:border-slate-800 bg-[#F3EFE6] dark:bg-[#0b162c]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800/70 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Exportar en Formato .mkd
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Documento Markdown estructurado con fórmulas, metadatos y resultados
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-sky-100/70 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Contenido a exportar
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!currentResult}
                  onClick={() => {
                    setExportMode('single');
                    setFilename('sandboxsql-consulta.mkd');
                  }}
                  className={`px-3 py-2 rounded-lg font-medium border text-center transition ${
                    exportMode === 'single'
                      ? 'bg-sky-500 dark:bg-sky-500 border-sky-500 dark:border-sky-500 text-white dark:text-slate-950 font-semibold'
                      : 'bg-white dark:bg-[#0a1529] border-sky-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 disabled:opacity-40'
                  }`}
                >
                  Consulta Actual
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportMode('notebook');
                    setFilename('sandboxsql-cuaderno.mkd');
                  }}
                  className={`px-3 py-2 rounded-lg font-medium border text-center transition ${
                    exportMode === 'notebook'
                      ? 'bg-sky-500 dark:bg-sky-500 border-sky-500 dark:border-sky-500 text-white dark:text-slate-950 font-semibold'
                      : 'bg-white dark:bg-[#0a1529] border-sky-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Cuaderno ({savedQueries.length})
                </button>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nombre de archivo
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F3EFE6] dark:bg-[#020617] border border-[#DDD7C8] dark:border-slate-800 text-slate-900 dark:text-slate-100 font-mono text-xs focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
              />
            </div>
          </div>

          {exportMode === 'single' && (
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Título del documento
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Título personalizado..."
                className="w-full px-3 py-2 rounded-lg bg-[#F3EFE6] dark:bg-[#020617] border border-[#DDD7C8] dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-medium text-slate-700 dark:text-slate-300">
                Vista previa del archivo (.mkd)
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {mkdContent.split('\n').length} líneas
              </span>
            </div>
            <pre className="p-3.5 rounded-xl bg-[#F3EFE6] dark:bg-[#020617] border border-[#E2DDD0] dark:border-slate-800 font-mono text-[11px] text-slate-800 dark:text-slate-200 max-h-56 overflow-y-auto leading-relaxed select-all">
              {mkdContent}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[#E2DDD0] dark:border-slate-800 bg-[#F3EFE6] dark:bg-[#0b162c]">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 dark:border-slate-700 hover:bg-sky-100/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-sky-500" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar texto</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold shadow-xs transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar .mkd</span>
          </button>
        </div>
      </div>
    </div>
  );
};
