import type {
  CellValue,
  ColumnSchema,
  DataType,
  EquivalentTranslations,
  ExecutionStep,
  QueryEvaluationResult,
  RelationTable,
  TupleRow,
} from '../types/database.ts';
import {
  deduplicateRows,
  evaluatePredicate,
  isBalancedParens,
  resolveTerm,
  splitByTopLevelKeyword,
  splitCommaList,
  valuesEqual,
} from './predicateEvaluator.ts';

interface DomainRelationAtom {
  raw: string;
  tableName: string;
  table: RelationTable;
  args: string[];
}

export function evaluateDomainCalculus(
  rawQuery: string,
  tables: RelationTable[]
): QueryEvaluationResult {
  const startTime = performance.now();
  const query = rawQuery.trim().replace(/;+\s*$/, '');

  if (!query) {
    return {
      success: false,
      language: 'DRC',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: 0,
      steps: [],
      error: {
        title: 'Expresión DRC vacía',
        detail:
          'Ingresa una expresión de Cálculo Relacional de Dominios del tipo { <x1, x2> | Condición(x1, x2) }.',
        hint: 'Ejemplo: { <cod, tit, depto> | ∃cred, cup (Curso(cod, tit, cred, depto, cup) ∧ cred = 6) }',
      },
    };
  }

  try {
    const inner =
      query.startsWith('{') && query.endsWith('}') ? query.slice(1, -1).trim() : query;

    const barIdx = findTopLevelBarInDRC(inner);
    if (barIdx === -1) {
      throw new Error(
        "Formato inválido en Cálculo de Dominios: falta el separador '|' entre las variables de dominio <x1, x2, ...> y la fórmula."
      );
    }

    let targetPart = inner.slice(0, barIdx).trim();
    const formulaPart = inner.slice(barIdx + 1).trim();

    if (
      (targetPart.startsWith('<') && targetPart.endsWith('>')) ||
      (targetPart.startsWith('(') && targetPart.endsWith(')'))
    ) {
      targetPart = targetPart.slice(1, -1).trim();
    }

    const targetVars = splitCommaList(targetPart).map((v) => v.trim());
    if (targetVars.length === 0) {
      throw new Error(
        'Debes especificar al menos una variable de dominio objetivo a la izquierda de "|", por ejemplo: <id, nombre>.'
      );
    }

    // Strip outer existential quantifiers ∃v1, v2 (...) so we can unify domain variables across relation atoms
    const unwrappedFormula = unwrapTopLevelExistentials(formulaPart);

    // Split top-level conjunctions into relation atoms R(x1, x2, ...) and filter predicates
    const { atoms, filterConjuncts } = extractDomainAtoms(unwrappedFormula, tables);

    if (atoms.length === 0) {
      throw new Error(
        'La fórmula de Cálculo de Dominios debe contener al menos un predicado de relación posicional, por ejemplo: Curso(cod, tit, cred, depto, cup).'
      );
    }

    const steps: ExecutionStep[] = [];
    const varTypes = new Map<string, DataType>();

    // Unify domain variables across all relation atoms
    let bindings: TupleRow[] = [{}];

    for (const atom of atoms) {
      if (atom.args.length !== atom.table.columns.length) {
        const expectedCols = atom.table.columns.map((c) => c.name).join(', ');
        throw new Error(
          `El predicado '${atom.table.name}(...)' recibió ${atom.args.length} argumentos de dominio, pero la relación '${atom.table.name}' tiene ${atom.table.columns.length} atributos: (${expectedCols}).`
        );
      }

      // Record inferred types for domain variables
      atom.args.forEach((arg, idx) => {
        if (isDomainVariable(arg)) {
          varTypes.set(arg, atom.table.columns[idx].type);
        }
      });

      const nextBindings: TupleRow[] = [];

      for (const currentEnv of bindings) {
        for (const row of atom.table.rows) {
          let matchesAtom = true;
          const candidateEnv: TupleRow = { ...currentEnv };

          for (let idx = 0; idx < atom.args.length; idx++) {
            const arg = atom.args[idx].trim();
            const colSchema = atom.table.columns[idx];
            const cellVal = row[colSchema.name];

            // Wildcard '_' matches any value without binding
            if (arg === '_') {
              continue;
            }

            // Constant literal inside relation predicate (e.g. 'Buenos Aires' or 6)
            if (isLiteralTerm(arg)) {
              const litVal = parseLiteral(arg);
              if (!valuesEqual(cellVal, litVal)) {
                matchesAtom = false;
                break;
              }
              continue;
            }

            // Domain variable: if already bound in currentEnv, must match (equi-join on shared domain variable!)
            if (arg in candidateEnv) {
              if (!valuesEqual(candidateEnv[arg], cellVal)) {
                matchesAtom = false;
                break;
              }
            } else {
              candidateEnv[arg] = cellVal;
            }
          }

          if (matchesAtom) {
            nextBindings.push(candidateEnv);
          }
        }
      }

      bindings = nextBindings;
      const boundVars = Object.keys(bindings[0] ?? {});
      steps.push({
        id: `drc-atom-${atom.tableName}-${steps.length + 1}`,
        operation: `Predicado de Dominio ${atom.tableName}`,
        expression: atom.raw,
        description: `Unifica variables de dominio sobre '${atom.tableName}' (${bindings.length} asignaciones compatibles).`,
        outputColumns: boundVars,
        outputRows: bindings,
        rowCount: bindings.length,
      });
    }

    // Apply remaining filter conditions
    const remainingPred = filterConjuncts.join(' ∧ ');
    const filteredBindings = remainingPred
      ? bindings.filter((env) => evaluateDRCPredicate(remainingPred, env, tables))
      : bindings;

    if (remainingPred) {
      steps.push({
        id: 'drc-filter',
        operation: 'Restricción de Dominios',
        expression: remainingPred,
        description: `Filtra las asignaciones de dominio que satisfacen (${remainingPred}): ${filteredBindings.length} tuplas.`,
        outputColumns: Object.keys(filteredBindings[0] ?? bindings[0] ?? {}),
        outputRows: filteredBindings,
        rowCount: filteredBindings.length,
      });
    }

    // Project target domain variables
    const outputColumns: ColumnSchema[] = [];
    const projectors: Array<{ outName: string; sourceExpr: string }> = [];

    for (const tv of targetVars) {
      const asMatch = tv.match(/^(.+?)\s+(?:AS|->|→)\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i);
      const sourceExpr = asMatch ? asMatch[1].trim() : tv;
      const outName = asMatch ? asMatch[2].trim() : sourceExpr;

      if (
        /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(sourceExpr) &&
        !varTypes.has(sourceExpr)
      ) {
        const declared = Array.from(varTypes.keys()).join(', ');
        throw new Error(
          `La variable de dominio '${sourceExpr}' en <${targetPart}> no aparece vinculada en ningún predicado de relación. Variables vinculadas: ${declared || 'ninguna'}.`
        );
      }

      outputColumns.push({
        name: outName,
        type: varTypes.get(sourceExpr) ?? 'VARCHAR',
      });
      projectors.push({ outName, sourceExpr });
    }

    const outColNames = outputColumns.map((c) => c.name);
    const rawProjected = filteredBindings.map((env) => {
      const r: TupleRow = {};
      for (const p of projectors) {
        r[p.outName] = resolveTerm(p.sourceExpr, { row: env });
      }
      return r;
    });

    const finalRows = deduplicateRows(rawProjected, outColNames);

    steps.push({
      id: 'drc-project',
      operation: 'Proyección de Tupla de Dominios',
      expression: `<${targetVars.join(', ')}>`,
      description: `Extrae la tupla de dominios <${outColNames.join(', ')}> con semántica de conjunto (${finalRows.length} tuplas únicas).`,
      outputColumns: outColNames,
      outputRows: finalRows,
      rowCount: finalRows.length,
    });

    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const translations = buildEquivalentFromDRC(query, atoms, outColNames, remainingPred);

    return {
      success: true,
      language: 'DRC',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      resultRelation: {
        name: 'Resultado_DRC',
        columns: outputColumns,
        rows: finalRows,
      },
      message: `Cálculo Relacional de Dominios evaluado correctamente (${finalRows.length} tuplas).`,
      equivalentTranslations: translations,
      steps,
    };
  } catch (err) {
    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const msg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      language: 'DRC',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      steps: [],
      error: {
        title: 'Error en Cálculo Relacional de Dominios (DRC)',
        detail: msg,
        hint: 'Sintaxis esperada: { <v1, v2> | Relacion(v1, v2, _, v4) ∧ condición } o con cuantificadores { <cod, tit> | ∃cred, dep, cup (Curso(cod, tit, cred, dep, cup) ∧ cred = 6) }.',
      },
    };
  }
}

