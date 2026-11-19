import type {
  QueryEvaluationResult,
  QueryLanguage,
  RelationTable,
} from '../types/database.ts';
import { evaluateDomainCalculus } from './domainCalculus.ts';
import { evaluateRelationalAlgebra } from './relationalAlgebra.ts';
import { evaluateSQL } from './sqlEngine.ts';
import { evaluateTupleCalculus } from './tupleCalculus.ts';

export function evaluateChameleonQuery(
  query: string,
  language: QueryLanguage,
  tables: RelationTable[]
): QueryEvaluationResult {
  switch (language) {
    case 'RA':
      return evaluateRelationalAlgebra(query, tables);
    case 'TRC':
      return evaluateTupleCalculus(query, tables);
    case 'DRC':
      return evaluateDomainCalculus(query, tables);
    case 'SQL_DML':
      return evaluateSQL(query, tables, 'SQL_DML');
    case 'SQL_DDL':
      return evaluateSQL(query, tables, 'SQL_DDL');
  }
}

export const LANGUAGE_METADATA: Record<
  QueryLanguage,
  {
    id: QueryLanguage;
    label: string;
    shortLabel: string;
    badgeColor: string;
    formulaSymbol: string;
    placeholder: string;
    description: string;
    quickSymbols: Array<{ symbol: string; insert: string; title: string }>;
  }
