import type {
  CellValue,
  ColumnSchema,
  DataType,
  EquivalentTranslations,
  ExecutionStep,
  QueryEvaluationResult,
  QueryLanguage,
  RelationTable,
  TupleRow,
} from '../types/database.ts';
import {
  compareValues,
  deduplicateRows,
  evaluatePredicate,
  resolveTerm,
  splitCommaList,
  valuesEqual,
} from './predicateEvaluator.ts';

export function evaluateSQL(
  rawQuery: string,
  tables: RelationTable[],
  mode: 'SQL_DML' | 'SQL_DDL'
): QueryEvaluationResult {
  const startTime = performance.now();
  const trimmed = rawQuery.trim().replace(/;+\s*$/, '');

  if (!trimmed) {
    return {
      success: false,
      language: mode,
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: 0,
      steps: [],
      error: {
        title: `Consulta ${mode === 'SQL_DML' ? 'SQL DML' : 'SQL DDL'} vacía`,
        detail:
          mode === 'SQL_DML'
            ? 'Ingresa una sentencia SQL DML (SELECT, INSERT INTO, UPDATE o DELETE FROM).'
            : 'Ingresa una sentencia SQL DDL (CREATE TABLE, ALTER TABLE, DROP TABLE o TRUNCATE TABLE).',
      },
    };
  }

  try {
    const firstWord = trimmed.split(/\s+/)[0].toUpperCase();
    const isDDL = ['CREATE', 'ALTER', 'DROP', 'TRUNCATE'].includes(firstWord);
    const isDML = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'].includes(firstWord);

    if (!isDDL && !isDML) {
      throw new Error(
        `Comando SQL '${firstWord}' no reconocido. Comandos soportados: SELECT, INSERT INTO, UPDATE, DELETE FROM, CREATE TABLE, ALTER TABLE, DROP TABLE, TRUNCATE TABLE.`
      );
    }

    const effectiveLang: QueryLanguage = isDDL ? 'SQL_DDL' : 'SQL_DML';

    if (firstWord === 'SELECT') {
      return executeSelectQuery(trimmed, rawQuery, tables, effectiveLang, startTime);
    }
    if (firstWord === 'INSERT') {
      return executeInsertQuery(trimmed, rawQuery, tables, effectiveLang, startTime);
    }
    if (firstWord === 'UPDATE') {
      return executeUpdateQuery(trimmed, rawQuery, tables, effectiveLang, startTime);
    }
    if (firstWord === 'DELETE') {
      return executeDeleteQuery(trimmed, rawQuery, tables, effectiveLang, startTime);
    }
    if (firstWord === 'CREATE') {
      return executeCreateTable(trimmed, rawQuery, tables, effectiveLang, startTime);
    }
    if (firstWord === 'ALTER') {
      return executeAlterTable(trimmed, rawQuery, tables, effectiveLang, startTime);
    }
    if (firstWord === 'DROP') {
      return executeDropTable(trimmed, rawQuery, tables, effectiveLang, startTime);
    }
    return executeTruncateTable(trimmed, rawQuery, tables, effectiveLang, startTime);
  } catch (err) {
    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const msg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      language: mode,
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      steps: [],
      error: {
        title: `Error de ejecución en ${mode === 'SQL_DML' ? 'SQL DML' : 'SQL DDL'}`,
        detail: msg,
        hint:
          mode === 'SQL_DML'
            ? 'Revisa la sintaxis de tus cláusulas SELECT ... FROM ... [JOIN ... ON ...] [WHERE ...] [GROUP BY ...] [ORDER BY ...] o tus sentencias INSERT / UPDATE / DELETE.'
            : 'Revisa la sintaxis de tu sentencia CREATE TABLE, ALTER TABLE, DROP TABLE o TRUNCATE TABLE.',
      },
    };
  }
}

function cloneTables(tables: RelationTable[]): RelationTable[] {
  return tables.map((t) => ({
    ...t,
    columns: t.columns.map((c) => ({
      ...c,
      references: c.references ? { ...c.references } : undefined,
    })),
    rows: t.rows.map((r) => ({ ...r })),
  }));
}

