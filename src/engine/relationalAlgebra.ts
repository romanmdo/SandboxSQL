import type {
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
  splitCommaList,
  valuesEqual,
} from './predicateEvaluator.ts';

interface InternalRelation {
  name: string;
  columns: ColumnSchema[];
  rows: TupleRow[];
  step: ExecutionStep;
}

let stepCounter = 0;
function nextStepId(): string {
  stepCounter += 1;
  return `ra-step-${stepCounter}`;
}

export function evaluateRelationalAlgebra(
  rawQuery: string,
  tables: RelationTable[]
): QueryEvaluationResult {
  const startTime = performance.now();
  stepCounter = 0;
  const query = rawQuery.trim().replace(/;+\s*$/, '');

  if (!query) {
    return {
      success: false,
      language: 'RA',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: 0,
      steps: [],
      error: {
        title: 'Expresión vacía',
        detail: 'Ingresa una expresión de Álgebra Relacional para evaluar.',
        hint: 'Ejemplo: π_{nombre, promedio}(σ_{promedio >= 9.0}(Estudiante))',
      },
    };
  }

  try {
    const evaluated = evalRAExpr(query, tables);
    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const stepsFlat = flattenSteps(evaluated.step);
    const translations = buildEquivalentFromRA(query, evaluated);

    return {
      success: true,
      language: 'RA',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      resultRelation: {
        name: evaluated.name,
        columns: evaluated.columns,
        rows: evaluated.rows,
      },
      message: `Álgebra Relacional evaluada correctamente (${evaluated.rows.length} tuplas resultantes).`,
      equivalentTranslations: translations,
      steps: stepsFlat,
    };
  } catch (err) {
    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const msg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      language: 'RA',
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      steps: [],
      error: {
        title: 'Error de sintaxis o semántica en Álgebra Relacional',
        detail: msg,
        hint: 'Verifica que los nombres de relaciones y atributos existan y que los paréntesis estén balanceados. Sintaxis: σ_{cond}(R), π_{cols}(R), ρ_{Nuevo}(R), R ⋈ S, R ∪ S, R ∩ S, R − S, R × S, R ÷ S.',
      },
    };
  }
}

function flattenSteps(root: ExecutionStep): ExecutionStep[] {
  const list: ExecutionStep[] = [];
  function traverse(node: ExecutionStep) {
    if (node.children) {
      for (const ch of node.children) {
        traverse(ch);
      }
    }
    list.push(node);
  }
  traverse(root);
  return list;
}

function evalRAExpr(rawExpr: string, tables: RelationTable[]): InternalRelation {
  const expr = rawExpr.trim();
  if (!expr) {
    throw new Error('Subexpresión vacía detectada.');
  }

  // Strip balanced outer parentheses
  if (expr.startsWith('(') && expr.endsWith(')') && isBalancedParens(expr.slice(1, -1))) {
    return evalRAExpr(expr.slice(1, -1), tables);
  }

  // 1. Check top-level binary operators in precedence order (lowest precedence splits first)
  const binarySplit = findTopLevelBinaryOp(expr);
  if (binarySplit) {
    const leftRel = evalRAExpr(binarySplit.left, tables);
    const rightRel = evalRAExpr(binarySplit.right, tables);
    return applyBinaryOp(binarySplit.op, binarySplit.condition, leftRel, rightRel, expr);
  }

  // 2. Check unary operators: σ (selection), π (projection), ρ (rename)
  const unaryMatch = parseUnaryOperator(expr);
  if (unaryMatch) {
    const childRel = evalRAExpr(unaryMatch.innerExpr, tables);
    return applyUnaryOp(unaryMatch.op, unaryMatch.param, childRel, expr);
  }

  // 3. Base relation reference
  const table = tables.find((t) => t.name.toLowerCase() === expr.toLowerCase());
  if (!table) {
    const available = tables.map((t) => t.name).join(', ');
    throw new Error(
      `No se encontró la relación o expresión '${expr}'. Tablas disponibles: ${available}.`
    );
  }

  const colNames = table.columns.map((c) => c.name);
  const cleanRows = deduplicateRows(
    table.rows.map((r) => ({ ...r })),
    colNames
  );

  const step: ExecutionStep = {
    id: nextStepId(),
    operation: 'Relación Base',
    expression: table.name,
    description: `Carga de relación base '${table.name}' (${cleanRows.length} tuplas).`,
    outputColumns: colNames,
    outputRows: cleanRows,
    rowCount: cleanRows.length,
  };

  return {
    name: table.name,
    columns: table.columns.map((c) => ({ ...c })),
    rows: cleanRows,
    step,
  };
}

