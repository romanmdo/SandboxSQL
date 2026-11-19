import type { CellValue, TupleRow } from '../types/database';

export interface EvalContext {
  /** Flat row or scoped variables like { "t.nombre": "Ana", "nombre": "Ana" } */
  row: TupleRow;
}

/**
 * Resolves an identifier or literal against a tuple evaluation context.
 */
export function resolveTerm(raw: string, ctx: EvalContext): CellValue {
  const expr = raw.trim();
  if (!expr) return null;

  // Parenthesized expression
  if (expr.startsWith('(') && expr.endsWith(')') && isBalancedParens(expr.slice(1, -1))) {
    return resolveTerm(expr.slice(1, -1), ctx);
  }

  // String literal (single or double quotes)
  if (
    (expr.startsWith("'") && expr.endsWith("'")) ||
    (expr.startsWith('"') && expr.endsWith('"'))
  ) {
    return expr.slice(1, -1);
  }

  // Boolean & null literals
  const lower = expr.toLowerCase();
  if (lower === 'true' || lower === 'verdadero') return true;
  if (lower === 'false' || lower === 'falso') return false;
  if (lower === 'null' || lower === 'nulo') return null;

  // Numeric literal
  if (/^-?\d+(\.\d+)?$/.test(expr)) {
    return Number(expr);
  }

  // Simple arithmetic (+, -, *, /) outside quotes and parens
  const arith = splitTopLevelArithmetic(expr);
  if (arith) {
    const leftVal = resolveTerm(arith.left, ctx);
    const rightVal = resolveTerm(arith.right, ctx);
    if (typeof leftVal === 'number' && typeof rightVal === 'number') {
      switch (arith.op) {
        case '+':
          return Number((leftVal + rightVal).toFixed(4));
        case '-':
          return Number((leftVal - rightVal).toFixed(4));
        case '*':
          return Number((leftVal * rightVal).toFixed(4));
        case '/':
          return rightVal === 0 ? null : Number((leftVal / rightVal).toFixed(4));
      }
    }
    if (arith.op === '+' && (typeof leftVal === 'string' || typeof rightVal === 'string')) {
      return `${leftVal ?? ''}${rightVal ?? ''}`;
    }
  }

  // Bracket notation lookup: t[cod_auto], t['cod_auto'], t["cod_auto"], t[cod_auto)
  const bracketMatch = expr.match(
    /^([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)\[\s*['"]?([^\s[\]()"'"]+)['"]?\s*[\]\)]$/
  );
  const keys = Object.keys(ctx.row);
  if (bracketMatch) {
    const varName = bracketMatch[1];
    const colName = bracketMatch[2];
    const scopedKey = `${varName}.${colName}`;
    if (scopedKey in ctx.row) {
      return ctx.row[scopedKey];
    }
    const ciKey = keys.find((k) => k.toLowerCase() === scopedKey.toLowerCase());
    if (ciKey !== undefined) {
      return ctx.row[ciKey];
    }
    if (colName in ctx.row) {
      return ctx.row[colName];
    }
    const ciCol = keys.find((k) => k.toLowerCase() === colName.toLowerCase());
    if (ciCol !== undefined) {
      return ctx.row[ciCol];
    }
    const suffix = keys.find((k) => k.toLowerCase().endsWith(`.${colName.toLowerCase()}`));
    if (suffix !== undefined) {
      return ctx.row[suffix];
    }
  }

  // Direct lookup in row
  if (expr in ctx.row) {
    return ctx.row[expr];
  }

  // Case-insensitive lookup in row
  const exactCi = keys.find((k) => k.toLowerCase() === lower);
  if (exactCi !== undefined) {
    return ctx.row[exactCi];
  }

  // Unqualified suffix lookup (e.g. "nombre" matching "e.nombre" or "Estudiante.nombre", or "e.nombre" matching "nombre")
  const dotIdx = expr.indexOf('.');
  if (dotIdx !== -1) {
    const colPart = expr.slice(dotIdx + 1).toLowerCase();
    const suffixMatch = keys.find(
      (k) => k.toLowerCase() === colPart || k.toLowerCase().endsWith(`.${colPart}`)
    );
    if (suffixMatch !== undefined) {
      return ctx.row[suffixMatch];
    }
  } else {
    const suffixMatch = keys.find((k) => k.toLowerCase().endsWith(`.${lower}`));
    if (suffixMatch !== undefined) {
      return ctx.row[suffixMatch];
    }
  }

  return expr;
}

export function isBalancedParens(s: string): boolean {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') {
        depth--;
        if (depth < 0) return false;
      }
    }
  }
  return depth === 0 && !inSingle && !inDouble;
}

