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
  const [filename, setFilename] = useState('chameleonsql-consulta.mkd');
  const [customTitle, setCustomTitle] = useState(
    'Reporte de Evaluación Relacional — ChameleonSQL'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                Exportar en Formato .mkd
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Documento Markdown estructurado con fórmulas, metadatos y resultados
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Contenido a exportar
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!currentResult}
                  onClick={() => {
                    setExportMode('single');
                    setFilename('chameleonsql-consulta.mkd');
                  }}
                  className={`px-3 py-2 rounded-lg font-medium border text-center transition ${
                    exportMode === 'single'
                      ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white dark:text-black font-semibold'
                      : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 disabled:opacity-40'
                  }`}
                >
                  Consulta Actual
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportMode('notebook');
                    setFilename('chameleonsql-cuaderno.mkd');
                  }}
                  className={`px-3 py-2 rounded-lg font-medium border text-center transition ${
                    exportMode === 'notebook'
                      ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white dark:text-black font-semibold'
                      : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  Cuaderno ({savedQueries.length})
                </button>
              </div>
            </div>

            <div>
              <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Nombre de archivo
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 font-mono text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>
          </div>

          {exportMode === 'single' && (
            <div>
              <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Título del documento
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Título personalizado..."
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-medium text-neutral-700 dark:text-neutral-300">
                Vista previa del archivo (.mkd)
              </label>
              <span className="text-[11px] text-neutral-400 font-mono">
                {mkdContent.split('\n').length} líneas
              </span>
            </div>
            <pre className="p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 font-mono text-[11px] text-neutral-800 dark:text-neutral-200 max-h-56 overflow-y-auto leading-relaxed select-all">
              {mkdContent}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900/60">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-medium transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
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
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black font-semibold shadow-xs transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar .mkd</span>
          </button>
        </div>
      </div>
    </div>
  );
};