interface UnaryParseResult {
  op: 'SELECT' | 'PROJECT' | 'RENAME';
  param: string;
  innerExpr: string;
}

function parseUnaryOperator(expr: string): UnaryParseResult | null {
  // Matches: (σ|sigma|select|π|pi|project|ρ|rho|rename) followed by _{...} or {...} or [...] or (...) and then (...)
  const prefixMatch = expr.match(
    /^(σ|sigma|select|π|pi|project|ρ|rho|rename)\s*(?:_\{|\{|\[|\()/i
  );
  if (!prefixMatch) return null;

  const rawOp = prefixMatch[1].toLowerCase();
  let op: 'SELECT' | 'PROJECT' | 'RENAME';
  if (rawOp === 'σ' || rawOp === 'sigma' || rawOp === 'select') op = 'SELECT';
  else if (rawOp === 'π' || rawOp === 'pi' || rawOp === 'project') op = 'PROJECT';
  else op = 'RENAME';

  // Find where the parameter bracket closes
  const startBracketIdx = prefixMatch[0].length - 1;
  const openChar = expr[startBracketIdx];
  const closeChar = openChar === '[' ? ']' : openChar === '(' ? ')' : '}';

  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let closeBracketIdx = -1;

  for (let i = startBracketIdx; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === openChar) depth++;
      else if (ch === closeChar) {
        depth--;
        if (depth === 0) {
          closeBracketIdx = i;
          break;
        }
      }
    }
  }

  if (closeBracketIdx === -1) {
    throw new Error(`Falta cerrar '${closeChar}' en el operador ${prefixMatch[1]}.`);
  }

  const param = expr.slice(startBracketIdx + 1, closeBracketIdx).trim();
  const rest = expr.slice(closeBracketIdx + 1).trim();

  if (!rest.startsWith('(') || !rest.endsWith(')') || !isBalancedParens(rest.slice(1, -1))) {
    return null;
  }

  const innerExpr = rest.slice(1, -1).trim();
  return { op, param, innerExpr };
}

type BinaryOpType =
  | 'UNION'
  | 'INTERSECT'
  | 'DIFF'
  | 'CROSS'
  | 'JOIN'
  | 'LEFT_JOIN'
  | 'RIGHT_JOIN'
  | 'FULL_JOIN'
  | 'DIVIDE';

interface BinarySplitResult {
  op: BinaryOpType;
  condition?: string;
  left: string;
  right: string;
}

function findTopLevelBinaryOp(expr: string): BinarySplitResult | null {
  // Precedence levels (lowest first: we split on the lowest-precedence top-level operator from right to left)
  // Level 1: Union (∪, union), Difference (−, -, diff)
  // Level 2: Intersection (∩, intersect)
  // Level 3: Joins (⋈, ⟕, ⟖, ⟗, join, leftjoin, rightjoin, fulljoin), Cross (×, cross), Division (÷, div, /)

  const level1 = scanForBinaryTokens(expr, [
    { token: '∪', op: 'UNION' },
    { token: 'union', op: 'UNION', word: true },
    { token: '−', op: 'DIFF' },
    { token: '-', op: 'DIFF' },
    { token: 'diff', op: 'DIFF', word: true },
  ]);
  if (level1) return level1;

  const level2 = scanForBinaryTokens(expr, [
    { token: '∩', op: 'INTERSECT' },
    { token: 'intersect', op: 'INTERSECT', word: true },
  ]);
  if (level2) return level2;

  const level3 = scanForJoinOrProductTokens(expr);
  if (level3) return level3;

  return null;
}

function scanForBinaryTokens(
  expr: string,
  specs: Array<{ token: string; op: BinaryOpType; word?: boolean }>
): BinarySplitResult | null {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;

    if (ch === ')' || ch === ']' || ch === '}') {
      depth++;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      depth = Math.max(0, depth - 1);
      continue;
    }

    if (depth === 0) {
      for (const spec of specs) {
        const slice = expr.slice(i, i + spec.token.length);
        if (slice.toLowerCase() === spec.token.toLowerCase()) {
          if (spec.word) {
            const prev = i > 0 ? expr[i - 1] : ' ';
            const next = i + spec.token.length < expr.length ? expr[i + spec.token.length] : ' ';
            if (!/[\s)]/.test(prev) || !/[\s(]/.test(next)) continue;
          }
          // Special check for ASCII '-' so we don't split inside a negative number
          if (spec.token === '-') {
            const leftTrim = expr.slice(0, i).trim();
            const rightTrim = expr.slice(i + 1).trim();
            if (!leftTrim || !rightTrim) continue;
          }
          const left = expr.slice(0, i).trim();
          const right = expr.slice(i + spec.token.length).trim();
          if (left && right) {
            return { op: spec.op, left, right };
          }
        }
      }
    }
  }
  return null;
}

function scanForJoinOrProductTokens(expr: string): BinarySplitResult | null {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;

    if (ch === '(' || ch === '[' || ch === '{') {
      depth++;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      depth = Math.max(0, depth - 1);
      continue;
    }

    if (depth === 0) {
      const rest = expr.slice(i);

      // Check join with optional condition: (⋈|⟕|⟖|⟗|join|leftjoin|rightjoin|fulljoin) followed optionally by _{cond} or {cond} or [cond] or (cond)
      const joinMatch = rest.match(
        /^(⋈|⟕|⟖|⟗|\bjoin\b|\bleftjoin\b|\brightjoin\b|\bfulljoin\b)\s*(?:_\{([^}]+)\}|\{([^}]+)\}|\[([^\]]+)\]|\(([^)]+)\))?/i
      );
      if (joinMatch) {
        const rawSym = joinMatch[1].toLowerCase();
        // If word token, ensure preceded by whitespace or ')'
        if (/^[a-z]+$/.test(rawSym) && i > 0 && !/[\s)]/.test(expr[i - 1])) {
          continue;
        }
        const cond = (joinMatch[2] ?? joinMatch[3] ?? joinMatch[4] ?? joinMatch[5])?.trim();
        let op: BinaryOpType = 'JOIN';
        if (rawSym === '⟕' || rawSym === 'leftjoin') op = 'LEFT_JOIN';
        else if (rawSym === '⟖' || rawSym === 'rightjoin') op = 'RIGHT_JOIN';
        else if (rawSym === '⟗' || rawSym === 'fulljoin') op = 'FULL_JOIN';

        const left = expr.slice(0, i).trim();
        const right = expr.slice(i + joinMatch[0].length).trim();
        if (left && right) {
          return { op, condition: cond, left, right };
        }
      }

      // Check Cartesian Product (×, cross) or Division (÷, div, /)
      const otherMatch = rest.match(/^(×|\bcross\b|÷|\bdiv\b|\/)/i);
      if (otherMatch) {
        const sym = otherMatch[1].toLowerCase();
        if (/^[a-z]+$/.test(sym) && i > 0 && !/[\s)]/.test(expr[i - 1])) {
          continue;
        }
        const op: BinaryOpType = sym === '×' || sym === 'cross' ? 'CROSS' : 'DIVIDE';
        const left = expr.slice(0, i).trim();
        const right = expr.slice(i + otherMatch[0].length).trim();
        if (left && right) {
          return { op, left, right };
        }
      }
    }
  }

  return null;
}