function splitTopLevelArithmetic(
  expr: string
): { left: string; op: '+' | '-' | '*' | '/'; right: string } | null {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  // Lower precedence first (+, -), scanning right-to-left
  for (const ops of [['+', '-'], ['*', '/']] as const) {
    for (let i = expr.length - 1; i > 0; i--) {
      const ch = expr[i];
      if (ch === "'" && !inDouble) inSingle = !inSingle;
      else if (ch === '"' && !inSingle) inDouble = !inDouble;
      else if (!inSingle && !inDouble) {
        if (ch === ')') depth++;
        else if (ch === '(') depth--;
        else if (depth === 0 && (ops as readonly string[]).includes(ch)) {
          // Make sure '-' is binary, not unary after another operator
          const leftPart = expr.slice(0, i).trim();
          const rightPart = expr.slice(i + 1).trim();
          if (leftPart && rightPart && !/[+\-*/(<>=!∧∨]$/.test(leftPart)) {
            return {
              left: leftPart,
              op: ch as '+' | '-' | '*' | '/',
              right: rightPart,
            };
          }
        }
      }
    }
  }
  return null;
}

/**
 * Splits an expression by top-level occurrences of a delimiter token.
 */
export function splitByTopLevelKeyword(expr: string, patterns: string[]): string[] {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  const parts: string[] = [];
  let lastIdx = 0;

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
      for (const pat of patterns) {
        const isWord = /^[a-zA-Z]+$/.test(pat);
        if (isWord) {
          const prevChar = i > 0 ? expr[i - 1] : ' ';
          const nextChar = i + pat.length < expr.length ? expr[i + pat.length] : ' ';
          if (
            !/[\s()]/.test(prevChar) ||
            !/[\s()]/.test(nextChar)
          ) {
            continue;
          }
        }
        if (expr.slice(i, i + pat.length).toLowerCase() === pat.toLowerCase()) {
          parts.push(expr.slice(lastIdx, i).trim());
          lastIdx = i + pat.length;
          i += pat.length - 1;
          break;
        }
      }
    }
  }

  if (parts.length === 0) return [expr.trim()];
  parts.push(expr.slice(lastIdx).trim());
  return parts.filter((p) => p.length > 0);
}

/**
 * Evaluates a boolean predicate string against a TupleRow context.
 */
export function evaluatePredicate(predicateRaw: string, row: TupleRow): boolean {
  const expr = predicateRaw.trim();
  if (!expr) return true;

  // Strip outer balanced parentheses
  if (expr.startsWith('(') && expr.endsWith(')') && isBalancedParens(expr.slice(1, -1))) {
    return evaluatePredicate(expr.slice(1, -1), row);
  }

  // 1. Implication (->, =>, →)
  const impParts = splitByTopLevelKeyword(expr, ['→', '->', '=>']);
  if (impParts.length === 2) {
    return !evaluatePredicate(impParts[0], row) || evaluatePredicate(impParts[1], row);
  }

  // 2. Disjunction (∨, OR, ||)
  const orParts = splitByTopLevelKeyword(expr, ['∨', '||', 'OR']);
  if (orParts.length > 1) {
    return orParts.some((part) => evaluatePredicate(part, row));
  }

  // 3. Conjunction (∧, AND, &&) — watch out for BETWEEN ... AND ...
  const andParts = splitConjunctionRespectingBetween(expr);
  if (andParts.length > 1) {
    return andParts.every((part) => evaluatePredicate(part, row));
  }

  // 4. Negation (¬, NOT, !)
  if (expr.startsWith('¬')) {
    return !evaluatePredicate(expr.slice(1), row);
  }
  if (/^not\s+/i.test(expr)) {
    return !evaluatePredicate(expr.replace(/^not\s+/i, ''), row);
  }
  if (expr.startsWith('!') && !expr.startsWith('!=')) {
    return !evaluatePredicate(expr.slice(1), row);
  }

  const ctx: EvalContext = { row };

  // 5. IS NOT NULL / IS NULL
  const isNotNullMatch = expr.match(/^(.+?)\s+IS\s+NOT\s+NULL$/i);
  if (isNotNullMatch) {
    const val = resolveTerm(isNotNullMatch[1], ctx);
    return val !== null && val !== undefined;
  }
  const isNullMatch = expr.match(/^(.+?)\s+IS\s+NULL$/i);
  if (isNullMatch) {
    const val = resolveTerm(isNullMatch[1], ctx);
    return val === null || val === undefined;
  }

  // 6. BETWEEN a AND b
  const betweenMatch = expr.match(/^(.+?)\s+BETWEEN\s+(.+?)\s+AND\s+(.+)$/i);
  if (betweenMatch) {
    const val = resolveTerm(betweenMatch[1], ctx);
    const low = resolveTerm(betweenMatch[2], ctx);
    const high = resolveTerm(betweenMatch[3], ctx);
    if (val === null || low === null || high === null) return false;
    return compareValues(val, low) >= 0 && compareValues(val, high) <= 0;
  }

  // 7. NOT IN (...) / IN (...)
  const inMatch = expr.match(/^(.+?)\s+(NOT\s+)?IN\s*\((.+)\)$/i);
  if (inMatch) {
    const leftVal = resolveTerm(inMatch[1], ctx);
    const isNegated = Boolean(inMatch[2]);
    const listItems = splitCommaList(inMatch[3]).map((item) => resolveTerm(item, ctx));
    const found = listItems.some((item) => valuesEqual(leftVal, item));
    return isNegated ? !found : found;
  }

  // 8. NOT LIKE / LIKE
  const likeMatch = expr.match(/^(.+?)\s+(NOT\s+)?LIKE\s+(.+)$/i);
  if (likeMatch) {
    const leftVal = String(resolveTerm(likeMatch[1], ctx) ?? '');
    const isNegated = Boolean(likeMatch[2]);
    const patternRaw = String(resolveTerm(likeMatch[3], ctx) ?? '');
    const regexStr =
      '^' +
      patternRaw
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replace(/%/g, '.*')
        .replace(/_/g, '.') +
      '$';
    const matches = new RegExp(regexStr, 'i').test(leftVal);
    return isNegated ? !matches : matches;
  }

  // 9. Standard comparison operators: >=, <=, !=, <>, ≠, ≥, ≤, ==, =, >, <
  const compOps = ['>=', '<=', '!=', '<>', '==', '≠', '≥', '≤', '=', '>', '<'];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (depth === 0) {
        for (const op of compOps) {
          if (expr.slice(i, i + op.length) === op) {
            const leftTerm = expr.slice(0, i).trim();
            const rightTerm = expr.slice(i + op.length).trim();
            const leftVal = resolveTerm(leftTerm, ctx);
            const rightVal = resolveTerm(rightTerm, ctx);
            return evaluateComparison(leftVal, op, rightVal);
          }
        }
      }
    }
  }

  // Boolean column or literal directly
  const singleVal = resolveTerm(expr, ctx);
  return Boolean(singleVal);
}

