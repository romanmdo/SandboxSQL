import { LANGUAGE_METADATA } from '../engine/index.ts';
import type {
  QueryEvaluationResult,
  RelationTable,
  SavedQueryEntry,
  TupleRow,
} from '../types/database.ts';

function formatMarkdownTable(columns: string[], rows: TupleRow[]): string {
  if (columns.length === 0) {
    return '_Sin columnas para mostrar._';
  }
  const header = `| ${columns.join(' | ')} |`;
  const divider = `| ${columns.map(() => '---').join(' | ')} |`;
  if (rows.length === 0) {
    return `${header}\n${divider}\n| _Conjunto vacío (0 tuplas)_ ${columns
      .slice(1)
      .map(() => '')
      .join(' | ')}|`;
  }
  const bodyLines = rows.map((row) => {
    const cells = columns.map((col) => {
      const val = row[col];
      if (val === null || val === undefined) return 'NULL';
      return String(val).replace(/\|/g, '\\|');
    });
    return `| ${cells.join(' | ')} |`;
  });
  return [header, divider, ...bodyLines].join('\n');
}

export function generateSingleQueryMkd(
  result: QueryEvaluationResult,
  presetName: string,
  tables: RelationTable[],
  customTitle?: string
): string {
  const langMeta = LANGUAGE_METADATA[result.language];
  const dateStr = new Date(result.timestamp).toLocaleString('es-AR');

  const lines: string[] = [
    `# ${customTitle || 'Reporte de Consulta — SetQuery (AlgebraDB)'}`,
    '',
    `- **Sistema:** AlgebraDB — SetQuery v1.0.0 (Open Source)`,
    `- **Esquema de Datos:** ${presetName}`,
    `- **Paradigma / Lenguaje:** ${langMeta.label} (\`${result.language}\`)`,
    `- **Fecha de Evaluación:** ${dateStr}`,
    `- **Tiempo de Ejecución:** ${result.executionTimeMs} ms`,
    `- **Estado:** ${result.success ? 'EVALUACIÓN EXITOSA' : 'ERROR DE EVALUACIÓN'}`,
    '',
    '---',
    '',
    '## 1. Expresión Evaluada',
    '',
    '```sql',
    result.query.trim(),
    '```',
    '',
  ];

  if (result.message) {
    lines.push(`> **Resultado:** ${result.message}`, '');
  }

  if (result.error) {
    lines.push(
      '## Detalle del Error',
      '',
      `- **Título:** ${result.error.title}`,
      `- **Descripción:** ${result.error.detail}`,
      result.error.hint ? `- **Sugerencia:** ${result.error.hint}` : '',
      ''
    );
  }

  if (result.equivalentTranslations) {
    const eq = result.equivalentTranslations;
    lines.push('## 2. Traducciones Equivalentes entre Paradigmas', '');
    if (eq.ra) {
      lines.push('### Álgebra Relacional (RA)', '```text', eq.ra, '```', '');
    }
    if (eq.trc) {
      lines.push('### Cálculo Relacional de Tuplas (TRC)', '```text', eq.trc, '```', '');
    }
    if (eq.drc) {
      lines.push('### Cálculo Relacional de Dominios (DRC)', '```text', eq.drc, '```', '');
    }
    if (eq.sql) {
      lines.push('### SQL Equivalente', '```sql', eq.sql, '```', '');
    }
  }

  if (result.resultRelation) {
    const colNames = result.resultRelation.columns.map((c) => c.name);
    lines.push(
      `## 3. Relación Resultante: \`${result.resultRelation.name}\` (${result.resultRelation.rows.length} tuplas)`,
      '',
      formatMarkdownTable(colNames, result.resultRelation.rows),
      ''
    );
  }

  if (result.steps && result.steps.length > 0) {
    lines.push('## 4. Árbol y Traza Paso a Paso de Evaluación', '');
    result.steps.forEach((step, idx) => {
      lines.push(
        `### Paso ${idx + 1}: ${step.operation}`,
        `- **Subexpresión:** \`${step.expression}\``,
        `- **Explicación:** ${step.description}`,
        `- **Tuplas producidas:** ${step.rowCount}`,
        ''
      );
    });
  }

  lines.push(
    '---',
    '',
    '## 5. Esquema Relacional Activo en la Sesión',
    ''
  );

  for (const t of (tables || [])) {
    const schemaCols = t.columns
      .map((c) => `${c.name}:${c.type}${c.primaryKey ? ' [PK]' : ''}`)
      .join(', ');
    lines.push(`- **${t.name}** (${t.rows.length} tuplas): \`(${schemaCols})\``);
  }

  lines.push('', '_Generado automáticamente por **SetQuery (AlgebraDB)** — Archivo `.mkd`._', '');
  return lines.join('\n');
}

export function generateNotebookMkd(
  entries: SavedQueryEntry[],
  presetName: string,
  tables: RelationTable[]
): string {
  const nowStr = new Date().toLocaleString('es-AR');
  const lines: string[] = [
    '# Cuaderno de Consultas Relacionales — SetQuery (AlgebraDB)',
    '',
    `- **Generado por:** AlgebraDB — SetQuery (Sin sesión requerida · Open Source)`,
    `- **Esquema Base:** ${presetName}`,
    `- **Fecha de Exportación:** ${nowStr}`,
    `- **Total de Consultas Exportadas:** ${entries.length}`,
    '',
    '---',
    '',
    '## Esquema Relacional de Trabajo',
    '',
  ];

  for (const t of tables) {
    const colDesc = t.columns
      .map((c) => `\`${c.name}\` (${c.type}${c.primaryKey ? ', PK' : ''})`)
      .join(', ');
    lines.push(`- **${t.name}** — ${t.description} (${t.rows.length} tuplas): ${colDesc}`);
  }

  lines.push('', '---', '');

  entries.forEach((entry, idx) => {
    const meta = LANGUAGE_METADATA[entry.language];
    lines.push(
      `## Consulta #${idx + 1}: ${entry.title}`,
      '',
      `- **Lenguaje:** ${meta.label} (\`${entry.language}\`)`,
      `- **Fecha:** ${new Date(entry.createdAt).toLocaleString('es-AR')}`,
      entry.notes ? `- **Notas del Autor:** ${entry.notes}` : '',
      '',
      '### Expresión',
      '```sql',
      entry.query.trim(),
      '```',
      ''
    );

    if (entry.resultSummary) {
      if (entry.resultSummary.message) {
        lines.push(`> ${entry.resultSummary.message}`, '');
      }
      if (entry.resultSummary.columns.length > 0) {
        lines.push(
          `### Tabla de Resultados (${entry.resultSummary.rowCount} tuplas)`,
          '',
          formatMarkdownTable(entry.resultSummary.columns, entry.resultSummary.rows),
          ''
        );
      }
    }

    lines.push('---', '');
  });

  lines.push('_Exportado en formato `.mkd` desde **SetQuery — AlgebraDB**._', '');
  return lines.join('\n');
}

export function downloadMkdFile(content: string, filename: string): void {
  const cleanName = filename.trim().endsWith('.mkd')
    ? filename.trim()
    : `${filename.trim() || 'setquery-export'}.mkd`;

  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = cleanName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
