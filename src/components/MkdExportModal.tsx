import React, { useState } from 'react';
import { Check, Copy, Download, FileCode, X } from 'lucide-react';
import {
  downloadMkdFile,
  generateNotebookMkd,
  generateSingleQueryMkd,
} from '../utils/mkdExporter';
import type {
  QueryEvaluationResult,
  RelationTable,
  SavedQueryEntry,
} from '../types/database';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Exportar Consultas en Formato .mkd
              </h3>
              <p className="text-xs text-slate-400">
                Genera un documento Markdown formal (.mkd) con expresiones, equivalencias y
                relaciones resultantes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Modo de Exportación
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!currentResult}
                  onClick={() => {
                    setExportMode('single');
                    setFilename('setquery-consulta.mkd');
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    exportMode === 'single'
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-40'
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
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition ${
                    exportMode === 'notebook'
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Cuaderno ({savedQueries.length})
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Nombre del Archivo (.mkd)
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                placeholder="setquery-export.mkd"
              />
            </div>
          </div>

          {exportMode === 'single' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Título del Reporte
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-400">
                Vista Previa del Archivo .mkd
              </span>
              <span className="text-[11px] font-mono text-indigo-400">
                {mkdContent.split('\n').length} líneas · {(mkdContent.length / 1024).toFixed(2)} KB
              </span>
            </div>
            <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 overflow-x-auto max-h-72 leading-relaxed whitespace-pre-wrap">
              {mkdContent}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>¡Copiado al portapapeles!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar contenido .mkd</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 transition"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Archivo .mkd</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