function findTopLevelBarInDRC(expr: string): number {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
      else if (ch === '|' && depth === 0 && expr[i + 1] !== '|') {
        return i;
      }
    }
  }
  return -1;
}

function unwrapTopLevelExistentials(formula: string): string {
  let curr = formula.trim();
  while (true) {
    if (curr.startsWith('(') && curr.endsWith(')') && isBalancedParens(curr.slice(1, -1))) {
      curr = curr.slice(1, -1).trim();
      continue;
    }
    const match = curr.match(/^(?:∃|\bexists\b)\s*[a-zA-Z0-9_,\s]+\(([\s\S]+)\)$/i);
    if (match && isBalancedParens(match[1])) {
      curr = match[1].trim();
      continue;
    }
    break;
  }
  return curr;
}

function extractDomainAtoms(
  formula: string,
  tables: RelationTable[]
): { atoms: DomainRelationAtom[]; filterConjuncts: string[] } {
  const conjuncts = splitByTopLevelKeyword(formula, ['∧', '&&', 'AND']);
  const atoms: DomainRelationAtom[] = [];
  const filterConjuncts: string[] = [];

  for (const rawC of conjuncts) {
    const c = unwrapTopLevelExistentials(rawC);
    const callMatch = c.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\((.+)\)$/);
    if (callMatch && isBalancedParens(callMatch[2])) {
      const relName = callMatch[1];
      const table = tables.find((t) => t.name.toLowerCase() === relName.toLowerCase());
      if (table) {
        const args = splitCommaList(callMatch[2]);
        atoms.push({
          raw: c,
          tableName: table.name,
          table,
          args,
        });
        continue;
      } else {
        const avail = tables.map((t) => t.name).join(', ');
        throw new Error(
          `El predicado de relación '${relName}' no corresponde a ninguna tabla del esquema. Tablas disponibles: ${avail}.`
        );
      }
    }
    filterConjuncts.push(c);
  }

  return { atoms, filterConjuncts };
}

