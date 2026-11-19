import type {
  CellValue,
  ColumnSchema,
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
} from './predicateEvaluator.ts';

interface VariableBinding {
  varName: string;
  tableName: string;
  table: RelationTable;
}

export function evaluateTupleCalculus(
  rawQuery: string,
  tables: RelationTable[]
): QueryEvaluationResult {
  const startTime = performance.now();
  const query = rawQuery.trim().replace(/;+\s*$/, '');

  if (!query) {
    return {
      success: false,
      language: 'TRC',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: 0,
      steps: [],
      error: {
        title: 'Expresión TRC vacía',
        detail: 'Ingresa una expresión de Cálculo Relacional de Tuplas del tipo { t | Condición(t) }.',
        hint: "Ejemplo: { t.nombre, t.promedio | Estudiante(t) ∧ t.promedio >= 9.0 }",
      },
    };
  }

  try {
    // Strip optional outer { ... }
    const inner =
      query.startsWith('{') && query.endsWith('}') ? query.slice(1, -1).trim() : query;

    const barIdx = findTopLevelBar(inner);
    if (barIdx === -1) {
      throw new Error(
        "Formato inválido en Cálculo de Tuplas: falta el separador '|' entre las variables objetivo y la fórmula lógica. Ejemplo: { t.nombre | Estudiante(t) ∧ t.promedio > 8 }"
      );
    }

    const targetRaw = inner.slice(0, barIdx).trim();
    const formulaRaw = inner.slice(barIdx + 1).trim();

    if (!targetRaw || !formulaRaw) {
      throw new Error(
        'Tanto la lista de proyección a la izquierda de "|" como la fórmula a la derecha son obligatorias.'
      );
    }

    // Extract free variable range predicates from the top-level conjunction
    const { bindings, remainingFormula } = extractFreeVariableBindings(formulaRaw, tables);
    if (bindings.length === 0) {
      throw new Error(
        'La fórmula debe vincular al menos una variable de tupla libre a una relación existente, por ejemplo: Estudiante(t) o t ∈ Estudiante.'
      );
    }

    const steps: ExecutionStep[] = [];

    // Step 1: Domain binding for free tuple variables
    for (const b of bindings) {
      steps.push({
        id: `trc-bind-${b.varName}`,
        operation: `Dominio de Tupla (${b.varName} ∈ ${b.table.name})`,
        expression: `${b.table.name}(${b.varName})`,
        description: `Vincula la variable de tupla '${b.varName}' a las ${b.table.rows.length} tuplas de la relación '${b.table.name}'.`,
        outputColumns: b.table.columns.map((c) => `${b.varName}.${c.name}`),
        outputRows: b.table.rows.map((r) => prefixRow(b.varName, r)),
        rowCount: b.table.rows.length,
      });
    }

    // Build cartesian candidate environments for free tuple variables
    let environments: TupleRow[] = [{}];
    for (const b of bindings) {
      const nextEnvs: TupleRow[] = [];
      for (const env of environments) {
        for (const row of b.table.rows) {
          const combined: TupleRow = { ...env };
          for (const [col, val] of Object.entries(row)) {
            combined[`${b.varName}.${col}`] = val;
            // Also keep unqualified if not colliding
            if (!(col in combined)) {
              combined[col] = val;
            }
          }
          nextEnvs.push(combined);
        }
      }
      environments = nextEnvs;
    }

    // Step 2: Filter environments by evaluating the TRC formula (including ∃ and ∀ quantifiers!)
    const matchedEnvs = environments.filter((env) =>
      evaluateTRCFormula(remainingFormula, env, tables)
    );

    steps.push({
      id: 'trc-filter',
      operation: 'Evaluación de Fórmula Lógica P(t)',
      expression: remainingFormula || 'true',
      description: `Evalúa el predicado y cuantificadores (∃, ∀) sobre ${environments.length} combinaciones posibles, reteniendo ${matchedEnvs.length} tuplas válidas.`,
      outputColumns: Object.keys(environments[0] ?? {}).filter((k) => k.includes('.')),
      outputRows: matchedEnvs,
      rowCount: matchedEnvs.length,
    });

    // Step 3: Project target attributes
    const targetSpecs = splitCommaList(targetRaw);
    const outputColumns: ColumnSchema[] = [];
    const projectors: Array<{ outName: string; extractor: (env: TupleRow) => CellValue }> = [];
    const usedColNames = new Set<string>();

    for (const spec of targetSpecs) {
      const cleanSpec = spec.replace(/^[<(]|[>)]$/g, '').trim();
      const asMatch = cleanSpec.match(/^(.+?)\s+(?:AS|->|→)\s+([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)$/i);
      const exprPart = asMatch ? asMatch[1].trim() : cleanSpec;
      const explicitAlias = asMatch ? asMatch[2].trim() : null;

      // Check if exprPart is in bracket format like t[cod_auto] or t[cod_auto)
      const bracketTarget = exprPart.match(
        /^([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\[\s*['"]?([^\s[\]()"'"]+)['"]?[\]\)]?$/
      );
      const normalizedExpr = bracketTarget
        ? `${bracketTarget[1]}.${bracketTarget[2]}`
        : exprPart;

      // Check if exprPart is a bare tuple variable name (e.g. "t")
      const wholeBinding = bindings.find(
        (b) => b.varName.toLowerCase() === normalizedExpr.toLowerCase()
      );

      if (wholeBinding && !explicitAlias) {
        for (const col of wholeBinding.table.columns) {
          const outColName = usedColNames.has(col.name)
            ? `${wholeBinding.varName}.${col.name}`
            : col.name;
          usedColNames.add(outColName);
          outputColumns.push({ ...col, name: outColName });
          const scopedKey = `${wholeBinding.varName}.${col.name}`;
          projectors.push({
            outName: outColName,
            extractor: (env) => env[scopedKey] ?? null,
          });
        }
      } else {
        const dotParts = normalizedExpr.split('.');
        let colMeta: ColumnSchema | undefined;
        if (dotParts.length === 2) {
          const b = bindings.find(
            (bind) => bind.varName.toLowerCase() === dotParts[0].toLowerCase()
          );
          if (!b) {
            throw new Error(
              `La variable de tupla '${dotParts[0]}' en '${exprPart}' no está declarada en la fórmula.`
            );
          }
          colMeta = b.table.columns.find(
            (c) => c.name.toLowerCase() === dotParts[1].toLowerCase()
          );
          if (!colMeta) {
            const avail = b.table.columns.map((c) => c.name).join(', ');
            throw new Error(
              `El atributo '${dotParts[1]}' no existe en la relación '${b.table.name}'. Atributos disponibles: ${avail}.`
            );
          }
        } else {
          for (const b of bindings) {
            const found = b.table.columns.find(
              (c) => c.name.toLowerCase() === normalizedExpr.toLowerCase()
            );
            if (found) {
              colMeta = found;
              break;
            }
          }
        }

        const baseOutName =
          explicitAlias ?? (dotParts.length === 2 ? dotParts[1] : normalizedExpr);
        const outColName = usedColNames.has(baseOutName) ? exprPart : baseOutName;
        usedColNames.add(outColName);

        outputColumns.push({
          name: outColName,
          type: colMeta?.type ?? 'VARCHAR',
          primaryKey: colMeta?.primaryKey,
        });
        projectors.push({
          outName: outColName,
          extractor: (env) => resolveTerm(exprPart, { row: env }),
        });
      }
    }

    const outColNames = outputColumns.map((c) => c.name);
    const rawProjected = matchedEnvs.map((env) => {
      const r: TupleRow = {};
      for (const p of projectors) {
        r[p.outName] = p.extractor(env);
      }
      return r;
    });

    const finalRows = deduplicateRows(rawProjected, outColNames);

    steps.push({
      id: 'trc-project',
      operation: 'Construcción del Conjunto Resultado',
      expression: `{ ${targetRaw} }`,
      description: `Construye las tuplas objetivo [${outColNames.join(', ')}] y aplica semántica de conjunto (${finalRows.length} tuplas únicas).`,
      outputColumns: outColNames,
      outputRows: finalRows,
      rowCount: finalRows.length,
    });

    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const translations = buildEquivalentFromTRC(query, bindings, outColNames, remainingFormula);

    return {
      success: true,
      language: 'TRC',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      resultRelation: {
        name: 'Resultado_TRC',
        columns: outputColumns,
        rows: finalRows,
      },
      message: `Cálculo Relacional de Tuplas evaluado correctamente (${finalRows.length} tuplas).`,
      equivalentTranslations: translations,
      steps,
    };
  } catch (err) {
    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const msg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      language: 'TRC',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      steps: [],
      error: {
        title: 'Error en Cálculo Relacional de Tuplas (TRC)',
        detail: msg,
        hint: 'Sintaxis esperada: { t.col1, t.col2 | Relacion(t) ∧ condición } o con cuantificadores: { e.nombre | Estudiante(e) ∧ ∃i (Inscripcion(i) ∧ i.id_est = e.id_est) }.',
      },
    };
  }
}

function prefixRow(varName: string, row: TupleRow): TupleRow {
  const out: TupleRow = {};
  for (const [k, v] of Object.entries(row)) {
    out[`${varName}.${k}`] = v;
  }
  return out;
}

function findTopLevelBar(expr: string): number {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(' || ch === '[' || ch === '{' || ch === '<') depth++;
      else if (ch === ')' || ch === ']' || ch === '}' || ch === '>') depth = Math.max(0, depth - 1);
      else if (ch === '|' && depth === 0 && expr[i + 1] !== '|') {
        return i;
      }
    }
  }
  return -1;
}

function extractFreeVariableBindings(
  formulaRaw: string,
  tables: RelationTable[]
): { bindings: VariableBinding[]; remainingFormula: string } {
  const conjuncts = splitByTopLevelKeyword(formulaRaw, ['∧', '&&', 'AND']);
  const bindings: VariableBinding[] = [];
  const remaining: string[] = [];

  for (const c of conjuncts) {
    const clean =
      c.startsWith('(') && c.endsWith(')') && isBalancedParens(c.slice(1, -1))
        ? c.slice(1, -1).trim()
        : c.trim();

    // Pattern 1: Relacion(t)
    const relCallMatch = clean.match(/^([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\s*\(\s*([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\s*\)$/);
    // Pattern 2: t ∈ Relacion or t in Relacion
    const inRelMatch = clean.match(/^([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\s+(?:∈|\bin\b)\s+([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)$/i);

    if (relCallMatch) {
      const relName = relCallMatch[1];
      const varName = relCallMatch[2];
      const table = tables.find((t) => t.name.toLowerCase() === relName.toLowerCase());
      if (!table) {
        const avail = tables.map((t) => t.name).join(', ');
        throw new Error(`La relación '${relName}' no existe. Tablas disponibles: ${avail}.`);
      }
      bindings.push({ varName, tableName: table.name, table });
    } else if (inRelMatch) {
      const varName = inRelMatch[1];
      const relName = inRelMatch[2];
      const table = tables.find((t) => t.name.toLowerCase() === relName.toLowerCase());
      if (!table) {
        const avail = tables.map((t) => t.name).join(', ');
        throw new Error(`La relación '${relName}' no existe. Tablas disponibles: ${avail}.`);
      }
      bindings.push({ varName, tableName: table.name, table });
    } else {
      remaining.push(c);
    }
  }

  return {
    bindings,
    remainingFormula: remaining.join(' ∧ '),
  };
}

function evaluateTRCFormula(
  formulaRaw: string,
  env: TupleRow,
  tables: RelationTable[]
): boolean {
  const expr = formulaRaw.trim();
  if (!expr) return true;

  if (expr.startsWith('(') && expr.endsWith(')') && isBalancedParens(expr.slice(1, -1))) {
    return evaluateTRCFormula(expr.slice(1, -1), env, tables);
  }

  // 1. Implication (→, ->, =>)
  const impParts = splitByTopLevelKeyword(expr, ['→', '->', '=>']);
  if (impParts.length === 2) {
    return (
      !evaluateTRCFormula(impParts[0], env, tables) ||
      evaluateTRCFormula(impParts[1], env, tables)
    );
  }

  // 2. Disjunction (∨, OR, ||)
  const orParts = splitByTopLevelKeyword(expr, ['∨', '||', 'OR']);
  if (orParts.length > 1) {
    return orParts.some((p) => evaluateTRCFormula(p, env, tables));
  }

  // 3. Conjunction (∧, AND, &&)
  const andParts = splitByTopLevelKeyword(expr, ['∧', '&&', 'AND']);
  if (andParts.length > 1) {
    return andParts.every((p) => evaluateTRCFormula(p, env, tables));
  }

  // 4. Negation (¬, NOT, !)
  if (expr.startsWith('¬')) {
    return !evaluateTRCFormula(expr.slice(1), env, tables);
  }
  if (/^not\s+/i.test(expr)) {
    return !evaluateTRCFormula(expr.replace(/^not\s+/i, ''), env, tables);
  }

  // 5. Quantifiers:
  // Form A: (∃v ∈ Rel)(Formula) or ∃v ∈ Rel (Formula) or ∃v ∈ Rel [Formula] or ∃v ∈ Rel : Formula
  const quantBoundMatch = expr.match(
    /^(?:(∃|∀|\bexists\b|\bforall\b)\s*([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\s*(?:∈|\bin\b)\s*([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\s*(?:\(([\s\S]+?)\)?|\[([\s\S]+?)\]|:\s*([\s\S]+))|\((∃|∀|\bexists\b|\bforall\b)\s*([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\s*(?:∈|\bin\b)\s*([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\)\s*(?:\(([\s\S]+?)\)?|\[([\s\S]+?)\]))$/i
  );
  if (quantBoundMatch) {
    const qSym = (quantBoundMatch[1] ?? quantBoundMatch[7]).toLowerCase();
    const isExistential = qSym === '∃' || qSym === 'exists';
    const varName = quantBoundMatch[2] ?? quantBoundMatch[8];
    const relName = quantBoundMatch[3] ?? quantBoundMatch[9];
    const body = (quantBoundMatch[4] ?? quantBoundMatch[5] ?? quantBoundMatch[6] ?? quantBoundMatch[10] ?? quantBoundMatch[11]).trim();

    const table = tables.find((t) => t.name.toLowerCase() === relName.toLowerCase());
    if (!table) {
      throw new Error(`La relación '${relName}' en el cuantificador no existe.`);
    }

    const tester = (row: TupleRow) => {
      const nextEnv: TupleRow = { ...env, ...prefixRow(varName, row) };
      return evaluateTRCFormula(body, nextEnv, tables);
    };

    return isExistential ? table.rows.some(tester) : table.rows.every(tester);
  }

  const quantSimpleMatch = expr.match(
    /^(∃|∀|\bexists\b|\bforall\b)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([\s\S]+)\)$/i
  );
  if (quantSimpleMatch && isBalancedParens(quantSimpleMatch[3])) {
    const qSym = quantSimpleMatch[1].toLowerCase();
    const isExistential = qSym === '∃' || qSym === 'exists';
    const varName = quantSimpleMatch[2];
    const body = quantSimpleMatch[3].trim();

    // Find which relation varName is bound to inside body: Relacion(varName)
    const relRegex = new RegExp(`\\b([a-zA-Z_][a-zA-Z0-9_]*)\\s*\\(\\s*${varName}\\s*\\)`, 'i');
    const inRegex = new RegExp(`\\b${varName}\\s+(?:∈|in)\\s+([a-zA-Z_][a-zA-Z0-9_]*)`, 'i');
    const relMatch = body.match(relRegex) ?? body.match(inRegex);

    if (!relMatch) {
      throw new Error(
        `La variable cuantificada '${varName}' debe especificar su relación de dominio dentro del cuantificador, por ejemplo: ${quantSimpleMatch[1]}${varName} (Relacion(${varName}) ∧ ...).`
      );
    }

    const relName = relMatch[1];
    const table = tables.find((t) => t.name.toLowerCase() === relName.toLowerCase());
    if (!table) {
      throw new Error(`La relación '${relName}' referenciada por '${varName}' no existe.`);
    }

    // Replace Relacion(varName) with true inside body
    const cleanedBody = body
      .replace(relRegex, 'true')
      .replace(inRegex, 'true');

    const tester = (row: TupleRow) => {
      const nextEnv: TupleRow = { ...env, ...prefixRow(varName, row) };
      return evaluateTRCFormula(cleanedBody, nextEnv, tables);
    };

    return isExistential ? table.rows.some(tester) : table.rows.every(tester);
  }

  // 6. Range predicate inside formula (if any left)
  const relPredMatch = expr.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\)$/);
  if (relPredMatch) {
    return true;
  }

  // 7. Standard scalar comparison predicate
  return evaluatePredicate(expr, env);
}

function buildEquivalentFromTRC(
  query: string,
  bindings: VariableBinding[],
  outCols: string[],
  remainingFormula: string
): EquivalentTranslations {
  const relNames = bindings.map((b) => b.tableName);
  const fromClause = bindings.map((b) => `${b.tableName} ${b.varName}`).join(', ');
  const sqlWhere = remainingFormula
    .replace(/∧/g, 'AND')
    .replace(/∨/g, 'OR')
    .replace(/¬/g, 'NOT ')
    .replace(/([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\[\s*['"]?([^\s[\]()"'"]+)['"]?[\]\)]/g, '$1.$2');

  const normalizedRaFormula = remainingFormula.replace(
    /([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\[\s*['"]?([^\s[\]()"'"]+)['"]?[\]\)]/g,
    '$1.$2'
  );
  const raJoin = relNames.join(' × ');
  const raBase = normalizedRaFormula ? `σ(${normalizedRaFormula})(${raJoin})` : raJoin;

  return {
    trc: query,
    ra: `π(${outCols.join(', ')})(${raBase})`,
    drc: `{ <${outCols.join(', ')}> | ${bindings
      .map((b) => `${b.tableName}(...)`)
      .join(' ∧ ')}${remainingFormula ? ` ∧ ${remainingFormula}` : ''} }`,
    sql: `SELECT DISTINCT ${outCols.join(', ')} FROM ${fromClause}${
      sqlWhere ? ` WHERE ${sqlWhere}` : ''
    };`,
  };
}