function executeSelectQuery(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  // Handle top-level UNION [ALL] / INTERSECT / EXCEPT
  const setOpSplit = splitTopLevelSQLSetOp(query);
  if (setOpSplit) {
    const leftRes = executeSelectQuery(setOpSplit.left, setOpSplit.left, tables, lang, startTime);
    const rightRes = executeSelectQuery(setOpSplit.right, setOpSplit.right, tables, lang, startTime);
    if (!leftRes.success || !leftRes.resultRelation) return leftRes;
    if (!rightRes.success || !rightRes.resultRelation) return rightRes;

    const lRel = leftRes.resultRelation;
    const rRel = rightRes.resultRelation;
    if (lRel.columns.length !== rRel.columns.length) {
      throw new Error(
        `Las consultas en ${setOpSplit.op} deben retornar el mismo número de columnas (${lRel.columns.length} vs ${rRel.columns.length}).`
      );
    }

    const colNames = lRel.columns.map((c) => c.name);
    const rColNames = rRel.columns.map((c) => c.name);
    const normRight: TupleRow[] = rRel.rows.map((r) => {
      const nr: TupleRow = {};
      colNames.forEach((cn, i) => {
        nr[cn] = r[rColNames[i]];
      });
      return nr;
    });

    const rowKey = (r: TupleRow) => JSON.stringify(colNames.map((c) => r[c] ?? null));
    const rightSet = new Set(normRight.map(rowKey));

    let combinedRows: TupleRow[] = [];
    if (setOpSplit.op === 'UNION ALL') {
      combinedRows = [...lRel.rows, ...normRight];
    } else if (setOpSplit.op === 'UNION') {
      combinedRows = deduplicateRows([...lRel.rows, ...normRight], colNames);
    } else if (setOpSplit.op === 'INTERSECT') {
      combinedRows = deduplicateRows(
        lRel.rows.filter((r) => rightSet.has(rowKey(r))),
        colNames
      );
    } else {
      combinedRows = deduplicateRows(
        lRel.rows.filter((r) => !rightSet.has(rowKey(r))),
        colNames
      );
    }

    const elapsed = Number((performance.now() - startTime).toFixed(2));
    return {
      success: true,
      language: lang,
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      resultRelation: {
        name: `SQL_${setOpSplit.op.replace(/\s+/g, '_')}`,
        columns: lRel.columns,
        rows: combinedRows,
      },
      message: `Consulta SQL ${setOpSplit.op} ejecutada (${combinedRows.length} filas).`,
      steps: [
        ...leftRes.steps,
        ...rightRes.steps,
        {
          id: 'sql-set-op',
          operation: `Operación de Conjunto (${setOpSplit.op})`,
          expression: rawQuery,
          description: `Combina resultados mediante ${setOpSplit.op} (${combinedRows.length} filas).`,
          outputColumns: colNames,
          outputRows: combinedRows,
          rowCount: combinedRows.length,
        },
      ],
    };
  }

  const parsed = parseSelectClauses(query);
  const steps: ExecutionStep[] = [];

  // 1. FROM & JOIN resolution
  const { workingRows, workingColumns, baseTableNames } = evaluateFromAndJoins(
    parsed.fromClause,
    tables,
    steps
  );

  // 2. WHERE clause (with support for IN (SELECT ...))
  let filteredRows = workingRows;
  if (parsed.whereClause) {
    const resolvedWhere = resolveSubqueriesInWhere(parsed.whereClause, tables, lang, startTime);
    filteredRows = workingRows.filter((row) => evaluatePredicate(resolvedWhere, row));
    steps.push({
      id: 'sql-where',
      operation: 'Filtro WHERE (σ)',
      expression: `WHERE ${parsed.whereClause}`,
      description: `Filtra las tuplas donde se cumple (${parsed.whereClause}): ${filteredRows.length} de ${workingRows.length} filas.`,
      outputColumns: workingColumns.map((c) => c.name),
      outputRows: filteredRows,
      rowCount: filteredRows.length,
    });
  }

  // 3. Detect if query uses GROUP BY or aggregate functions
  const selectItems = splitCommaList(parsed.selectList);
  const hasAggregates = selectItems.some((item) =>
    /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(item)
  );

  let projectedRows: TupleRow[] = [];
  let projectedColumns: ColumnSchema[] = [];

  if (parsed.groupByClause || hasAggregates) {
    const groupCols = parsed.groupByClause
      ? splitCommaList(parsed.groupByClause).map((c) => c.trim())
      : [];

    const groups = new Map<string, TupleRow[]>();
    if (groupCols.length === 0) {
      groups.set('__all__', filteredRows);
    } else {
      for (const row of filteredRows) {
        const keyVals = groupCols.map((gc) => resolveTerm(gc, { row }));
        const key = JSON.stringify(keyVals);
        const bucket = groups.get(key);
        if (bucket) bucket.push(row);
        else groups.set(key, [row]);
      }
    }

    // Build aggregate output rows
    const specs = selectItems.map((item) => parseSelectProjectionItem(item));
    projectedColumns = specs.map((sp) => ({
      name: sp.alias,
      type: sp.inferredType,
    }));

    const aggregatedRows: Array<{ outRow: TupleRow; groupBucket: TupleRow[] }> = [];

    for (const bucket of groups.values()) {
      const representative = bucket[0] ?? {};
      const outRow: TupleRow = {};
      for (const sp of specs) {
        outRow[sp.alias] = evaluateAggregateOrScalar(sp.expr, bucket, representative);
      }
      // Also attach raw representative fields for HAVING / ORDER BY resolution
      aggregatedRows.push({ outRow, groupBucket: bucket });
    }

    // 4. HAVING clause
    let afterHaving = aggregatedRows;
    if (parsed.havingClause) {
      afterHaving = aggregatedRows.filter(({ outRow, groupBucket }) => {
        const rep = { ...(groupBucket[0] ?? {}), ...outRow };
        const expandedHaving = expandInlineAggregatesInHaving(parsed.havingClause!, groupBucket);
        return evaluatePredicate(expandedHaving, rep);
      });
    }

    projectedRows = afterHaving.map((x) => x.outRow);

    steps.push({
      id: 'sql-group-agg',
      operation: parsed.groupByClause
        ? `Agrupación GROUP BY (${parsed.groupByClause})`
        : 'Agregación Global',
      expression: parsed.selectList,
      description: `Calcula funciones de agregación sobre ${groups.size} grupo(s) produciendo ${projectedRows.length} fila(s).`,
      outputColumns: projectedColumns.map((c) => c.name),
      outputRows: projectedRows,
      rowCount: projectedRows.length,
    });
  } else {
    // Non-aggregated SELECT projection
    const expandedCols: Array<{ alias: string; type: DataType; evalFn: (r: TupleRow) => CellValue }> =
      [];

    for (const item of selectItems) {
      const trimmedItem = item.trim();
      if (trimmedItem === '*') {
        for (const wc of workingColumns) {
          if (! wc.name.includes('.')) {
            expandedCols.push({
              alias: wc.name,
              type: wc.type,
              evalFn: (r) => r[wc.name] ?? null,
            });
          }
        }
      } else if (trimmedItem.endsWith('.*')) {
        const prefix = trimmedItem.slice(0, -2).toLowerCase();
        for (const wc of workingColumns) {
          if (wc.name.toLowerCase().startsWith(`${prefix}.`)) {
            const shortName = wc.name.slice(prefix.length + 1);
            expandedCols.push({
              alias: shortName,
              type: wc.type,
              evalFn: (r) => r[wc.name] ?? r[shortName] ?? null,
            });
          }
        }
      } else {
        const sp = parseSelectProjectionItem(trimmedItem, workingColumns);
        expandedCols.push({
          alias: sp.alias,
          type: sp.inferredType,
          evalFn: (r) => resolveTerm(sp.expr, { row: r }),
        });
      }
    }

    projectedColumns = expandedCols.map((ec) => ({
      name: ec.alias,
      type: ec.type,
    }));

    projectedRows = filteredRows.map((r) => {
      const out: TupleRow = {};
      for (const ec of expandedCols) {
        out[ec.alias] = ec.evalFn(r);
      }
      return out;
    });

    steps.push({
      id: 'sql-select-proj',
      operation: `Proyección SELECT${parsed.isDistinct ? ' DISTINCT' : ''} (π)`,
      expression: `SELECT ${parsed.isDistinct ? 'DISTINCT ' : ''}${parsed.selectList}`,
      description: `Proyecta las columnas [${projectedColumns.map((c) => c.name).join(', ')}].`,
      outputColumns: projectedColumns.map((c) => c.name),
      outputRows: projectedRows,
      rowCount: projectedRows.length,
    });
  }

  // 5. DISTINCT
  if (parsed.isDistinct) {
    const colNames = projectedColumns.map((c) => c.name);
    projectedRows = deduplicateRows(projectedRows, colNames);
  }

  // 6. ORDER BY
  if (parsed.orderByClause) {
    const orderSpecs = splitCommaList(parsed.orderByClause).map((o) => {
      const m = o.trim().match(/^(.+?)(?:\s+(ASC|DESC))?$/i);
      const colExpr = m ? m[1].trim() : o.trim();
      const dir = m && m[2] && m[2].toUpperCase() === 'DESC' ? -1 : 1;
      return { colExpr, dir };
    });

    projectedRows = [...projectedRows].sort((a, b) => {
      for (const sp of orderSpecs) {
        const va = resolveTerm(sp.colExpr, { row: a });
        const vb = resolveTerm(sp.colExpr, { row: b });
        const cmp = compareValues(va, vb);
        if (cmp !== 0) return cmp * sp.dir;
      }
      return 0;
    });

    steps.push({
      id: 'sql-orderby',
      operation: 'Ordenamiento ORDER BY',
      expression: `ORDER BY ${parsed.orderByClause}`,
      description: `Ordena el resultado según (${parsed.orderByClause}).`,
      outputColumns: projectedColumns.map((c) => c.name),
      outputRows: projectedRows,
      rowCount: projectedRows.length,
    });
  }

  // 7. LIMIT & OFFSET
  if (parsed.offset !== undefined && parsed.offset > 0) {
    projectedRows = projectedRows.slice(parsed.offset);
  }
  if (parsed.limit !== undefined && parsed.limit >= 0) {
    projectedRows = projectedRows.slice(0, parsed.limit);
  }

  const elapsed = Number((performance.now() - startTime).toFixed(2));
  const outColNames = projectedColumns.map((c) => c.name);
  const translations = buildEquivalentFromSelect(
    rawQuery,
    baseTableNames,
    outColNames,
    parsed.whereClause
  );

  return {
    success: true,
    language: lang,
    query: rawQuery,
    timestamp: new Date().toISOString(),
    executionTimeMs: elapsed,
    resultRelation: {
      name: 'Resultado_SQL',
      columns: projectedColumns,
      rows: projectedRows,
    },
    message: `Consulta SELECT ejecutada correctamente (${projectedRows.length} filas).`,
    equivalentTranslations: translations,
    steps,
  };
}