function applyUnaryOp(
  op: 'SELECT' | 'PROJECT' | 'RENAME',
  param: string,
  child: InternalRelation,
  fullExpr: string
): InternalRelation {
  if (op === 'SELECT') {
    const filteredRows = child.rows.filter((r) => evaluatePredicate(param, r));
    const colNames = child.columns.map((c) => c.name);
    const step: ExecutionStep = {
      id: nextStepId(),
      operation: `Selección (σ)`,
      expression: fullExpr,
      description: `Filtra tuplas de '${child.name}' donde se cumple (${param}).`,
      outputColumns: colNames,
      outputRows: filteredRows,
      rowCount: filteredRows.length,
      children: [child.step],
    };
    return {
      name: `σ(${child.name})`,
      columns: child.columns,
      rows: filteredRows,
      step,
    };
  }

  if (op === 'PROJECT') {
    const specs = splitCommaList(param);
    if (specs.length === 0) {
      throw new Error('La proyección π requiere al menos un atributo.');
    }

    const projectedCols: ColumnSchema[] = [];
    const projectors: Array<{ outName: string; sourceExpr: string }> = [];

    for (const rawSpec of specs) {
      const asMatch = rawSpec.match(/^(.+?)\s+(?:AS|->|→)\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i);
      const sourceExpr = asMatch ? asMatch[1].trim() : rawSpec.trim();
      const outName = asMatch ? asMatch[2].trim() : sourceExpr.replace(/^.*\./, '');

      const matchedCol = child.columns.find(
        (c) =>
          c.name.toLowerCase() === sourceExpr.toLowerCase() ||
          c.name.toLowerCase() === outName.toLowerCase() ||
          c.name.toLowerCase().endsWith(`.${sourceExpr.toLowerCase()}`)
      );

      // Verify attribute exists if it is a simple identifier
      if (!asMatch && /^[a-zA-Z_][a-zA-Z0-9_.]*$/.test(sourceExpr) && !matchedCol) {
        const available = child.columns.map((c) => c.name).join(', ');
        throw new Error(
          `El atributo '${sourceExpr}' no existe en '${child.name}'. Atributos disponibles: ${available}.`
        );
      }

      projectedCols.push({
        name: outName,
        type: matchedCol ? matchedCol.type : 'VARCHAR',
        primaryKey: matchedCol?.primaryKey,
      });
      projectors.push({ outName, sourceExpr });
    }

    const outColNames = projectedCols.map((c) => c.name);
    const rawProjected = child.rows.map((row) => {
      const nextRow: TupleRow = {};
      for (const p of projectors) {
        nextRow[p.outName] = resolveTerm(p.sourceExpr, { row });
      }
      return nextRow;
    });

    const deduped = deduplicateRows(rawProjected, outColNames);
    const step: ExecutionStep = {
      id: nextStepId(),
      operation: `Proyección (π)`,
      expression: fullExpr,
      description: `Proyecta los atributos [${outColNames.join(', ')}] eliminando duplicados de conjunto.`,
      outputColumns: outColNames,
      outputRows: deduped,
      rowCount: deduped.length,
      children: [child.step],
    };

    return {
      name: `π(${child.name})`,
      columns: projectedCols,
      rows: deduped,
      step,
    };
  }

  // RENAME (ρ)
  // Formats:
  // 1) ρ_{NuevoNombre(c1, c2, ...)}(R)
  // 2) ρ_{old -> new, ...}(R)
  // 3) ρ_{NuevoNombre}(R)
  const relWithColsMatch = param.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\((.+)\)$/);
  let newRelName = child.name;
  let newColumns = child.columns.map((c) => ({ ...c }));
  let newRows = child.rows.map((r) => ({ ...r }));

  if (relWithColsMatch) {
    newRelName = relWithColsMatch[1].trim();
    const colAliases = splitCommaList(relWithColsMatch[2]);
    if (colAliases.length !== child.columns.length) {
      throw new Error(
        `El renombramiento ρ especifica ${colAliases.length} atributos, pero '${child.name}' tiene ${child.columns.length}.`
      );
    }
    const oldNames = child.columns.map((c) => c.name);
    newColumns = child.columns.map((c, idx) => ({
      ...c,
      name: colAliases[idx],
    }));
    newRows = child.rows.map((r) => {
      const nr: TupleRow = {};
      oldNames.forEach((oldN, idx) => {
        nr[colAliases[idx]] = r[oldN];
      });
      return nr;
    });
  } else if (param.includes('->') || param.includes('→') || param.includes('/')) {
    const mappings = splitCommaList(param);
    const renameMap = new Map<string, string>();
    for (const m of mappings) {
      const parts = m.split(/->|→|\//).map((s) => s.trim());
      if (parts.length === 2) {
        renameMap.set(parts[0].toLowerCase(), parts[1]);
      }
    }
    newColumns = child.columns.map((c) => {
      const mapped = renameMap.get(c.name.toLowerCase());
      return mapped ? { ...c, name: mapped } : { ...c };
    });
    newRows = child.rows.map((r) => {
      const nr: TupleRow = {};
      for (const c of child.columns) {
        const mapped = renameMap.get(c.name.toLowerCase()) ?? c.name;
        nr[mapped] = r[c.name];
      }
      return nr;
    });
  } else {
    newRelName = param.trim();
  }

  const outColNames = newColumns.map((c) => c.name);
  const step: ExecutionStep = {
    id: nextStepId(),
    operation: `Renombramiento (ρ)`,
    expression: fullExpr,
    description: `Renombra la relación a '${newRelName}' con esquema (${outColNames.join(', ')}).`,
    outputColumns: outColNames,
    outputRows: newRows,
    rowCount: newRows.length,
    children: [child.step],
  };

  return {
    name: newRelName,
    columns: newColumns,
    rows: newRows,
    step,
  };
}

