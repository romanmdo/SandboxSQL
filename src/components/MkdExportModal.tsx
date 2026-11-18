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
  const [filename, setFilename] = useState('setquery-consulta.mkd');
  const [customTitle, setCustomTitle] = useState(
    'Reporte de Evaluación Relacional — SetQuery (AlgebraDB)'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 dark:bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-900 dark:text-white">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Exportar en Formato .mkd
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Documento Markdown con metadatos, fórmulas y tablas de resultados
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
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
                    setFilename('setquery-consulta.mkd');
                  }}
                  className={`px-3 py-2 rounded-lg font-medium border text-center transition ${
                    exportMode === 'single'
                      ? 'bg-black dark:bg-white border-black dark:border-white text-white dark:text-black font-semibold'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 disabled:opacity-40'
                  }`}
                >
                  Consulta Actual
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportMode('notebook');
                    setFilename('setquery-cuaderno.mkd');
                  }}
                  className={`px-3 py-2 rounded-lg font-medium border text-center transition ${
                    exportMode === 'notebook'
                      ? 'bg-black dark:bg-white border-black dark:border-white text-white dark:text-black font-semibold'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Cuaderno ({savedQueries.length})
                </button>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nombre de archivo (.mkd)
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:border-black dark:focus:border-white"
                placeholder="setquery-export.mkd"
              />
            </div>
          </div>

          {exportMode === 'single' && (
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Título del reporte
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-black dark:focus:border-white"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">
                Vista previa del contenido
              </span>
              <span className="font-mono text-slate-400 dark:text-slate-500">
                {mkdContent.split('\n').length} líneas · {(mkdContent.length / 1024).toFixed(1)} KB
              </span>
            </div>
            <pre className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 font-mono text-slate-700 dark:text-slate-300 overflow-x-auto max-h-56 leading-relaxed whitespace-pre-wrap select-all">
              {mkdContent}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar texto</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-xs font-semibold shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar .mkd</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