interface ParsedSelect {
  isDistinct: boolean;
  selectList: string;
  fromClause: string;
  whereClause?: string;
  groupByClause?: string;
  havingClause?: string;
  orderByClause?: string;
  limit?: number;
  offset?: number;
}

function parseSelectClauses(sql: string): ParsedSelect {
  const clean = sql.replace(/\s+/g, ' ').trim();
  const selectMatch = clean.match(/^SELECT\s+(DISTINCT\s+)?([\s\S]+)$/i);
  if (!selectMatch) {
    throw new Error('La consulta debe comenzar con SELECT.');
  }

  const isDistinct = Boolean(selectMatch[1]);
  const body = selectMatch[2].trim();

  // Locate top-level keywords: FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, OFFSET
  const keywords = [
    { key: 'FROM', regex: /\bFROM\b/gi },
    { key: 'WHERE', regex: /\bWHERE\b/gi },
    { key: 'GROUP BY', regex: /\bGROUP\s+BY\b/gi },
    { key: 'HAVING', regex: /\bHAVING\b/gi },
    { key: 'ORDER BY', regex: /\bORDER\s+BY\b/gi },
    { key: 'LIMIT', regex: /\bLIMIT\b/gi },
    { key: 'OFFSET', regex: /\bOFFSET\b/gi },
  ];

  const positions: Array<{ key: string; start: number; end: number }> = [];
  for (const kw of keywords) {
    let match: RegExpExecArray | null;
    while ((match = kw.regex.exec(body)) !== null) {
      if (isAtTopLevel(body, match.index)) {
        positions.push({
          key: kw.key,
          start: match.index,
          end: match.index + match[0].length,
        });
        break;
      }
    }
  }

  positions.sort((a, b) => a.start - b.start);
  const fromPos = positions.find((p) => p.key === 'FROM');
  if (!fromPos) {
    throw new Error('La consulta SELECT requiere una cláusula FROM <tabla>.');
  }

  const selectList = body.slice(0, fromPos.start).trim();
  const clauseMap = new Map<string, string>();

  for (let i = 0; i < positions.length; i++) {
    const curr = positions[i];
    const nextStart = i + 1 < positions.length ? positions[i + 1].start : body.length;
    clauseMap.set(curr.key, body.slice(curr.end, nextStart).trim());
  }

  const limitStr = clauseMap.get('LIMIT');
  const offsetStr = clauseMap.get('OFFSET');

  return {
    isDistinct,
    selectList,
    fromClause: clauseMap.get('FROM') ?? '',
    whereClause: clauseMap.get('WHERE'),
    groupByClause: clauseMap.get('GROUP BY'),
    havingClause: clauseMap.get('HAVING'),
    orderByClause: clauseMap.get('ORDER BY'),
    limit: limitStr !== undefined ? Number(limitStr) : undefined,
    offset: offsetStr !== undefined ? Number(offsetStr) : undefined,
  };
}

function isAtTopLevel(text: string, index: number): boolean {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < index; i++) {
    const ch = text[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
    }
  }
  return depth === 0 && !inSingle && !inDouble;
}

function splitTopLevelSQLSetOp(
  sql: string
): { left: string; op: 'UNION ALL' | 'UNION' | 'INTERSECT' | 'EXCEPT'; right: string } | null {
  const regex = /\b(UNION\s+ALL|UNION|INTERSECT|EXCEPT|MINUS)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(sql)) !== null) {
    if (isAtTopLevel(sql, match.index)) {
      const rawOp = match[1].toUpperCase().replace(/\s+/g, ' ');
      const op = rawOp === 'MINUS' ? 'EXCEPT' : (rawOp as 'UNION ALL' | 'UNION' | 'INTERSECT' | 'EXCEPT');
      return {
        left: sql.slice(0, match.index).trim(),
        op,
        right: sql.slice(match.index + match[0].length).trim(),
      };
    }
  }
  return null;
}