function splitConjunctionRespectingBetween(expr: string): string[] {
  // First split by ∧ and &&
  const symbolSplit = splitByTopLevelKeyword(expr, ['∧', '&&']);
  if (symbolSplit.length > 1) {
    return symbolSplit.flatMap((part) => splitConjunctionRespectingBetween(part));
  }

  // Split by top-level word AND, ignoring the AND that belongs to a BETWEEN clause
  const rawParts = splitByTopLevelKeyword(expr, ['AND']);
  if (rawParts.length <= 1) return [expr.trim()];

  const merged: string[] = [];
  for (let i = 0; i < rawParts.length; i++) {
    const current = rawParts[i];
    if (/\bBETWEEN\s+[^()]+$/i.test(current) && i + 1 < rawParts.length) {
      merged.push(`${current} AND ${rawParts[i + 1]}`);
      i++;
    } else {
      merged.push(current);
    }
  }
  return merged;
}

export function splitCommaList(input: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let start = 0;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
      else if (ch === ',' && depth === 0) {
        result.push(input.slice(start, i).trim());
        start = i + 1;
      }
    }
  }
  const tail = input.slice(start).trim();
  if (tail) result.push(tail);
  return result;
}

export function valuesEqual(a: CellValue, b: CellValue): boolean {
  if (a === b) return true;
  if (a === null || b === null) return false;
  if (typeof a === 'number' && typeof b === 'string' && /^-?\d+(\.\d+)?$/.test(b.trim())) {
    return a === Number(b);
  }
  if (typeof b === 'number' && typeof a === 'string' && /^-?\d+(\.\d+)?$/.test(a.trim())) {
    return Number(a) === b;
  }
  return String(a).toLowerCase() === String(b).toLowerCase() && typeof a === typeof b;
}

export function compareValues(a: CellValue, b: CellValue): number {
  if (a === b) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  if (typeof a === 'number' && typeof b === 'number') {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  const numA = Number(a);
  const numB = Number(b);
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && String(a).trim() !== '' && String(b).trim() !== '') {
    return numA < numB ? -1 : numA > numB ? 1 : 0;
  }
  return String(a).localeCompare(String(b));
}

function evaluateComparison(left: CellValue, op: string, right: CellValue): boolean {
  if (left === null || right === null) {
    if (op === '!=' || op === '<>' || op === '≠') return left !== right;
    if (op === '=' || op === '==') return left === right;
    return false;
  }
  switch (op) {
    case '=':
    case '==':
      return valuesEqual(left, right);
    case '!=':
    case '<>':
    case '≠':
      return !valuesEqual(left, right);
    case '>':
      return compareValues(left, right) > 0;
    case '>=':
    case '≥':
      return compareValues(left, right) >= 0;
    case '<':
      return compareValues(left, right) < 0;
    case '<=':
    case '≤':
      return compareValues(left, right) <= 0;
    default:
      return false;
  }
}

/**
 * Deduplicates an array of TupleRows according to set semantics.
 */
export function deduplicateRows(rows: TupleRow[], columns: string[]): TupleRow[] {
  const seen = new Set<string>();
  const unique: TupleRow[] = [];
  for (const row of rows) {
    const key = JSON.stringify(columns.map((c) => row[c] ?? null));
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(row);
    }
  }
  return unique;
}