> = {
  RA: {
    id: 'RA',
    label: 'Álgebra Relacional',
    shortLabel: 'Álgebra Rel.',
    badgeColor: 'bg-black text-white dark:bg-white dark:text-black',
    formulaSymbol: 'π · σ · ⋈',
    placeholder:
      'π(id_est, nombre, promedio)(σ(promedio >= 9.0)(Estudiante))',
    description:
      'Lenguaje procedural formal basado en operadores de teoría de conjuntos y operadores relacionales puros (σ, π, ρ, ⋈, ∪, ∩, −, ×, ÷).',
    quickSymbols: [
      { symbol: 'σ', insert: 'σ(condicion)(Tabla)', title: 'Selección σ(condición)(R)' },
      { symbol: 'π', insert: 'π(col1, col2)(Tabla)', title: 'Proyección π(columnas)(R)' },
      { symbol: 'ρ', insert: 'ρ(NuevoNombre)(Tabla)', title: 'Renombramiento ρ(Nuevo)(R)' },
      { symbol: '⋈', insert: ' ⋈ ', title: 'Reunión Natural (⋈)' },
      { symbol: '⋈(θ)', insert: ' ⋈(a = b) ', title: 'Reunión Theta con condición ⋈(condición)' },
      { symbol: '∪', insert: ' ∪ ', title: 'Unión de Conjuntos (∪)' },
      { symbol: '∩', insert: ' ∩ ', title: 'Intersección de Conjuntos (∩)' },
      { symbol: '−', insert: ' − ', title: 'Diferencia de Conjuntos (−)' },
      { symbol: '×', insert: ' × ', title: 'Producto Cartesiano (×)' },
      { symbol: '÷', insert: ' ÷ ', title: 'División Relacional (÷)' },
      { symbol: '⟕', insert: ' ⟕ ', title: 'Left Outer Join (⟕)' },
      { symbol: '⟖', insert: ' ⟖ ', title: 'Right Outer Join (⟖)' },
      { symbol: '⟗', insert: ' ⟗ ', title: 'Full Outer Join (⟗)' },
      { symbol: '∧', insert: ' ∧ ', title: 'Conjunción Lógica (AND)' },
      { symbol: '∨', insert: ' ∨ ', title: 'Disyunción Lógica (OR)' },
      { symbol: '¬', insert: '¬', title: 'Negación Lógica (NOT)' },
      { symbol: '≥', insert: ' >= ', title: 'Mayor o igual' },
      { symbol: '≤', insert: ' <= ', title: 'Menor o igual' },
      { symbol: '≠', insert: ' != ', title: 'Distinto de' },
    ],
  },
  TRC: {
    id: 'TRC',
    label: 'Cálculo Relacional de Tuplas',
    shortLabel: 'Cálc. Tuplas',
    badgeColor: 'from-cyan-500 to-blue-600',
    formulaSymbol: '{ t | P(t) }',
    placeholder:
      '{ t | t ∈ auto ∧ ∃p ∈ produccion (t[cod_auto] = p[cod_auto] ∧ p[año_produccion] = 2026 ∧ p[mes_produccion] = "Julio") }',
    description:
      'Lenguaje declarativo no procedural basado en lógica de predicados de primer orden donde las variables representan tuplas enteras con indexación t[atributo] o t.atributo.',
    quickSymbols: [
      { symbol: '{ t | t ∈ R }', insert: '{ t | t ∈ Relacion ∧ t[atributo] = \'valor\' }', title: 'Plantilla CRT estándar' },
      { symbol: 't[col]', insert: 't[columna]', title: 'Atributo por corchete t[col]' },
      { symbol: '∈', insert: ' ∈ ', title: 'Pertenencia a relación (∈)' },
      { symbol: '∃p ∈ R', insert: '∃p ∈ Relacion (t[id] = p[id] ∧ )', title: 'Cuantificador existencial acotado (∃)' },
      { symbol: '∀p ∈ R', insert: '∀p ∈ Relacion (t[id] = p[id] → )', title: 'Cuantificador universal acotado (∀)' },
      { symbol: '∧', insert: ' ∧ ', title: 'Conjunción (AND)' },
      { symbol: '∨', insert: ' ∨ ', title: 'Disyunción (OR)' },
      { symbol: '¬', insert: '¬', title: 'Negación (NOT)' },
      { symbol: '→', insert: ' → ', title: 'Implicación Lógica (→)' },
      { symbol: '=', insert: ' = ', title: 'Igualdad' },
      { symbol: '≠', insert: ' != ', title: 'Distinto de' },
      { symbol: '≥', insert: ' >= ', title: 'Mayor o igual' },
      { symbol: '≤', insert: ' <= ', title: 'Menor o igual' },
    ],
  },
  DRC: {
    id: 'DRC',
    label: 'Cálculo Relacional de Dominios',
    shortLabel: 'Cálc. Dominios',
    badgeColor: 'from-emerald-500 to-teal-600',
    formulaSymbol: '{ <x₁, x₂> | P }',
    placeholder:
      '{ <cod, tit, depto> | ∃cred, cup (Curso(cod, tit, cred, depto, cup) ∧ cred = 6) }',
    description:
      'Lenguaje declarativo donde las variables recorren el dominio de atributos individuales en lugar de tuplas completas.',
    quickSymbols: [
      { symbol: '{ <x> | P }', insert: '{ <x1, x2> | Relacion(x1, x2, _) ∧  }', title: 'Plantilla DRC' },
      { symbol: '<x₁, x₂>', insert: '<x1, x2>', title: 'Tupla de variables de dominio' },
      { symbol: '_', insert: '_', title: 'Comodín de dominio anónimo (_)' },
      { symbol: '∃', insert: '∃v1, v2 ()', title: 'Cuantificador Existencial (∃)' },
      { symbol: '∀', insert: '∀v1 ()', title: 'Cuantificador Universal (∀)' },
      { symbol: '∧', insert: ' ∧ ', title: 'Conjunción (AND)' },
      { symbol: '∨', insert: ' ∨ ', title: 'Disyunción (OR)' },
      { symbol: '¬', insert: '¬', title: 'Negación (NOT)' },
      { symbol: '→', insert: ' → ', title: 'Implicación (→)' },
    ],
  },
  SQL_DML: {
    id: 'SQL_DML',
    label: 'Consultas SQL DML',
    shortLabel: 'SQL DML',
    badgeColor: 'from-amber-500 to-orange-600',
    formulaSymbol: 'SELECT · DML',
    placeholder:
      'SELECT carrera, COUNT(*) AS total, AVG(promedio) AS prom FROM Estudiante GROUP BY carrera ORDER BY prom DESC;',
    description:
      'Lenguaje de Manipulación de Datos SQL: consultas SELECT (JOIN, WHERE, GROUP BY, HAVING, ORDER BY, agregaciones) y mutaciones INSERT, UPDATE y DELETE.',
    quickSymbols: [
      { symbol: 'SELECT', insert: 'SELECT * FROM ', title: 'Consulta SELECT' },
      { symbol: 'WHERE', insert: ' WHERE ', title: 'Filtro WHERE' },
      { symbol: 'INNER JOIN', insert: ' INNER JOIN  ON ', title: 'INNER JOIN' },
      { symbol: 'GROUP BY', insert: ' GROUP BY ', title: 'Agrupación GROUP BY' },
      { symbol: 'ORDER BY', insert: ' ORDER BY  DESC', title: 'Ordenamiento ORDER BY' },
      { symbol: 'COUNT(*)', insert: 'COUNT(*)', title: 'Conteo de filas' },
      { symbol: 'AVG()', insert: 'AVG()', title: 'Promedio numérico' },
      { symbol: 'INSERT INTO', insert: 'INSERT INTO Tabla (col1, col2) VALUES (val1, val2);', title: 'Insertar tupla' },
      { symbol: 'UPDATE', insert: 'UPDATE Tabla SET col = val WHERE id = 1;', title: 'Actualizar tuplas' },
      { symbol: 'DELETE', insert: 'DELETE FROM Tabla WHERE id = 1;', title: 'Eliminar tuplas' },
    ],
  },
  SQL_DDL: {
    id: 'SQL_DDL',
    label: 'Consultas SQL DDL',
    shortLabel: 'SQL DDL',
    badgeColor: 'from-rose-500 to-pink-600',
    formulaSymbol: 'CREATE · DDL',
    placeholder:
      'CREATE TABLE Laboratorio (id_lab INTEGER PRIMARY KEY, nombre_lab VARCHAR NOT NULL, capacidad INTEGER DEFAULT 25);',
    description:
      'Lenguaje de Definición de Datos SQL: creación, modificación estructural, truncado y eliminación de tablas del esquema en memoria.',
    quickSymbols: [
      {
        symbol: 'CREATE TABLE',
        insert:
          'CREATE TABLE NuevaTabla (id INTEGER PRIMARY KEY, nombre VARCHAR NOT NULL, activo BOOLEAN DEFAULT true);',
        title: 'Crear nueva tabla',
      },
      {
        symbol: 'ALTER ADD',
        insert: "ALTER TABLE Curso ADD COLUMN modalidad VARCHAR DEFAULT 'Presencial';",
        title: 'Agregar columna',
      },
      {
        symbol: 'ALTER DROP',
        insert: 'ALTER TABLE Curso DROP COLUMN cupo;',
        title: 'Eliminar columna',
      },
      {
        symbol: 'ALTER RENAME',
        insert: 'ALTER TABLE Curso RENAME COLUMN titulo TO nombre_asignatura;',
        title: 'Renombrar columna',
      },
      {
        symbol: 'TRUNCATE',
        insert: 'TRUNCATE TABLE Inscripcion;',
        title: 'Vaciar tuplas de una tabla',
      },
      {
        symbol: 'DROP TABLE',
        insert: 'DROP TABLE IF EXISTS CursoTroncal;',
        title: 'Eliminar tabla del esquema',
      },
    ],
  },
};
