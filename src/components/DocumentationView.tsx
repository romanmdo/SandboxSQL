import React, { useState } from 'react';
import {
  BookOpen,
  Code2,
  Cpu,
  Database,
  FileDown,
  Layers,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { QueryLanguage } from '../types/database.ts';

interface DocumentationViewProps {
  onTryExample: (language: QueryLanguage, query: string, presetId?: string) => void;
}

export const DocumentationView: React.FC<DocumentationViewProps> = ({ onTryExample }) => {
  const [activeSection, setActiveSection] = useState<
    'overview' | 'ra' | 'trc' | 'drc' | 'sql_dml' | 'sql_ddl' | 'mkd'
  >('overview');

  const sections = [
    { id: 'overview', label: 'Arquitectura & Codd', icon: Cpu },
    { id: 'ra', label: '1. Álgebra Relacional', icon: Sparkles },
    { id: 'trc', label: '2. Cálculo de Tuplas', icon: Layers },
    { id: 'drc', label: '3. Cálculo de Dominios', icon: Code2 },
    { id: 'sql_dml', label: '4. SQL DML', icon: Terminal },
    { id: 'sql_ddl', label: '5. SQL DDL', icon: Database },
    { id: 'mkd', label: '6. Exportación .mkd', icon: FileDown },
  ] as const;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Sidebar Nav */}
      <aside className="lg:col-span-3 space-y-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold text-xs mb-2.5 px-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Documentación SetQuery</span>
          </div>
          <nav className="space-y-1">
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs font-medium transition ${
                    isActive
                      ? 'bg-black dark:bg-white text-white dark:text-black font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-600 dark:text-slate-400 space-y-1.5 shadow-sm">
          <p className="font-semibold text-slate-800 dark:text-slate-200">Sin autenticación</p>
          <p className="text-[11px] leading-relaxed">
            SetQuery procesa todas las expresiones 100% en el navegador en memoria (Zero-Auth Sandbox).
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-5">
        {activeSection === 'overview' && (
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 mb-2">
                AlgebraDB v1.0 · Open Source
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                SetQuery: Motor de Evaluación Relacional Multi-Paradigma
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-xs mt-1.5 leading-relaxed">
                Diseñado para la experimentación, estudio y verificación de los cinco formalismos del Modelo Relacional:
                Álgebra Relacional procedural, Cálculos declarativos de Tuplas y Dominios, y SQL estándar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
                <h3 className="text-slate-900 dark:text-white font-semibold text-xs mb-1">
                  Álgebra Relacional
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Procedural: especifica <em>cómo</em> obtener el resultado mediante operadores de conjunto (
                  <code>σ, π, ρ, ⋈, ∪, ∩, −, ×, ÷</code>).
                </p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
                <h3 className="text-cyan-600 dark:text-cyan-400 font-semibold text-xs mb-1">
                  Cálculo Relacional
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Declarativo formal: especifica <em>qué</em> propiedades deben satisfacer las tuplas (TRC) o dominios (DRC).
                </p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
                <h3 className="text-amber-600 dark:text-amber-400 font-semibold text-xs mb-1">
                  SQL DML &amp; DDL
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Estándar industrial para consulta (`SELECT`, `JOIN`, `GROUP BY`) y definición (`CREATE`, `ALTER`, `DROP`).
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Equivalencia de Codd &amp; Exportación .mkd
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Toda consulta evaluada genera automáticamente el árbol de operaciones paso a paso y la traducción equivalente
                entre los distintos paradigmas, con exportación nativa a archivos Markdown extendidos (<code>.mkd</code>).
              </p>
            </div>
          </div>
        )}

        {activeSection === 'ra' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              1. Álgebra Relacional (RA)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Soporta operadores matemáticos Unicode y sintaxis ASCII equivalente. Todas las relaciones operan con semántica estricta de conjuntos (sin duplicados).
            </p>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950">
                    <th className="p-2">Operador</th>
                    <th className="p-2">Matemático</th>
                    <th className="p-2">ASCII</th>
                    <th className="p-2">Descripción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                  <tr>
                    <td className="p-2 font-sans font-medium text-slate-900 dark:text-white">Selección</td>
                    <td className="p-2">σ_{'{cond}'}(R)</td>
                    <td className="p-2">sigma[cond](R)</td>
                    <td className="p-2 font-sans">Filtra filas por condición lógica.</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium text-slate-900 dark:text-white">Proyección</td>
                    <td className="p-2">π_{'{cols}'}(R)</td>
                    <td className="p-2">pi[cols](R)</td>
                    <td className="p-2 font-sans">Extrae columnas y elimina duplicados.</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium text-slate-900 dark:text-white">Renombramiento</td>
                    <td className="p-2">ρ_{'{S}'}(R)</td>
                    <td className="p-2">rho[S](R)</td>
                    <td className="p-2 font-sans">Renombra la relación o atributos.</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium text-slate-900 dark:text-white">Reunión Natural</td>
                    <td className="p-2">R ⋈ S</td>
                    <td className="p-2">R join S</td>
                    <td className="p-2 font-sans">Reunión por atributos homónimos.</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium text-slate-900 dark:text-white">Reunión Theta</td>
                    <td className="p-2">R ⋈_{'{cond}'} S</td>
                    <td className="p-2">R join[cond] S</td>
                    <td className="p-2 font-sans">Producto cruz filtrado por condición.</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium text-slate-900 dark:text-white">Conjuntos</td>
                    <td className="p-2">R ∪ S · R ∩ S · R − S</td>
                    <td className="p-2">union · intersect · diff</td>
                    <td className="p-2 font-sans">Unión, intersección y diferencia.</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-sans font-medium text-slate-900 dark:text-white">División</td>
                    <td className="p-2">R ÷ S</td>
                    <td className="p-2">R div S</td>
                    <td className="p-2 font-sans">Tuplas de R asociadas a todas las de S.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">Ejemplos para probar:</h3>
              {[
                {
                  title: 'Selección simple (P2 Ej 1 Stock)',
                  query: "σ_{Mes_Ult_Movim = 'AGOSTO'}(Articulo)",
                  presetId: 'p2_ej1_stock',
                },
                {
                  title: 'Join Natural y Proyección (P2 Ej 2 Cursos)',
                  query: 'π_{Nombre_y_Apellido, nota}(σ_{Cantidad_Maxima_Alumnos = 25}(Curso ⋈ Realiza ⋈ Alumno))',
                  presetId: 'p2_ej2_cursos',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-slate-900 dark:text-slate-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('RA', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'trc' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              2. Cálculo Relacional de Tuplas (TRC)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Estructura: <code className="font-mono text-slate-900 dark:text-slate-100">{'{ t.col1, t.col2 | Relacion(t) ∧ condición }'}</code>.
              Soporta conectivos lógicos (<code className="font-mono">∧, ∨, ¬, →</code>) y cuantificadores (<code className="font-mono">∃, ∀</code>).
            </p>

            <div className="space-y-2 pt-1">
              {[
                {
                  title: 'Selección con condición simple (P2 Ej 1)',
                  query: "{t | Articulo(t) ∧ t.Mes_Ult_Movim = 'AGOSTO'}",
                  presetId: 'p2_ej1_stock',
                },
                {
                  title: 'Cuantificador Existencial ∃ (P2 Ej 2)',
                  query: "{t | ∃r (Realiza(r) ∧ r.Nombre_Curso = 'BASES DE DATOS' ∧ t.dni = r.dni)}",
                  presetId: 'p2_ej2_cursos',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-slate-900 dark:text-slate-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('TRC', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'drc' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              3. Cálculo Relacional de Dominios (DRC)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Estructura: <code className="font-mono text-slate-900 dark:text-slate-100">{'{ <x1, x2> | Relacion(x1, x2, _, c) ∧ condición }'}</code>.
              Las variables corresponden a posiciones de atributos; el comodín <code className="font-mono">_</code> ignora posiciones.
            </p>

            <div className="space-y-2 pt-1">
              {[
                {
                  title: 'Cuantificación existencial sobre atributos (P2 Ej 2)',
                  query: "{<dni> | ∃c, n (Realiza(c, dni, n) ∧ c = 'BASES DE DATOS')}",
                  presetId: 'p2_ej2_cursos',
                },
                {
                  title: 'Filtro de fecha en reservas (P2 Ej 8)',
                  query: "{<cod, nom> | ∃th, f, cli (habitaciones(cod, nom, th) ∧ reserva(f, cod, cli) ∧ f >= '2026-07-01' ∧ f <= '2026-07-31')}",
                  presetId: 'p2_ej8_hotel',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-slate-900 dark:text-slate-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('DRC', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'sql_dml' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              4. SQL DML (Manipulación de Datos)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Soporta `SELECT` con `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`, `UNION/INTERSECT/EXCEPT`,
              y sentencias mutacionales `INSERT INTO`, `UPDATE`, `DELETE FROM`.
            </p>

            <div className="space-y-2 pt-1">
              {[
                {
                  title: 'Filtrado y ordenamiento (P2 Ej 1)',
                  query: 'SELECT nro_art, descripcion, cantidad, Stock_Min FROM Articulo WHERE cantidad <= Stock_Min ORDER BY cantidad ASC;',
                  presetId: 'p2_ej1_stock',
                },
                {
                  title: 'Join relacional con filtro (P2 Ej 2)',
                  query: 'SELECT a.Nombre_y_Apellido, r.nota FROM Alumno a JOIN Realiza r ON a.dni = r.dni WHERE r.Nombre_Curso = \'BASES DE DATOS\';',
                  presetId: 'p2_ej2_cursos',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-slate-900 dark:text-slate-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('SQL_DML', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'sql_ddl' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              5. SQL DDL (Definición de Datos)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Modifica la estructura del catálogo en memoria: `CREATE TABLE`, `ALTER TABLE (ADD / DROP / RENAME COLUMN)`,
              `TRUNCATE TABLE` y `DROP TABLE`. El botón <em>Restaurar</em> regresa el esquema a su estado original en cualquier momento.
            </p>

            <div className="space-y-2 pt-1">
              {[
                {
                  title: 'Agregar columna a tabla existente (P2 Ej 1)',
                  query: "ALTER TABLE Articulo ADD COLUMN proveedor_habitual VARCHAR DEFAULT 'Distribuidora Central';",
                  presetId: 'p2_ej1_stock',
                },
                {
                  title: 'Creación de nueva tabla (P2 Ej 2)',
                  query: 'CREATE TABLE Aula (nro_aula INTEGER PRIMARY KEY, capacidad INTEGER, edificio VARCHAR);',
                  presetId: 'p2_ej2_cursos',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-slate-900 dark:text-slate-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('SQL_DDL', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'mkd' && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              6. Exportación en Archivos .mkd
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              El formato <code>.mkd</code> (Markdown Query Document) guarda la expresión, metadatos, traducciones equivalentes
              y la tabla de resultados. Puedes exportar consultas individuales o el cuaderno completo en un solo clic.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