function evaluateFromAndJoins(
  fromClause: string,
  tables: RelationTable[],
  steps: ExecutionStep[]
): {
  workingRows: TupleRow[];
  workingColumns: ColumnSchema[];
  baseTableNames: string[];
} {
  // Check if comma-joined without explicit JOIN keyword
  if (!/\bJOIN\b/i.test(fromClause) && fromClause.includes(',')) {
    const parts = splitCommaList(fromClause);
    const expanded = parts.join(' CROSS JOIN ');
    return evaluateFromAndJoins(expanded, tables, steps);
  }

  // Split by JOIN keywords
  const joinRegex =
    /\b(NATURAL\s+JOIN|INNER\s+JOIN|LEFT\s+OUTER\s+JOIN|LEFT\s+JOIN|RIGHT\s+OUTER\s+JOIN|RIGHT\s+JOIN|FULL\s+OUTER\s+JOIN|FULL\s+JOIN|CROSS\s+JOIN|JOIN)\b/gi;

  const tokens: Array<{ type: string; segment: string }> = [];
  let lastEnd = 0;
  let lastJoinType = 'BASE';
  let match: RegExpExecArray | null;

  while ((match = joinRegex.exec(fromClause)) !== null) {
    if (isAtTopLevel(fromClause, match.index)) {
      tokens.push({
        type: lastJoinType,
        segment: fromClause.slice(lastEnd, match.index).trim(),
      });
      lastJoinType = match[1].toUpperCase().replace(/\s+/g, ' ');
      lastEnd = match.index + match[0].length;
    }
  }
  tokens.push({
    type: lastJoinType,
    segment: fromClause.slice(lastEnd).trim(),
  });

  const baseTableNames: string[] = [];
  let workingRows: TupleRow[] = [];
  let workingColumns: ColumnSchema[] = [];

  for (const tok of tokens) {
    if (tok.type === 'BASE') {
      const { table, alias } = resolveTableAndAlias(tok.segment, tables);
      baseTableNames.push(table.name);
      workingColumns = [];
      for (const c of table.columns) {
        workingColumns.push({ ...c });
        workingColumns.push({ ...c, name: `${alias}.${c.name}` });
        if (alias.toLowerCase() !== table.name.toLowerCase()) {
          workingColumns.push({ ...c, name: `${table.name}.${c.name}` });
        }
      }
      workingRows = table.rows.map((r) => {
        const out: TupleRow = { ...r };
        for (const [k, v] of Object.entries(r)) {
          out[`${alias}.${k}`] = v;
          out[`${table.name}.${k}`] = v;
        }
        return out;
      });

      steps.push({
        id: `sql-from-${table.name}`,
        operation: `Escaneo de Tabla (${table.name})`,
        expression: `FROM ${tok.segment}`,
        description: `Carga '${table.name}'${alias !== table.name ? ` con alias '${alias}'` : ''} (${table.rows.length} filas).`,
        outputColumns: table.columns.map((c) => c.name),
        outputRows: table.rows,
        rowCount: table.rows.length,
      });
    } else {
      // Parse table [alias] [ON condition]
      const onSplit = tok.segment.split(/\bON\b/i);
      const tablePart = onSplit[0].trim();
      const onCondition = onSplit.length > 1 ? onSplit.slice(1).join(' ON ').trim() : undefined;

      const { table, alias } = resolveTableAndAlias(tablePart, tables);
      baseTableNames.push(table.name);

      const prevUnqualifiedCols = workingColumns.filter((c) => !c.name.includes('.'));
      const commonColNames = prevUnqualifiedCols
        .filter((pc) => table.columns.some((tc) => tc.name.toLowerCase() === pc.name.toLowerCase()))
        .map((c) => c.name);

      // Update workingColumns
      const existingNames = new Set(workingColumns.map((c) => c.name.toLowerCase()));
      for (const c of table.columns) {
        if (!existingNames.has(c.name.toLowerCase())) {
          workingColumns.push({ ...c });
        }
        workingColumns.push({ ...c, name: `${alias}.${c.name}` });
        if (alias.toLowerCase() !== table.name.toLowerCase()) {
          workingColumns.push({ ...c, name: `${table.name}.${c.name}` });
        }
      }

      const nextRows: TupleRow[] = [];
      const matchedRight = new Set<number>();
      const isLeft = tok.type.startsWith('LEFT');
      const isRight = tok.type.startsWith('RIGHT');
      const isFull = tok.type.startsWith('FULL');
      const isNatural = tok.type === 'NATURAL JOIN';

      for (const lr of workingRows) {
        let matched = false;
        table.rows.forEach((rr, rIdx) => {
          const combined: TupleRow = { ...lr };
          for (const [k, v] of Object.entries(rr)) {
            if (!(k in combined)) combined[k] = v;
            combined[`${alias}.${k}`] = v;
            combined[`${table.name}.${k}`] = v;
          }

          let isMatch = true;
          if (isNatural && commonColNames.length > 0) {
            isMatch = commonColNames.every((cc) => valuesEqual(lr[cc], rr[cc]));
          } else if (onCondition) {
            isMatch = evaluatePredicate(onCondition, combined);
          }

          if (isMatch) {
            matched = true;
            matchedRight.add(rIdx);
            nextRows.push(combined);
          }
        });

        if (!matched && (isLeft || isFull)) {
          const padded: TupleRow = { ...lr };
          for (const c of table.columns) {
            if (!(c.name in padded)) padded[c.name] = null;
            padded[`${alias}.${c.name}`] = null;
            padded[`${table.name}.${c.name}`] = null;
          }
          nextRows.push(padded);
        }
      }

      if (isRight || isFull) {
        table.rows.forEach((rr, rIdx) => {
          if (!matchedRight.has(rIdx)) {
            const padded: TupleRow = {};
            for (const wc of workingColumns) {
              padded[wc.name] = null;
            }
            for (const [k, v] of Object.entries(rr)) {
              padded[k] = v;
              padded[`${alias}.${k}`] = v;
              padded[`${table.name}.${k}`] = v;
            }
            nextRows.push(padded);
          }
        });
      }

      workingRows = nextRows;
      const visibleCols = workingColumns.filter((c) => !c.name.includes('.')).map((c) => c.name);
      steps.push({
        id: `sql-join-${table.name}-${steps.length}`,
        operation: `${tok.type} (${table.name})`,
        expression: `${tok.type} ${tok.segment}`,
        description: `Combina con '${table.name}' (${workingRows.length} filas resultantes).`,
        outputColumns: visibleCols,
        outputRows: workingRows,
        rowCount: workingRows.length,
      });
    }
  }

  return { workingRows, workingColumns, baseTableNames };
}

function resolveTableAndAlias(
  segment: string,
  tables: RelationTable[]
): { table: RelationTable; alias: string } {
  const parts = segment.trim().split(/\s+/);
  const tableName = parts[0];
  let alias = tableName;
  if (parts.length === 2 && parts[1].toUpperCase() !== 'AS') {
    alias = parts[1];
  } else if (parts.length >= 3 && parts[1].toUpperCase() === 'AS') {
    alias = parts[2];
  }

  const table = tables.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
  if (!table) {
    const avail = tables.map((t) => t.name).join(', ');
    throw new Error(`La tabla '${tableName}' no existe en el esquema. Tablas disponibles: ${avail}.`);
  }
  return { table, alias };
}

function resolveSubqueriesInWhere(
  whereClause: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): string {
  // Replace `IN (SELECT ...)` with `IN (v1, v2, ...)`
  return whereClause.replace(
    /\bIN\s*\(\s*(SELECT\s+[\s\S]+?)\s*\)/gi,
    (_full, subSelect: string) => {
      const subRes = executeSelectQuery(subSelect, subSelect, tables, lang, startTime);
      if (!subRes.success || !subRes.resultRelation) {
        throw new Error(`Error en subconsulta: ${subRes.error?.detail ?? subSelect}`);
      }
      const firstCol = subRes.resultRelation.columns[0]?.name;
      if (!firstCol) return 'IN (NULL)';
      const vals = subRes.resultRelation.rows.map((r) => {
        const v = r[firstCol];
        return typeof v === 'string' ? `'${v}'` : String(v ?? 'NULL');
      });
      return `IN (${vals.length > 0 ? vals.join(', ') : 'NULL'})`;
    }
  );
}

