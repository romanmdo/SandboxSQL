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
import type { QueryLanguage } from '../types/database';

interface DocumentationViewProps {
  onTryExample: (language: QueryLanguage, query: string, presetId?: string) => void;
}

export const DocumentationView: React.FC<DocumentationViewProps> = ({ onTryExample }) => {
  const [activeSection, setActiveSection] = useState<
    'overview' | 'ra' | 'trc' | 'drc' | 'sql_dml' | 'sql_ddl' | 'mkd'
  >('overview');

  const sections = [
    { id: 'overview', label: 'Arquitectura & Teorema de Codd', icon: Cpu },
    { id: 'ra', label: '1. Álgebra Relacional (RA)', icon: Sparkles },
    { id: 'trc', label: '2. Cálculo de Tuplas (TRC)', icon: Layers },
    { id: 'drc', label: '3. Cálculo de Dominios (DRC)', icon: Code2 },
    { id: 'sql_dml', label: '4. Consultas SQL DML', icon: Terminal },
    { id: 'sql_ddl', label: '5. Consultas SQL DDL', icon: Database },
    { id: 'mkd', label: '6. Exportación .mkd & Open Source', icon: FileDown },
  ] as const;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar Nav */}
      <aside className="lg:col-span-3 space-y-2">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm mb-3">
            <BookOpen className="w-4 h-4" />
            <span>Manual Técnico SetQuery</span>
          </div>
          <nav className="space-y-1">
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-500/20 rounded-xl p-4 text-xs text-slate-300 space-y-2">
          <p className="font-semibold text-indigo-300">Acceso Instantáneo (Sin Sesión)</p>
          <p className="text-slate-400 leading-relaxed">
            SetQuery ejecuta su motor relacional 100% en el navegador (Client-Side In-Memory
            Engine). No requiere registro ni inicio de sesión, y conserva tu progreso localmente.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-6">
        {activeSection === 'overview' && (
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 mb-2">
                Documentación Oficial · AlgebraDB v1.0
              </span>
              <h2 className="text-2xl font-bold text-white">
                SetQuery (AlgebraDB): Motor Multi-Paradigma de Bases de Datos Relacionales
              </h2>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                <strong>AlgebraDB</strong> ( a través de su interfaz interactiva{' '}
                <strong>SetQuery</strong>) es un entorno web de código abierto diseñado para la
                experimentación, enseñanza y verificación formal de consultas sobre el Modelo
                Relacional propuesto por <em>Edgar F. Codd (1970)</em>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4">
                <h3 className="text-indigo-400 font-semibold text-sm mb-1">
                  Paradigma Procedural
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong>Álgebra Relacional (RA):</strong> Especifica <em>cómo</em> construir la
                  relación resultado aplicando una secuencia anidada de operadores sobre conjuntos (
                  <code>σ, π, ρ, ⋈, ∪, ∩, −, ×, ÷</code>).
                </p>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4">
                <h3 className="text-cyan-400 font-semibold text-sm mb-1">
                  Paradigma Declarativo Formal
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong>Cálculo de Tuplas (TRC) y Dominios (DRC):</strong> Especifican{' '}
                  <em>qué</em> propiedades lógicas de primer orden deben cumplir las tuplas o
                  dominios buscados (<code>{'{ t | P(t) }'}</code> y{' '}
                  <code>{'{ <x₁, x₂> | P(x₁, x₂) }'}</code>).
                </p>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4">
                <h3 className="text-amber-400 font-semibold text-sm mb-1">
                  Estándar Industrial SQL
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong>SQL DML &amp; DDL:</strong> Manipulación de datos (<code>SELECT</code>,{' '}
                  <code>JOIN</code>, <code>GROUP BY</code>, <code>INSERT</code>,{' '}
                  <code>UPDATE</code>, <code>DELETE</code>) y definición de esquemas (
                  <code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>,{' '}
                  <code>TRUNCATE</code>).
                </p>
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-semibold text-white">
                Teorema de Equivalencia de Codd en SetQuery
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                El Teorema de Codd demuestra que el <strong>Álgebra Relacional Básica</strong>, el{' '}
                <strong>Cálculo Relacional de Tuplas Seguro</strong> y el{' '}
                <strong>Cálculo Relacional de Dominios Seguro</strong> tienen exactamente el mismo
                poder expresivo. Por ello, cada vez que evalúas una consulta en SetQuery, el motor
                genera automáticamente:
              </p>
              <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                <li>
                  <strong>Árbol y Traza Paso a Paso:</strong> Inspección de relaciones intermedias
                  y cardinalidad en cada nodo de evaluación.
                </li>
                <li>
                  <strong>Traducciones Equivalentes:</strong> Conversión cruzada entre RA, TRC, DRC
                  y SQL para comparar cómo se expresa la misma consulta en cada formalismo.
                </li>
                <li>
                  <strong>Exportación en formato .mkd:</strong> Descarga directa de reportes y
                  cuadernos de consultas en archivos Markdown extendidos (<code>.mkd</code>).
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeSection === 'ra' && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-white">
              1. Guía de Sintaxis: Álgebra Relacional (RA)
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              El evaluador de Álgebra Relacional de SetQuery soporta tanto símbolos matemáticos
              Unicode (insertables con un clic desde la barra de símbolos) como alias en texto
              ASCII. Todas las operaciones aplican semántica estricta de conjuntos (sin tuplas
              duplicadas).
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                    <th className="p-2.5">Operador</th>
                    <th className="p-2.5">Notación Matemática</th>
                    <th className="p-2.5">Alias ASCII</th>
                    <th className="p-2.5">Semántica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  <tr>
                    <td className="p-2.5 font-medium text-indigo-300">Selección</td>
                    <td className="p-2.5 font-mono">σ_{'{condición}'}(R)</td>
                    <td className="p-2.5 font-mono">sigma[cond](R) / select[cond](R)</td>
                    <td className="p-2.5">Filtra filas que cumplen el predicado booleano.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium text-indigo-300">Proyección</td>
                    <td className="p-2.5 font-mono">π_{'{c1, c2}'}(R)</td>
                    <td className="p-2.5 font-mono">pi[c1, c2](R) / project[c1, c2](R)</td>
                    <td className="p-2.5">Extrae columnas específicas eliminando duplicados.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium text-indigo-300">Renombramiento</td>
                    <td className="p-2.5 font-mono">ρ_{'{S(a1, a2)}'}(R)</td>
                    <td className="p-2.5 font-mono">rho[S](R) / rename[old-&gt;new](R)</td>
                    <td className="p-2.5">Renombra la relación y/o sus atributos.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium text-indigo-300">Reunión Natural</td>
                    <td className="p-2.5 font-mono">R ⋈ S</td>
                    <td className="p-2.5 font-mono">R join S</td>
                    <td className="p-2.5">Igualdad automática en atributos homónimos.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium text-indigo-300">Reunión Theta</td>
                    <td className="p-2.5 font-mono">R ⋈_{'{cond}'} S</td>
                    <td className="p-2.5 font-mono">R join[cond] S</td>
                    <td className="p-2.5">Producto cartesiano filtrado por condición θ.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium text-indigo-300">Unión / Intersección / Dif.</td>
                    <td className="p-2.5 font-mono">R ∪ S · R ∩ S · R − S</td>
                    <td className="p-2.5 font-mono">union · intersect · diff</td>
                    <td className="p-2.5">Operaciones de conjuntos (requieren aridad compatible).</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium text-indigo-300">División Relacional</td>
                    <td className="p-2.5 font-mono">R ÷ S</td>
                    <td className="p-2.5 font-mono">R div S · R / S</td>
                    <td className="p-2.5">Tuplas de R asociadas con TODAS las tuplas de S.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-200">Ejemplos Interactivos</h3>
              {[
                {
                  title: 'Selección, Reunión Natural y Proyección Anidada',
                  query:
                    'π_{nombre, titulo, nota_final}(σ_{nota_final >= 9.0}(Estudiante ⋈ Inscripcion ⋈ Curso))',
                },
                {
                  title: 'División Relacional (Estudiantes que aprobaron todos los cursos troncales)',
                  query: 'π_{id_est, id_curso}(Inscripcion) ÷ CursoTroncal',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-medium text-indigo-300">{ex.title}</p>
                    <code className="text-xs font-mono text-slate-200 mt-1 block">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('RA', ex.query, 'universidad')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium shrink-0 transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Probar en Editor
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'trc' && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-white">
              2. Guía de Sintaxis: Cálculo Relacional de Tuplas (TRC)
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              En el Cálculo Relacional de Tuplas una consulta tiene la forma{' '}
              <code className="text-cyan-300">{'{ t.a1, t.a2 | P(t) }'}</code>, donde{' '}
              <code>t</code> es una variable de tupla vinculada a una relación mediante{' '}
              <code>Relacion(t)</code> o <code>t ∈ Relacion</code>, y <code>P(t)</code> es una
              fórmula lógica de primer orden con conectivos (<code>∧, ∨, ¬, →</code>) y
              cuantificadores (<code>∃, ∀</code>).
            </p>

            <div className="space-y-3">
              {[
                {
                  title: 'Variables de tupla libres y condiciones múltiples',
                  query:
                    "{ t.id_est, t.nombre, t.promedio | Estudiante(t) ∧ t.carrera = 'Ingeniería en Sistemas' ∧ t.promedio >= 9.0 }",
                },
                {
                  title: 'Fórmula con Cuantificador Existencial (∃)',
                  query:
                    '{ e.nombre, e.carrera | Estudiante(e) ∧ ∃i (Inscripcion(i) ∧ i.id_est = e.id_est ∧ i.nota_final >= 9.5) }',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-medium text-cyan-300">{ex.title}</p>
                    <code className="text-xs font-mono text-slate-200 mt-1 block">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('TRC', ex.query, 'universidad')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium shrink-0 transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Probar en Editor
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'drc' && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-white">
              3. Guía de Sintaxis: Cálculo Relacional de Dominios (DRC)
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              En el Cálculo Relacional de Dominios las variables toman valores de los atributos
              individuales (dominios) en lugar de tuplas enteras:{' '}
              <code className="text-emerald-300">
                {'{ <x1, x2, ...> | Relacion(x1, x2, _, c4) ∧ condición }'}
              </code>
              . Puedes usar el comodín <code>_</code> para posiciones de dominio anónimas,
              compartir variables entre relaciones para realizar reuniones (joins) o escribir
              cuantificadores explícitos <code>∃v1, v2 (...)</code>.
            </p>

            <div className="space-y-3">
              {[
                {
                  title: 'Cuantificación existencial explícita sobre atributos',
                  query:
                    '{ <cod, tit, depto> | ∃cred, cup (Curso(cod, tit, cred, depto, cup) ∧ cred = 6) }',
                },
                {
                  title: 'Join por variable de dominio compartida (id) y comodines (_)',
                  query:
                    '{ <nom, curso, nota> | Estudiante(id, nom, _, _, _, _) ∧ Inscripcion(id, curso, _, nota) ∧ nota >= 9.2 }',
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-medium text-emerald-300">{ex.title}</p>
                    <code className="text-xs font-mono text-slate-200 mt-1 block">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('DRC', ex.query, 'universidad')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium shrink-0 transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Probar en Editor
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'sql_dml' && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-white">
              4. Guía de Sintaxis: Consultas SQL DML
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              El motor SQL DML de SetQuery evalúa consultas analíticas{' '}
              <code>SELECT [DISTINCT] ... FROM ... JOIN ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT</code>{' '}
              con funciones de agregación (<code>COUNT, SUM, AVG, MIN, MAX</code>), subconsultas{' '}
              <code>IN (SELECT ...)</code>, operadores de conjunto (<code>UNION, INTERSECT, EXCEPT</code>)
              y sentencias transaccionales que modifican las tablas en tiempo real (
              <code>INSERT INTO</code>, <code>UPDATE</code>, <code>DELETE FROM</code>).
            </p>

            <div className="space-y-3">
              {[
                {
                  title: 'Consulta Analítica con GROUP BY, COUNT, AVG y ORDER BY',
                  query:
                    'SELECT carrera, COUNT(*) AS total_alumnos, AVG(promedio) AS promedio_carrera FROM Estudiante GROUP BY carrera ORDER BY promedio_carrera DESC;',
                },
                {
                  title: 'Inserción de una nueva tupla (INSERT INTO)',
                  query:
                    "INSERT INTO Estudiante (id_est, nombre, carrera, semestre, promedio, becado) VALUES (115, 'Valentina Quiroga', 'Ingeniería en Sistemas', 8, 9.8, true);",
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-medium text-amber-300">{ex.title}</p>
                    <code className="text-xs font-mono text-slate-200 mt-1 block">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('SQL_DML', ex.query, 'universidad')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium shrink-0 transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Probar en Editor
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'sql_ddl' && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-white">
              5. Guía de Sintaxis: Consultas SQL DDL
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Las sentencias SQL DDL permiten definir nuevas relaciones o alterar la estructura de
              las tablas precargadas en la sesión activa. Puedes crear tablas con{' '}
              <code>CREATE TABLE</code>, agregar, renombrar o quitar columnas con{' '}
              <code>ALTER TABLE</code>, vaciar datos con <code>TRUNCATE TABLE</code> o eliminar
              relaciones con <code>DROP TABLE</code>. En cualquier momento puedes restaurar el
              dataset original con el botón <strong>Restaurar Datos</strong>.
            </p>

            <div className="space-y-3">
              {[
                {
                  title: 'Crear una nueva tabla con restricciones (CREATE TABLE)',
                  query:
                    'CREATE TABLE Laboratorio (id_lab INTEGER PRIMARY KEY, nombre_lab VARCHAR NOT NULL, edificio VARCHAR, capacidad INTEGER DEFAULT 25);',
                },
                {
                  title: 'Añadir una columna con valor por defecto (ALTER TABLE ADD COLUMN)',
                  query:
                    "ALTER TABLE Curso ADD COLUMN modalidad VARCHAR DEFAULT 'Presencial';",
                },
              ].map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-medium text-rose-300">{ex.title}</p>
                    <code className="text-xs font-mono text-slate-200 mt-1 block">{ex.query}</code>
                  </div>
                  <button
                    onClick={() => onTryExample('SQL_DDL', ex.query, 'universidad')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium shrink-0 transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Probar en Editor
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'mkd' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">
              6. Exportación de Consultas en Formato .mkd &amp; Despliegue en Vercel
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              SetQuery permite exportar tanto una consulta individual como todo tu cuaderno de
              experimentos en un archivo con extensión <code>.mkd</code> (Markdown Query Document).
              El archivo generado incluye:
            </p>
            <ul className="list-disc list-inside text-xs text-slate-400 space-y-1.5">
              <li>Metadatos de ejecución (fecha, esquema, paradigma, tiempo en milisegundos).</li>
              <li>Bloque de código con la expresión original evaluada.</li>
              <li>Traducciones equivalentes en Álgebra Relacional, TRC, DRC y SQL.</li>
              <li>Tabla de tuplas resultantes formateada en Markdown estándar.</li>
              <li>Traza paso a paso de los operadores ejecutados y resumen del esquema activo.</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