function applyBinaryOp(
  op: BinaryOpType,
  condition: string | undefined,
  left: InternalRelation,
  right: InternalRelation,
  fullExpr: string
): InternalRelation {
  if (op === 'UNION' || op === 'INTERSECT' || op === 'DIFF') {
    if (left.columns.length !== right.columns.length) {
      throw new Error(
        `Incompatibilidad de unión: '${left.name}' tiene ${left.columns.length} atributos y '${right.name}' tiene ${right.columns.length} atributos.`
      );
    }

    const outCols = left.columns.map((c) => ({ ...c }));
    const colNames = outCols.map((c) => c.name);
    const rightColNames = right.columns.map((c) => c.name);

    // Normalize right rows to left's column names by position
    const normalizedRightRows: TupleRow[] = right.rows.map((r) => {
      const nr: TupleRow = {};
      colNames.forEach((colName, idx) => {
        nr[colName] = r[rightColNames[idx]];
      });
      return nr;
    });

    const rowKey = (r: TupleRow) => JSON.stringify(colNames.map((c) => r[c] ?? null));
    const rightKeys = new Set(normalizedRightRows.map(rowKey));

    let resultRows: TupleRow[] = [];
    let opLabel = '';
    let desc = '';

    if (op === 'UNION') {
      resultRows = deduplicateRows([...left.rows, ...normalizedRightRows], colNames);
      opLabel = 'Unión (∪)';
      desc = `Une las tuplas de '${left.name}' y '${right.name}' eliminando duplicados.`;
    } else if (op === 'INTERSECT') {
      resultRows = deduplicateRows(
        left.rows.filter((r) => rightKeys.has(rowKey(r))),
        colNames
      );
      opLabel = 'Intersección (∩)';
      desc = `Conserva las tuplas presentes simultáneamente en '${left.name}' y '${right.name}'.`;
    } else {
      resultRows = deduplicateRows(
        left.rows.filter((r) => !rightKeys.has(rowKey(r))),
        colNames
      );
      opLabel = 'Diferencia (−)';
      desc = `Conserva las tuplas de '${left.name}' que no están en '${right.name}'.`;
    }

    const step: ExecutionStep = {
      id: nextStepId(),
      operation: opLabel,
      expression: fullExpr,
      description: desc,
      outputColumns: colNames,
      outputRows: resultRows,
      rowCount: resultRows.length,
      children: [left.step, right.step],
    };

    return {
      name: `(${left.name} ${op} ${right.name})`,
      columns: outCols,
      rows: resultRows,
      step,
    };
  }

  if (op === 'CROSS') {
    const { mergedColumns, combineRows } = buildCartesianCombiner(left, right);
    const outRows: TupleRow[] = [];
    for (const lr of left.rows) {
      for (const rr of right.rows) {
        outRows.push(combineRows(lr, rr));
      }
    }
    const colNames = mergedColumns.map((c) => c.name);
    const step: ExecutionStep = {
      id: nextStepId(),
      operation: 'Producto Cartesiano (×)',
      expression: fullExpr,
      description: `Producto cartesiano entre '${left.name}' (${left.rows.length}) y '${right.name}' (${right.rows.length}) = ${outRows.length} tuplas.`,
      outputColumns: colNames,
      outputRows: outRows,
      rowCount: outRows.length,
      children: [left.step, right.step],
    };
    return {
      name: `(${left.name} × ${right.name})`,
      columns: mergedColumns,
      rows: outRows,
      step,
    };
  }

  if (op === 'DIVIDE') {
    // Relational division R(A, B) ÷ S(B)
    const rightColNames = right.columns.map((c) => c.name);
    const leftColNames = left.columns.map((c) => c.name);

    for (const rc of rightColNames) {
      if (!leftColNames.some((lc) => lc.toLowerCase() === rc.toLowerCase())) {
        throw new Error(
          `Error en División Relacional (÷): el atributo '${rc}' del divisor '${right.name}' no existe en el dividendo '${left.name}'.`
        );
      }
    }

    const quotientCols = left.columns.filter(
      (lc) => !rightColNames.some((rc) => rc.toLowerCase() === lc.name.toLowerCase())
    );
    if (quotientCols.length === 0) {
      throw new Error(
        `Error en División Relacional (÷): '${left.name}' debe tener al menos un atributo que no pertenezca a '${right.name}'.`
      );
    }

    const qColNames = quotientCols.map((c) => c.name);
    const candidateQuotients = deduplicateRows(
      left.rows.map((r) => {
        const qr: TupleRow = {};
        for (const qc of qColNames) qr[qc] = r[qc];
        return qr;
      }),
      qColNames
    );

    const outRows = candidateQuotients.filter((qTuple) =>
      right.rows.every((sTuple) =>
        left.rows.some(
          (rTuple) =>
            qColNames.every((qc) => valuesEqual(rTuple[qc], qTuple[qc])) &&
            rightColNames.every((rc) => {
              const leftMatchCol =
                leftColNames.find((lc) => lc.toLowerCase() === rc.toLowerCase()) ?? rc;
              return valuesEqual(rTuple[leftMatchCol], sTuple[rc]);
            })
        )
      )
    );

    const step: ExecutionStep = {
      id: nextStepId(),
      operation: 'División Relacional (÷)',
      expression: fullExpr,
      description: `Obtiene las tuplas [${qColNames.join(', ')}] de '${left.name}' asociadas con TODAS las tuplas de '${right.name}'.`,
      outputColumns: qColNames,
      outputRows: outRows,
      rowCount: outRows.length,
      children: [left.step, right.step],
    };

    return {
      name: `(${left.name} ÷ ${right.name})`,
      columns: quotientCols,
      rows: outRows,
      step,
    };
  }

  // JOINS: Natural Join (no condition) or Theta Join (with condition) or Outer Joins
  const isNatural = !condition;
  const commonCols = left.columns
    .filter((lc) => right.columns.some((rc) => rc.name.toLowerCase() === lc.name.toLowerCase()))
    .map((c) => c.name);

  if (isNatural && commonCols.length > 0) {
    // Natural Join merges common columns
    const rightUniqueCols = right.columns.filter(
      (rc) => !commonCols.some((cc) => cc.toLowerCase() === rc.name.toLowerCase())
    );
    const mergedColumns = [...left.columns, ...rightUniqueCols];
    const colNames = mergedColumns.map((c) => c.name);

    const outRows: TupleRow[] = [];
    const matchedRightIndices = new Set<number>();

    for (const lr of left.rows) {
      let matched = false;
      right.rows.forEach((rr, rIdx) => {
        const isMatch = commonCols.every((cc) => {
          const rKey =
            Object.keys(rr).find((k) => k.toLowerCase() === cc.toLowerCase()) ?? cc;
          return valuesEqual(lr[cc], rr[rKey]);
        });
        if (isMatch) {
          matched = true;
          matchedRightIndices.add(rIdx);
          const combined: TupleRow = { ...lr };
          for (const ruc of rightUniqueCols) {
            combined[ruc.name] = rr[ruc.name];
          }
          outRows.push(combined);
        }
      });

      if (!matched && (op === 'LEFT_JOIN' || op === 'FULL_JOIN')) {
        const nullPadded: TupleRow = { ...lr };
        for (const ruc of rightUniqueCols) {
          nullPadded[ruc.name] = null;
        }
        outRows.push(nullPadded);
      }
    }

    if (op === 'RIGHT_JOIN' || op === 'FULL_JOIN') {
      right.rows.forEach((rr, rIdx) => {
        if (!matchedRightIndices.has(rIdx)) {
          const nullPadded: TupleRow = {};
          for (const lc of left.columns) {
            const commonMatch = commonCols.find((cc) => cc.toLowerCase() === lc.name.toLowerCase());
            if (commonMatch) {
              const rKey =
                Object.keys(rr).find((k) => k.toLowerCase() === commonMatch.toLowerCase()) ??
                commonMatch;
              nullPadded[lc.name] = rr[rKey];
            } else {
              nullPadded[lc.name] = null;
            }
          }
          for (const ruc of rightUniqueCols) {
            nullPadded[ruc.name] = rr[ruc.name];
          }
          outRows.push(nullPadded);
        }
      });
    }

    const opTitle =
      op === 'JOIN'
        ? 'Reunión Natural (⋈)'
        : op === 'LEFT_JOIN'
        ? 'Reunión Externa Izquierda (⟕)'
        : op === 'RIGHT_JOIN'
        ? 'Reunión Externa Derecha (⟖)'
        : 'Reunión Externa Completa (⟗)';

    const step: ExecutionStep = {
      id: nextStepId(),
      operation: opTitle,
      expression: fullExpr,
      description: `${opTitle} entre '${left.name}' y '${right.name}' por atributos comunes [${commonCols.join(', ')}].`,
      outputColumns: colNames,
      outputRows: outRows,
      rowCount: outRows.length,
      children: [left.step, right.step],
    };

    return {
      name: `(${left.name} ⋈ ${right.name})`,
      columns: mergedColumns,
      rows: outRows,
      step,
    };
  }

  // Theta Join (or Join without common attributes)
  const { mergedColumns, combineRows } = buildCartesianCombiner(left, right);
  const colNames = mergedColumns.map((c) => c.name);
  const outRows: TupleRow[] = [];
  const matchedRight = new Set<number>();

  for (const lr of left.rows) {
    let matched = false;
    right.rows.forEach((rr, rIdx) => {
      const candidate = combineRows(lr, rr);
      // Also provide qualified lookups like LeftName.col and RightName.col
      const evalRow: TupleRow = { ...candidate };
      for (const [k, v] of Object.entries(lr)) {
        evalRow[`${left.name}.${k}`] = v;
      }
      for (const [k, v] of Object.entries(rr)) {
        evalRow[`${right.name}.${k}`] = v;
      }

      const ok = condition ? evaluatePredicate(condition, evalRow) : true;
      if (ok) {
        matched = true;
        matchedRight.add(rIdx);
        outRows.push(candidate);
      }
    });

    if (!matched && (op === 'LEFT_JOIN' || op === 'FULL_JOIN')) {
      const emptyRight: TupleRow = {};
      for (const rc of right.columns) emptyRight[rc.name] = null;
      outRows.push(combineRows(lr, emptyRight));
    }
  }

  if (op === 'RIGHT_JOIN' || op === 'FULL_JOIN') {
    right.rows.forEach((rr, rIdx) => {
      if (!matchedRight.has(rIdx)) {
        const emptyLeft: TupleRow = {};
        for (const lc of left.columns) emptyLeft[lc.name] = null;
        outRows.push(combineRows(emptyLeft, rr));
      }
    });
  }

  const step: ExecutionStep = {
    id: nextStepId(),
    operation: condition ? `Reunión Theta (⋈_{${condition}})` : 'Reunión (⋈)',
    expression: fullExpr,
    description: condition
      ? `Combina '${left.name}' y '${right.name}' bajo la condición (${condition}).`
      : `Combina '${left.name}' y '${right.name}'.`,
    outputColumns: colNames,
    outputRows: outRows,
    rowCount: outRows.length,
    children: [left.step, right.step],
  };

  return {
    name: `(${left.name} ⋈ ${right.name})`,
    columns: mergedColumns,
    rows: outRows,
    step,
  };
}