function parseSelectProjectionItem(
  item: string,
  workingColumns?: ColumnSchema[]
): { expr: string; alias: string; inferredType: DataType } {
  const asMatch = item.trim().match(/^([\s\S]+?)\s+AS\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i);
  const spaceAliasMatch =
    !asMatch && !/[+\-*/()]/.test(item.trim())
      ? item.trim().match(/^([a-zA-Z_][a-zA-Z0-9_.]*)\s+([a-zA-Z_][a-zA-Z0-9_]*)$/)
      : null;

  const expr = asMatch
    ? asMatch[1].trim()
    : spaceAliasMatch
    ? spaceAliasMatch[1].trim()
    : item.trim();
  const alias = asMatch
    ? asMatch[2].trim()
    : spaceAliasMatch
    ? spaceAliasMatch[2].trim()
    : expr.includes('.') && !expr.includes('(')
    ? expr.split('.').pop()!
    : expr;

  let inferredType: DataType = 'VARCHAR';
  if (/^COUNT\s*\(/i.test(expr)) {
    inferredType = 'INTEGER';
  } else if (/^(SUM|AVG)\s*\(/i.test(expr)) {
    inferredType = 'DECIMAL';
  } else if (workingColumns) {
    const matched = workingColumns.find(
      (c) =>
        c.name.toLowerCase() === expr.toLowerCase() ||
        c.name.toLowerCase() === alias.toLowerCase()
    );
    if (matched) inferredType = matched.type;
  }

  return { expr, alias, inferredType };
}

function evaluateAggregateOrScalar(
  expr: string,
  bucket: TupleRow[],
  representative: TupleRow
): CellValue {
  const aggMatch = expr.trim().match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*(DISTINCT\s+)?([\s\S]+)\s*\)$/i);
  if (!aggMatch) {
    return resolveTerm(expr, { row: representative });
  }

  const fn = aggMatch[1].toUpperCase();
  const isDistinct = Boolean(aggMatch[2]);
  const arg = aggMatch[3].trim();

  if (fn === 'COUNT' && arg === '*') {
    return bucket.length;
  }

  let values = bucket
    .map((r) => resolveTerm(arg, { row: r }))
    .filter((v): v is string | number | boolean => v !== null && v !== undefined);

  if (isDistinct) {
    const seen = new Set<string>();
    values = values.filter((v) => {
      const k = `${typeof v}:${String(v)}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  if (fn === 'COUNT') {
    return values.length;
  }

  if (values.length === 0) return null;

  if (fn === 'SUM' || fn === 'AVG') {
    const nums = values.map((v) => Number(v)).filter((n) => !Number.isNaN(n));
    if (nums.length === 0) return null;
    const sum = nums.reduce((acc, n) => acc + n, 0);
    return fn === 'SUM' ? Number(sum.toFixed(2)) : Number((sum / nums.length).toFixed(2));
  }

  if (fn === 'MIN') {
    return values.reduce((min, cur) => (compareValues(cur, min) < 0 ? cur : min), values[0]);
  }

  if (fn === 'MAX') {
    return values.reduce((max, cur) => (compareValues(cur, max) > 0 ? cur : max), values[0]);
  }

  return null;
}

function expandInlineAggregatesInHaving(having: string, bucket: TupleRow[]): string {
  return having.replace(
    /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*(?:DISTINCT\s+)?[^)]+\)/gi,
    (match) => {
      const val = evaluateAggregateOrScalar(match, bucket, bucket[0] ?? {});
      if (val === null) return 'NULL';
      return typeof val === 'string' ? `'${val}'` : String(val);
    }
  );
}

function executeInsertQuery(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  const match = query.match(
    /^INSERT\s+INTO\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:\(([^)]+)\))?\s*VALUES\s*([\s\S]+)$/i
  );
  if (!match) {
    throw new Error(
      'Sintaxis INSERT inválida. Formato esperado: INSERT INTO tabla [(col1, col2, ...)] VALUES (val1, val2, ...);'
    );
  }

  const tableName = match[1];
  const explicitCols = match[2] ? splitCommaList(match[2]) : null;
  const valuesSection = match[3].trim();

  const nextDb = cloneTables(tables);
  const targetTable = nextDb.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
  if (!targetTable) {
    throw new Error(`La tabla '${tableName}' no existe.`);
  }

  const colOrder = explicitCols
    ? explicitCols.map((cName) => {
        const found = targetTable.columns.find(
          (c) => c.name.toLowerCase() === cName.toLowerCase()
        );
        if (!found) {
          throw new Error(
            `La columna '${cName}' no existe en la tabla '${targetTable.name}'.`
          );
        }
        return found;
      })
    : targetTable.columns;

  // Extract tuple groups (...), (...)
  const tupleGroups = extractParenthesizedGroups(valuesSection);
  if (tupleGroups.length === 0) {
    throw new Error('Debes proporcionar al menos una tupla entre paréntesis en VALUES (...).');
  }

  const insertedRows: TupleRow[] = [];
  for (const grp of tupleGroups) {
    const rawVals = splitCommaList(grp);
    if (rawVals.length !== colOrder.length) {
      throw new Error(
        `La tupla (${grp}) tiene ${rawVals.length} valores, pero se esperaban ${colOrder.length} columnas (${colOrder.map((c) => c.name).join(', ')}).`
      );
    }

    const newRow: TupleRow = {};
    for (const c of targetTable.columns) {
      newRow[c.name] = c.defaultValue ?? null;
    }

    colOrder.forEach((col, idx) => {
      newRow[col.name] = coerceValueToType(resolveTerm(rawVals[idx], { row: {} }), col.type);
    });

    // Check Primary Key uniqueness
    const pkCols = targetTable.columns.filter((c) => c.primaryKey);
    if (pkCols.length > 0) {
      const duplicate = targetTable.rows.some((existing) =>
        pkCols.every((pk) => valuesEqual(existing[pk.name], newRow[pk.name]))
      );
      if (duplicate) {
        const pkDesc = pkCols.map((pk) => `${pk.name}=${newRow[pk.name]}`).join(', ');
        throw new Error(
          `Violación de Clave Primaria (PRIMARY KEY) en '${targetTable.name}': ya existe un registro con (${pkDesc}).`
        );
      }
    }

    targetTable.rows.push(newRow);
    insertedRows.push(newRow);
  }

  const elapsed = Number((performance.now() - startTime).toFixed(2));
  const colNames = targetTable.columns.map((c) => c.name);

  return {
    success: true,
    language: lang,
    query: rawQuery,
    timestamp: new Date().toISOString(),
    executionTimeMs: elapsed,
    affectedRows: insertedRows.length,
    mutatedDatabase: nextDb,
    resultRelation: {
      name: targetTable.name,
      columns: targetTable.columns,
      rows: targetTable.rows,
    },
    message: `INSERT INTO '${targetTable.name}': ${insertedRows.length} fila(s) insertada(s) correctamente.`,
    steps: [
      {
        id: 'sql-insert',
        operation: `Inserción DML (INSERT INTO ${targetTable.name})`,
        expression: rawQuery,
        description: `Inserta ${insertedRows.length} nueva(s) tupla(s) en '${targetTable.name}'. Total actual: ${targetTable.rows.length} filas.`,
        outputColumns: colNames,
        outputRows: targetTable.rows,
        rowCount: targetTable.rows.length,
      },
    ],
  };
}

function executeUpdateQuery(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  const match = query.match(
    /^UPDATE\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+SET\s+([\s\S]+?)(?:\s+WHERE\s+([\s\S]+))?$/i
  );
  if (!match) {
    throw new Error(
      'Sintaxis UPDATE inválida. Formato esperado: UPDATE tabla SET col1 = val1, col2 = val2 [WHERE condición];'
    );
  }

  const tableName = match[1];
  const setClause = match[2].trim();
  const whereClause = match[3]?.trim();

  const nextDb = cloneTables(tables);
  const targetTable = nextDb.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
  if (!targetTable) {
    throw new Error(`La tabla '${tableName}' no existe.`);
  }

  const assignments = splitCommaList(setClause).map((item) => {
    const eqIdx = item.indexOf('=');
    if (eqIdx === -1) {
      throw new Error(`Asignación inválida '${item}' en cláusula SET.`);
    }
    const colName = item.slice(0, eqIdx).trim();
    const valExpr = item.slice(eqIdx + 1).trim();
    const colSchema = targetTable.columns.find(
      (c) => c.name.toLowerCase() === colName.toLowerCase()
    );
    if (!colSchema) {
      throw new Error(`La columna '${colName}' no existe en '${targetTable.name}'.`);
    }
    return { colSchema, valExpr };
  });

  let updatedCount = 0;
  targetTable.rows = targetTable.rows.map((row) => {
    if (!whereClause || evaluatePredicate(whereClause, row)) {
      updatedCount += 1;
      const copy: TupleRow = { ...row };
      for (const a of assignments) {
        const rawVal = resolveTerm(a.valExpr, { row });
        copy[a.colSchema.name] = coerceValueToType(rawVal, a.colSchema.type);
      }
      return copy;
    }
    return row;
  });

  const elapsed = Number((performance.now() - startTime).toFixed(2));
  const colNames = targetTable.columns.map((c) => c.name);

  return {
    success: true,
    language: lang,
    query: rawQuery,
    timestamp: new Date().toISOString(),
    executionTimeMs: elapsed,
    affectedRows: updatedCount,
    mutatedDatabase: nextDb,
    resultRelation: {
      name: targetTable.name,
      columns: targetTable.columns,
      rows: targetTable.rows,
    },
    message: `UPDATE '${targetTable.name}': ${updatedCount} fila(s) actualizada(s).`,
    steps: [
      {
        id: 'sql-update',
        operation: `Actualización DML (UPDATE ${targetTable.name})`,
        expression: rawQuery,
        description: `Actualiza ${updatedCount} fila(s) en '${targetTable.name}'.`,
        outputColumns: colNames,
        outputRows: targetTable.rows,
        rowCount: targetTable.rows.length,
      },
    ],
  };
}

function executeDeleteQuery(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  const match = query.match(
    /^DELETE\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+WHERE\s+([\s\S]+))?$/i
  );
  if (!match) {
    throw new Error(
      'Sintaxis DELETE inválida. Formato esperado: DELETE FROM tabla [WHERE condición];'
    );
  }

  const tableName = match[1];
  const whereClause = match[2]?.trim();

  const nextDb = cloneTables(tables);
  const targetTable = nextDb.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
  if (!targetTable) {
    throw new Error(`La tabla '${tableName}' no existe.`);
  }

  const beforeCount = targetTable.rows.length;
  targetTable.rows = targetTable.rows.filter((row) =>
    whereClause ? !evaluatePredicate(whereClause, row) : false
  );
  const deletedCount = beforeCount - targetTable.rows.length;

  const elapsed = Number((performance.now() - startTime).toFixed(2));
  const colNames = targetTable.columns.map((c) => c.name);

  return {
    success: true,
    language: lang,
    query: rawQuery,
    timestamp: new Date().toISOString(),
    executionTimeMs: elapsed,
    affectedRows: deletedCount,
    mutatedDatabase: nextDb,
    resultRelation: {
      name: targetTable.name,
      columns: targetTable.columns,
      rows: targetTable.rows,
    },
    message: `DELETE FROM '${targetTable.name}': ${deletedCount} fila(s) eliminada(s).`,
    steps: [
      {
        id: 'sql-delete',
        operation: `Eliminación DML (DELETE FROM ${targetTable.name})`,
        expression: rawQuery,
        description: `Elimina ${deletedCount} fila(s) de '${targetTable.name}'. Quedan ${targetTable.rows.length} filas.`,
        outputColumns: colNames,
        outputRows: targetTable.rows,
        rowCount: targetTable.rows.length,
      },
    ],
  };
}

function executeCreateTable(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  const match = query.match(
    /^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([\s\S]+)\)$/i
  );
  if (!match) {
    throw new Error(
      'Sintaxis CREATE TABLE inválida. Ejemplo: CREATE TABLE Laboratorio (id_lab INTEGER PRIMARY KEY, nombre VARCHAR NOT NULL, capacidad INTEGER DEFAULT 25);'
    );
  }

  const tableName = match[1].trim();
  const colsBody = match[2].trim();

  const nextDb = cloneTables(tables);
  if (nextDb.some((t) => t.name.toLowerCase() === tableName.toLowerCase())) {
    throw new Error(`La tabla '${tableName}' ya existe en el esquema activo.`);
  }

  const colDefs = splitCommaList(colsBody);
  const columns: ColumnSchema[] = [];
  const tableLevelPKs = new Set<string>();

  for (const def of colDefs) {
    const pkConstraint = def.match(/^PRIMARY\s+KEY\s*\(([^)]+)\)$/i);
    if (pkConstraint) {
      splitCommaList(pkConstraint[1]).forEach((c) => tableLevelPKs.add(c.toLowerCase()));
      continue;
    }

    const parts = def.trim().split(/\s+/);
    if (parts.length < 2) {
      throw new Error(`Definición de columna inválida: '${def}'. Especifica nombre y tipo.`);
    }

    const colName = parts[0];
    const rawType = parts[1].toUpperCase().replace(/\(.*\)/, '');
    const type = normalizeSQLType(rawType);
    const upperDef = def.toUpperCase();
    const primaryKey = upperDef.includes('PRIMARY KEY');
    const nullable = !primaryKey && !upperDef.includes('NOT NULL');
    const unique = primaryKey || upperDef.includes('UNIQUE');

    let defaultValue: CellValue | undefined;
    const defMatch = def.match(/\bDEFAULT\s+('[^']*'|"[^"]*"|-?\d+(?:\.\d+)?|true|false|NULL)/i);
    if (defMatch) {
      defaultValue = coerceValueToType(resolveTerm(defMatch[1], { row: {} }), type);
    }

    let references: { table: string; column: string } | undefined;
    const refMatch = def.match(/\bREFERENCES\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\)/i);
    if (refMatch) {
      references = { table: refMatch[1], column: refMatch[2] };
    }

    columns.push({
      name: colName,
      type,
      primaryKey,
      nullable,
      unique,
      defaultValue,
      references,
      description: `Columna definida mediante DDL (${type})`,
    });
  }

  for (const col of columns) {
    if (tableLevelPKs.has(col.name.toLowerCase())) {
      col.primaryKey = true;
      col.nullable = false;
    }
  }

  const newTable: RelationTable = {
    name: tableName,
    description: `Tabla creada dinámicamente mediante SQL DDL (${columns.length} atributos).`,
    columns,
    rows: [],
  };

  nextDb.push(newTable);
  const elapsed = Number((performance.now() - startTime).toFixed(2));
  const colNames = columns.map((c) => c.name);

  return {
    success: true,
    language: lang,
    query: rawQuery,
    timestamp: new Date().toISOString(),
    executionTimeMs: elapsed,
    mutatedDatabase: nextDb,
    resultRelation: {
      name: newTable.name,
      columns: newTable.columns,
      rows: newTable.rows,
    },
    message: `CREATE TABLE '${tableName}' ejecutado con éxito (${columns.length} columnas creadas).`,
    steps: [
      {
        id: 'sql-ddl-create',
        operation: `DDL CREATE TABLE ${tableName}`,
        expression: rawQuery,
        description: `Registra la nueva relación '${tableName}' con atributos [${colNames.join(', ')}].`,
        outputColumns: colNames,
        outputRows: [],
        rowCount: 0,
      },
    ],
  };
}

function executeAlterTable(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  const nextDb = cloneTables(tables);

  // 1. ADD [COLUMN] col TYPE [DEFAULT val]
  const addMatch = query.match(
    /^ALTER\s+TABLE\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+ADD\s+(?:COLUMN\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s+([a-zA-Z0-9_()]+)(?:\s+([\s\S]+))?$/i
  );
  if (addMatch) {
    const tableName = addMatch[1];
    const colName = addMatch[2];
    const type = normalizeSQLType(addMatch[3]);
    const extra = addMatch[4] ?? '';

    const table = nextDb.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
    if (!table) throw new Error(`La tabla '${tableName}' no existe.`);
    if (table.columns.some((c) => c.name.toLowerCase() === colName.toLowerCase())) {
      throw new Error(`La columna '${colName}' ya existe en '${table.name}'.`);
    }

    let defaultVal: CellValue = null;
    const defMatch = extra.match(/\bDEFAULT\s+('[^']*'|"[^"]*"|-?\d+(?:\.\d+)?|true|false|NULL)/i);
    if (defMatch) {
      defaultVal = coerceValueToType(resolveTerm(defMatch[1], { row: {} }), type);
    }

    table.columns.push({
      name: colName,
      type,
      nullable: !extra.toUpperCase().includes('NOT NULL'),
      defaultValue: defaultVal,
      description: `Columna agregada vía ALTER TABLE`,
    });

    table.rows = table.rows.map((r) => ({ ...r, [colName]: defaultVal }));
    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const colNames = table.columns.map((c) => c.name);

    return {
      success: true,
      language: lang,
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      mutatedDatabase: nextDb,
      resultRelation: {
        name: table.name,
        columns: table.columns,
        rows: table.rows,
      },
      message: `ALTER TABLE '${table.name}': columna '${colName}' (${type}) añadida correctamente.`,
      steps: [
        {
          id: 'sql-ddl-alter-add',
          operation: `DDL ALTER TABLE ADD COLUMN`,
          expression: rawQuery,
          description: `Agrega el atributo '${colName}' (${type}) a '${table.name}'.`,
          outputColumns: colNames,
          outputRows: table.rows,
          rowCount: table.rows.length,
        },
      ],
    };
  }

  // 2. DROP [COLUMN] col
  const dropColMatch = query.match(
    /^ALTER\s+TABLE\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+DROP\s+(?:COLUMN\s+)?([a-zA-Z_][a-zA-Z0-9_]*)$/i
  );
  if (dropColMatch) {
    const tableName = dropColMatch[1];
    const colName = dropColMatch[2];
    const table = nextDb.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
    if (!table) throw new Error(`La tabla '${tableName}' no existe.`);

    const colIdx = table.columns.findIndex((c) => c.name.toLowerCase() === colName.toLowerCase());
    if (colIdx === -1) {
      throw new Error(`La columna '${colName}' no existe en '${table.name}'.`);
    }
    const exactColName = table.columns[colIdx].name;
    table.columns.splice(colIdx, 1);
    table.rows = table.rows.map((r) => {
      const copy = { ...r };
      delete copy[exactColName];
      return copy;
    });

    const elapsed = Number((performance.now() - startTime).toFixed(2));
    const colNames = table.columns.map((c) => c.name);
    return {
      success: true,
      language: lang,
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      mutatedDatabase: nextDb,
      resultRelation: {
        name: table.name,
        columns: table.columns,
        rows: table.rows,
      },
      message: `ALTER TABLE '${table.name}': columna '${exactColName}' eliminada.`,
      steps: [
        {
          id: 'sql-ddl-alter-drop',
          operation: `DDL ALTER TABLE DROP COLUMN`,
          expression: rawQuery,
          description: `Elimina el atributo '${exactColName}' de '${table.name}'.`,
          outputColumns: colNames,
          outputRows: table.rows,
          rowCount: table.rows.length,
        },
      ],
    };
  }

  // 3. RENAME COLUMN old TO new / RENAME TO new_table
  const renameColMatch = query.match(
    /^ALTER\s+TABLE\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+RENAME\s+COLUMN\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+TO\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i
  );
  if (renameColMatch) {
    const table = nextDb.find((t) => t.name.toLowerCase() === renameColMatch[1].toLowerCase());
    if (!table) throw new Error(`La tabla '${renameColMatch[1]}' no existe.`);
    const col = table.columns.find(
      (c) => c.name.toLowerCase() === renameColMatch[2].toLowerCase()
    );
    if (!col) throw new Error(`La columna '${renameColMatch[2]}' no existe en '${table.name}'.`);
    const oldName = col.name;
    const newName = renameColMatch[3];
    col.name = newName;
    table.rows = table.rows.map((r) => {
      const next: TupleRow = {};
      for (const [k, v] of Object.entries(r)) {
        next[k === oldName ? newName : k] = v;
      }
      return next;
    });

    const elapsed = Number((performance.now() - startTime).toFixed(2));
    return {
      success: true,
      language: lang,
      query: rawQuery,
      timestamp: new Date().toISOString(),
      executionTimeMs: elapsed,
      mutatedDatabase: nextDb,
      resultRelation: {
        name: table.name,
        columns: table.columns,
        rows: table.rows,
      },
      message: `ALTER TABLE '${table.name}': columna '${oldName}' renombrada a '${newName}'.`,
      steps: [
        {
          id: 'sql-ddl-rename-col',
          operation: 'DDL ALTER TABLE RENAME COLUMN',
          expression: rawQuery,
          description: `Renombra '${oldName}' a '${newName}' en '${table.name}'.`,
          outputColumns: table.columns.map((c) => c.name),
          outputRows: table.rows,
          rowCount: table.rows.length,
        },
      ],
    };
  }

  throw new Error(
    'Sintaxis ALTER TABLE no reconocida. Soportado: ALTER TABLE t ADD [COLUMN] col TIPO [DEFAULT val] | DROP [COLUMN] col | RENAME COLUMN old TO new.'
  );
}

function executeDropTable(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  const match = query.match(/^DROP\s+TABLE\s+(IF\s+EXISTS\s+)?([a-zA-Z_][a-zA-Z0-9_]*)$/i);
  if (!match) {
    throw new Error('Sintaxis DROP TABLE inválida. Ejemplo: DROP TABLE Laboratorio;');
  }

  const ifExists = Boolean(match[1]);
  const tableName = match[2];
  const nextDb = cloneTables(tables);
  const idx = nextDb.findIndex((t) => t.name.toLowerCase() === tableName.toLowerCase());

  if (idx === -1) {
    if (ifExists) {
      const elapsed = Number((performance.now() - startTime).toFixed(2));
      return {
        success: true,
        language: lang,
        query: rawQuery,
        timestamp: new Date().toISOString(),
        executionTimeMs: elapsed,
        mutatedDatabase: nextDb,
        message: `DROP TABLE IF EXISTS: la tabla '${tableName}' no existía (sin cambios).`,
        steps: [],
      };
    }
    throw new Error(`La tabla '${tableName}' no existe.`);
  }

  const removed = nextDb.splice(idx, 1)[0];
  const elapsed = Number((performance.now() - startTime).toFixed(2));

  return {
    success: true,
    language: lang,
    query: rawQuery,
    timestamp: new Date().toISOString(),
    executionTimeMs: elapsed,
    mutatedDatabase: nextDb,
    message: `DROP TABLE '${removed.name}' ejecutado correctamente. La tabla fue eliminada del esquema.`,
    steps: [
      {
        id: 'sql-ddl-drop',
        operation: `DDL DROP TABLE ${removed.name}`,
        expression: rawQuery,
        description: `Elimina la relación '${removed.name}' del esquema activo.`,
        outputColumns: ['tabla_eliminada', 'tuplas_eliminadas'],
        outputRows: [{ tabla_eliminada: removed.name, tuplas_eliminadas: removed.rows.length }],
        rowCount: 1,
      },
    ],
  };
}

function executeTruncateTable(
  query: string,
  rawQuery: string,
  tables: RelationTable[],
  lang: QueryLanguage,
  startTime: number
): QueryEvaluationResult {
  const match = query.match(/^TRUNCATE\s+(?:TABLE\s+)?([a-zA-Z_][a-zA-Z0-9_]*)$/i);
  if (!match) {
    throw new Error('Sintaxis TRUNCATE inválida. Ejemplo: TRUNCATE TABLE Inscripcion;');
  }

  const tableName = match[1];
  const nextDb = cloneTables(tables);
  const target = nextDb.find((t) => t.name.toLowerCase() === tableName.toLowerCase());
  if (!target) {
    throw new Error(`La tabla '${tableName}' no existe.`);
  }

  const removedCount = target.rows.length;
  target.rows = [];
  const elapsed = Number((performance.now() - startTime).toFixed(2));
  const colNames = target.columns.map((c) => c.name);

  return {
    success: true,
    language: lang,
    query: rawQuery,
    timestamp: new Date().toISOString(),
    executionTimeMs: elapsed,
    affectedRows: removedCount,
    mutatedDatabase: nextDb,
    resultRelation: {
      name: target.name,
      columns: target.columns,
      rows: target.rows,
    },
    message: `TRUNCATE TABLE '${target.name}': se vaciaron ${removedCount} tupla(s) conservando su estructura.`,
    steps: [
      {
        id: 'sql-ddl-truncate',
        operation: `DDL TRUNCATE TABLE ${target.name}`,
        expression: rawQuery,
        description: `Vacía todas las filas (${removedCount}) de '${target.name}'.`,
        outputColumns: colNames,
        outputRows: [],
        rowCount: 0,
      },
    ],
  };
}

function extractParenthesizedGroups(input: string): string[] {
  const groups: string[] = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let startIdx = -1;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') {
        if (depth === 0) startIdx = i + 1;
        depth++;
      } else if (ch === ')') {
        depth--;
        if (depth === 0 && startIdx !== -1) {
          groups.push(input.slice(startIdx, i).trim());
          startIdx = -1;
        }
      }
    }
  }
  return groups;
}

function normalizeSQLType(raw: string): DataType {
  const up = raw.toUpperCase().replace(/\(.*\)/, '');
  if (['INT', 'INTEGER', 'SMALLINT', 'BIGINT', 'SERIAL'].includes(up)) return 'INTEGER';
  if (['DECIMAL', 'NUMERIC', 'FLOAT', 'DOUBLE', 'REAL', 'NUMBER'].includes(up)) return 'DECIMAL';
  if (['BOOL', 'BOOLEAN'].includes(up)) return 'BOOLEAN';
  if (['DATE', 'DATETIME', 'TIMESTAMP'].includes(up)) return 'DATE';
  return 'VARCHAR';
}

function coerceValueToType(val: CellValue, type: DataType): CellValue {
  if (val === null || val === undefined) return null;
  if (type === 'INTEGER') {
    const n = Number(val);
    return Number.isNaN(n) ? 0 : Math.trunc(n);
  }
  if (type === 'DECIMAL') {
    const n = Number(val);
    return Number.isNaN(n) ? 0 : n;
  }
  if (type === 'BOOLEAN') {
    if (typeof val === 'boolean') return val;
    const s = String(val).toLowerCase();
    return s === 'true' || s === '1' || s === 'verdadero';
  }
  return String(val);
}

function buildEquivalentFromSelect(
  rawQuery: string,
  baseTables: string[],
  outCols: string[],
  whereClause?: string
): EquivalentTranslations {
  const relExpr = baseTables.length > 0 ? baseTables.join(' ⋈ ') : 'Relacion';
  const raCond = whereClause
    ? whereClause.replace(/\bAND\b/gi, '∧').replace(/\bOR\b/gi, '∨').replace(/\bNOT\s+/gi, '¬')
    : '';
  const raInner = raCond ? `σ_{${raCond}}(${relExpr})` : relExpr;

  return {
    sql: rawQuery,
    ra: `π_{${outCols.join(', ')}}(${raInner})`,
    trc: `{ ${outCols.map((c) => `t.${c}`).join(', ')} | ${baseTables
      .map((t, i) => `${t}(t${i === 0 ? '' : i + 1})`)
      .join(' ∧ ')}${raCond ? ` ∧ ${raCond}` : ''} }`,
    drc: `{ <${outCols.join(', ')}> | ${baseTables
      .map((t) => `${t}(...)`)
      .join(' ∧ ')}${raCond ? ` ∧ ${raCond}` : ''} }`,
  };
}
