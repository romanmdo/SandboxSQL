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
    'overview' | 'ra' | 'trc' | 'drc' | 'sql_dml' | 'sql_ddl' | 'mkd' | 'biblio'
  >('overview');

  const sections = [
    { id: 'overview', label: 'Arquitectura & Codd', icon: Cpu },
    { id: 'ra', label: '1. Álgebra Relacional', icon: Sparkles },
    { id: 'trc', label: '2. Cálculo de Tuplas', icon: Layers },
    { id: 'drc', label: '3. Cálculo de Dominios', icon: Code2 },
    { id: 'sql_dml', label: '4. SQL DML', icon: Terminal },
    { id: 'sql_ddl', label: '5. SQL DDL', icon: Database },
    { id: 'mkd', label: '6. Exportación .mkd', icon: FileDown },
    { id: 'biblio', label: '7. Bibliografía Oficial', icon: BookOpen },
  ] as const;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Sidebar Nav */}
      <aside className="lg:col-span-3 space-y-3">
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-center gap-2 text-neutral-900 dark:text-white font-semibold text-xs mb-2.5 px-1">
            <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
            <span>Guía ChameleonSQL</span>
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
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-black font-semibold shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3.5 text-xs text-neutral-600 dark:text-neutral-400 space-y-1.5 shadow-sm">
          <p className="font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            Sin registro ni servidor
          </p>
          <p className="text-[11px] leading-relaxed">
            ChameleonSQL evalúa las expresiones en memoria en tu navegador. Puedes experimentar con datos ficticios y exportar tus consultas en archivos <code>.mkd</code>.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 shadow-sm space-y-5">
        {activeSection === 'overview' && (
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 mb-2">
                ChameleonSQL · Open Source
              </span>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                ChameleonSQL: Motor de Evaluación Relacional Multi-Paradigma
              </h2>
              <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-1.5 leading-relaxed">
                Diseñado para la experimentación, estudio y verificación de los cinco formalismos del Modelo Relacional:
                Álgebra Relacional procedural, Cálculos declarativos de Tuplas y Dominios, y SQL estándar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-3.5">
                <h3 className="text-neutral-900 dark:text-white font-semibold text-xs mb-1">
                  Álgebra Relacional
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Procedural: especifica <em>cómo</em> obtener el resultado mediante operadores de conjunto (
                  <code>σ, π, ρ, ⋈, ∪, ∩, −, ×, ÷</code>) sin necesidad de guiones bajos.
                </p>
              </div>
              <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-3.5">
                <h3 className="text-neutral-900 dark:text-white font-semibold text-xs mb-1">
                  Cálculo Relacional
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Declarativo: especifica <em>qué</em> propiedades deben satisfacer las tuplas o variables de dominio (
                  <code>TRC</code> y <code>DRC</code>).
                </p>
              </div>
              <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-3.5">
                <h3 className="text-neutral-900 dark:text-white font-semibold text-xs mb-1">
                  SQL Estándar (DML / DDL)
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Consultas <code>SELECT</code>, subconsultas, agrupamiento y mutaciones en vivo sobre el esquema en memoria.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/60 space-y-2">
              <h4 className="font-semibold text-xs text-neutral-900 dark:text-white">
                Teorema de Completitud de Codd
              </h4>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                Edgar F. Codd demostró que el Álgebra Relacional básica y el Cálculo Relacional de primer orden seguro
                poseen el mismo poder expresivo formal. ChameleonSQL traduce automáticamente entre ambos mundos y SQL.
              </p>
            </div>
          </div>
        )}

        {activeSection === 'ra' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              1. Álgebra Relacional (RA)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Los operadores se escriben de manera limpia y directa: <code>σ(condición)(R)</code> y <code>π(columnas)(R)</code>,
              sin necesidad de guiones bajos.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
                <thead className="bg-neutral-100 dark:bg-neutral-900 font-semibold text-neutral-800 dark:text-neutral-200">
                  <tr>
                    <th className="p-2 border-b border-neutral-200 dark:border-neutral-800">Operador</th>
                    <th className="p-2 border-b border-neutral-200 dark:border-neutral-800">Sintaxis Limpia</th>
                    <th className="p-2 border-b border-neutral-200 dark:border-neutral-800">Significado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 font-mono text-[11px]">
                  <tr>
                    <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">σ Selección</td>
                    <td className="p-2">σ(condición)(R)</td>
                    <td className="p-2 font-sans">Filtra tuplas que cumplen el predicado booleano</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">π Proyección</td>
                    <td className="p-2">π(col1, col2)(R)</td>
                    <td className="p-2 font-sans">Extrae columnas y elimina tuplas duplicadas</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">ρ Renombrar</td>
                    <td className="p-2">ρ(NuevoNombre)(R)</td>
                    <td className="p-2 font-sans">Rebautiza la relación o sus atributos</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">⋈ Join Natural</td>
                    <td className="p-2">R ⋈ S</td>
                    <td className="p-2 font-sans">Combina tuplas con valores idénticos en atributos comunes</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">⋈ Theta Join</td>
                    <td className="p-2">R ⋈(condición) S</td>
                    <td className="p-2 font-sans">Reunión condicionada por una expresión explícita</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">∪, ∩, − Conjuntos</td>
                    <td className="p-2">R ∪ S, R ∩ S, R − S</td>
                    <td className="p-2 font-sans">Unión, Intersección y Diferencia de esquemas compatibles</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-emerald-600 dark:text-emerald-400">÷ División</td>
                    <td className="p-2">R ÷ S</td>
                    <td className="p-2 font-sans">Encuentra elementos de R asociados a TODOS los elementos de S</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Ejemplos para probar:</h3>
              {[
                {
                  title: 'Selección simple (P2 Ej 1 Stock)',
                  query: "σ(Mes_Ult_Movim = 'AGOSTO')(Articulo)",
                  presetId: 'p2_ej1_stock',
                },
                {
                  title: 'Join Natural y Proyección (P2 Ej 2 Cursos)',
                  query: 'π(Nombre_y_Apellido, nota)(σ(Cantidad_Maxima_Alumnos = 25)(Curso ⋈ Realiza ⋈ Alumno))',
                  presetId: 'p2_ej2_cursos',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-neutral-900 dark:text-neutral-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('RA', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'trc' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              2. Cálculo Relacional de Tuplas (CRT / TRC)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Estructura canónica: <code className="font-mono text-neutral-900 dark:text-neutral-100">{'{ t | t ∈ Relacion ∧ t[atributo] = valor }'}</code> o con proyección <code className="font-mono text-neutral-900 dark:text-neutral-100">{'{ t[col1], t[col2] | t ∈ Relacion ∧ ... }'}</code>.
              Soporta conectivos lógicos (<code className="font-mono">∧, ∨, ¬, →</code>) y cuantificadores acotados (<code className="font-mono">∃p ∈ R (...), ∀p ∈ R (...)</code>).
            </p>

            <div className="space-y-2 pt-1">
              {[
                {
                  title: 'Consulta con cuantificador acotado ∃ (P2 Ej 4 Autos y Producción)',
                  query: '{ t | t ∈ auto ∧ ∃p ∈ produccion (t[cod_auto] = p[cod_auto] ∧ p[año_produccion] = 2026 ∧ p[mes_produccion] = "Julio") }',
                  presetId: 'p2_ej4_autos',
                },
                {
                  title: 'Selección con condición simple t[col] (P2 Ej 1 Stock)',
                  query: "{ t | t ∈ Articulo ∧ t[Mes_Ult_Movim] = 'AGOSTO' }",
                  presetId: 'p2_ej1_stock',
                },
                {
                  title: 'Proyección por corchetes t[dni] (P2 Ej 2 Cursos)',
                  query: "{ t[dni] | t ∈ Realiza ∧ t[Nombre_Curso] = 'BASES DE DATOS' }",
                  presetId: 'p2_ej2_cursos',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-neutral-900 dark:text-neutral-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('TRC', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'drc' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              3. Cálculo Relacional de Dominios (DRC)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Estructura: <code className="font-mono text-neutral-900 dark:text-neutral-100">{'{ <x1, x2> | Relacion(x1, x2, _, c) ∧ condición }'}</code>.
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
                  className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-neutral-900 dark:text-neutral-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('DRC', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'sql_dml' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              4. SQL DML (Manipulación de Datos)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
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
                  className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-neutral-900 dark:text-neutral-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('SQL_DML', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'sql_ddl' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              5. SQL DDL (Definición de Datos)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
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
                  className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">{ex.title}</p>
                    <code className="text-[11px] font-mono text-neutral-900 dark:text-neutral-100 truncate block mt-0.5">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('SQL_DDL', ex.query, ex.presetId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black text-[11px] font-semibold shrink-0 transition"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Probar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'mkd' && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              6. Exportación en Archivos .mkd
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
              El formato <code>.mkd</code> (Markdown Query Document) guarda la expresión, metadatos, traducciones equivalentes
              y la tabla de resultados. Puedes exportar consultas individuales o el cuaderno completo en un solo clic.
            </p>
          </div>
        )}

        {activeSection === 'biblio' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              7. Bibliografía Oficial de Cátedra
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <img
                src="/silberschatz_book.jpg"
                alt="Fundamentos de Bases de Datos"
                className="w-32 rounded-lg shadow-md border border-neutral-200 dark:border-neutral-700 shrink-0"
              />
              <div className="space-y-2 text-xs">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  Texto Canónico
                </span>
                <h3 className="font-bold text-sm text-neutral-900 dark:text-white">
                  Fundamentos de Bases de Datos (6.ª Edición)
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Abraham Silberschatz, Henry F. Korth, S. Sudarshan · McGraw-Hill Education.
                </p>
                <p className="text-neutral-500 text-[11px] leading-relaxed">
                  Referencia académica oficial para el estudio del modelo relacional, álgebra relacional formal, cálculo de tuplas y dominios, y diseño de consultas SQL avanzadas.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