function buildCartesianCombiner(left: InternalRelation, right: InternalRelation) {
  const leftNames = new Set(left.columns.map((c) => c.name.toLowerCase()));
  const mergedColumns: ColumnSchema[] = left.columns.map((c) => ({ ...c }));
  const rightKeyMap: Array<{ orig: string; out: string }> = [];

  for (const rc of right.columns) {
    const outName = leftNames.has(rc.name.toLowerCase()) ? `${right.name}.${rc.name}` : rc.name;
    mergedColumns.push({ ...rc, name: outName });
    rightKeyMap.push({ orig: rc.name, out: outName });
  }

  const combineRows = (lr: TupleRow, rr: TupleRow): TupleRow => {
    const combined: TupleRow = { ...lr };
    for (const rk of rightKeyMap) {
      combined[rk.out] = rr[rk.orig];
    }
    return combined;
  };

  return { mergedColumns, combineRows };
}

function buildEquivalentFromRA(
  query: string,
  evaluated: InternalRelation
): EquivalentTranslations {
  const cols = evaluated.columns.map((c) => c.name);
  const colList = cols.join(', ');

  // Pattern match common RA forms to produce clean SQL, TRC, and DRC translations
  const projSelMatch = query.match(
    /^(?:π|pi|project)\s*(?:_\{|\{|\[|\()([^}\]\)]+)(?:\}|\]|\))\s*\(\s*(?:σ|sigma|select)\s*(?:_\{|\{|\[|\()([^}\]\)]+)(?:\}|\]|\))\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\)\s*\)$/i
  );
  if (projSelMatch) {
    const pCols = projSelMatch[1].trim();
    const cond = projSelMatch[2].trim();
    const rel = projSelMatch[3].trim();
    const sqlCond = cond.replace(/∧/g, 'AND').replace(/∨/g, 'OR').replace(/¬/g, 'NOT ');
    const trcCond = cond
      .replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(=|!=|<>|≠|>=|<=|>|<|≥|≤)/g, 't.$1 $2');
    const trcCols = splitCommaList(pCols)
      .map((c) => `t.${c}`)
      .join(', ');
    return {
      ra: query,
      sql: `SELECT DISTINCT ${pCols} FROM ${rel} WHERE ${sqlCond};`,
      trc: `{ ${trcCols} | ${rel}(t) ∧ ${trcCond} }`,
      drc: `{ <${pCols}> | ${rel}(...) ∧ ${cond} }`,
    };
  }

  const selOnlyMatch = query.match(
    /^(?:σ|sigma|select)\s*(?:_\{|\{|\[|\()([^}\]\)]+)(?:\}|\]|\))\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\)$/i
  );
  if (selOnlyMatch) {
    const cond = selOnlyMatch[1].trim();
    const rel = selOnlyMatch[2].trim();
    const sqlCond = cond.replace(/∧/g, 'AND').replace(/∨/g, 'OR').replace(/¬/g, 'NOT ');
    return {
      ra: query,
      sql: `SELECT * FROM ${rel} WHERE ${sqlCond};`,
      trc: `{ t | ${rel}(t) ∧ ${cond} }`,
      drc: `{ <${colList}> | ${rel}(${colList}) ∧ ${cond} }`,
    };
  }

  return {
    ra: query,
    sql: `SELECT DISTINCT ${colList} FROM /* ${evaluated.name} */;`,
    trc: `{ ${cols.map((c) => `t.${c}`).join(', ')} | /* ${query} */ }`,
    drc: `{ <${colList}> | /* ${query} */ }`,
  };
}