function evaluateDRCPredicate(
  pred: string,
  env: TupleRow,
  tables: RelationTable[]
): boolean {
  const expr = pred.trim();
  if (!expr) return true;

  if (expr.startsWith('(') && expr.endsWith(')') && isBalancedParens(expr.slice(1, -1))) {
    return evaluateDRCPredicate(expr.slice(1, -1), env, tables);
  }

  // Handle nested existential quantifier in filter if any
  const quantMatch = expr.match(/^(∃|\bexists\b)\s*([a-zA-Z0-9_,\s]+)\(([\s\S]+)\)$/i);
  if (quantMatch && isBalancedParens(quantMatch[3])) {
    const body = quantMatch[3].trim();
    const { atoms, filterConjuncts } = extractDomainAtoms(body, tables);
    if (atoms.length > 0) {
      const atom = atoms[0];
      return atom.table.rows.some((row) => {
        const nextEnv: TupleRow = { ...env };
        for (let i = 0; i < atom.args.length; i++) {
          const arg = atom.args[i].trim();
          const val = row[atom.table.columns[i].name];
          if (arg === '_') continue;
          if (isLiteralTerm(arg)) {
            if (!valuesEqual(val, parseLiteral(arg))) return false;
            continue;
          }
          if (arg in nextEnv && !valuesEqual(nextEnv[arg], val)) {
            return false;
          }
          nextEnv[arg] = val;
        }
        const rem = filterConjuncts.join(' ∧ ');
        return rem ? evaluateDRCPredicate(rem, nextEnv, tables) : true;
      });
    }
  }

  return evaluatePredicate(expr, env);
}

function isLiteralTerm(arg: string): boolean {
  const t = arg.trim();
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    return true;
  }
  if (/^-?\d+(\.\d+)?$/.test(t)) return true;
  const low = t.toLowerCase();
  return low === 'true' || low === 'false' || low === 'null';
}

function parseLiteral(arg: string): CellValue {
  const t = arg.trim();
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    return t.slice(1, -1);
  }
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  const low = t.toLowerCase();
  if (low === 'true') return true;
  if (low === 'false') return false;
  return null;
}

function isDomainVariable(arg: string): boolean {
  const t = arg.trim();
  return t !== '_' && !isLiteralTerm(t) && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(t);
}

function buildEquivalentFromDRC(
  query: string,
  atoms: DomainRelationAtom[],
  outCols: string[],
  remainingPred: string
): EquivalentTranslations {
  const relNames = atoms.map((a) => a.tableName);
  const raJoin = relNames.join(' ⋈ ');
  const raBase = remainingPred ? `σ_{${remainingPred}}(${raJoin})` : raJoin;
  const sqlWhere = remainingPred
    .replace(/∧/g, 'AND')
    .replace(/∨/g, 'OR')
    .replace(/¬/g, 'NOT ');

  return {
    drc: query,
    ra: `π_{${outCols.join(', ')}}(${raBase})`,
    trc: `{ ${outCols.map((c) => `t.${c}`).join(', ')} | ${relNames
      .map((r, i) => `${r}(t${i === 0 ? '' : i + 1})`)
      .join(' ∧ ')}${remainingPred ? ` ∧ ${remainingPred}` : ''} }`,
    sql: `SELECT DISTINCT ${outCols.join(', ')} FROM ${relNames.join(', ')}${
      sqlWhere ? ` WHERE ${sqlWhere}` : ''
    };`,
  };
}
