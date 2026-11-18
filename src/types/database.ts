export type DataType = 'INTEGER' | 'DECIMAL' | 'VARCHAR' | 'BOOLEAN' | 'DATE';

export type CellValue = string | number | boolean | null;

export type TupleRow = Record<string, CellValue>;

export interface ForeignKeyRef {
  table: string;
  column: string;
}

export interface ColumnSchema {
  name: string;
  type: DataType;
  primaryKey?: boolean;
  nullable?: boolean;
  unique?: boolean;
  defaultValue?: CellValue;
  references?: ForeignKeyRef;
  description?: string;
}

export interface RelationTable {
  name: string;
  description: string;
  columns: ColumnSchema[];
  rows: TupleRow[];
}

export type QueryLanguage = 'RA' | 'TRC' | 'DRC' | 'SQL_DML' | 'SQL_DDL';

export interface SampleQuery {
  id: string;
  title: string;
  language: QueryLanguage;
  query: string;
  description: string;
  difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
}

export interface DatabasePreset {
  id: string;
  name: string;
  category?: string;
  badge: string;
  description: string;
  tables: RelationTable[];
  sampleQueries: SampleQuery[];
}

export interface ExecutionStep {
  id: string;
  operation: string;
  expression: string;
  description: string;
  outputColumns: string[];
  outputRows: TupleRow[];
  rowCount: number;
  children?: ExecutionStep[];
}

export interface EquivalentTranslations {
  ra?: string;
  trc?: string;
  drc?: string;
  sql?: string;
}

export interface QueryEvaluationResult {
  success: boolean;
  language: QueryLanguage;
  query: string;
  timestamp: string;
  executionTimeMs: number;
  resultRelation?: {
    name: string;
    columns: ColumnSchema[];
    rows: TupleRow[];
  };
  message?: string;
  affectedRows?: number;
  mutatedDatabase?: RelationTable[];
  equivalentTranslations?: EquivalentTranslations;
  steps: ExecutionStep[];
  error?: {
    title: string;
    detail: string;
    hint?: string;
  };
}

export interface SavedQueryEntry {
  id: string;
  title: string;
  language: QueryLanguage;
  query: string;
  notes: string;
  presetId: string;
  createdAt: string;
  resultSummary?: {
    columns: string[];
    rows: TupleRow[];
    rowCount: number;
    message?: string;
    equivalentTranslations?: EquivalentTranslations;
  };
}

