import type { QueryLanguage } from '../types/database.ts';

export type AppView = 'landing' | 'studio' | 'der';

export interface QuerySectionRoute {
  language: QueryLanguage;
  path: string;
  navLabel: string;
  title: string;
  paradigmTag: string;
  subtitle: string;
}

export const QUERY_SECTION_ROUTES: QuerySectionRoute[] = [
  {
    language: 'RA',
    path: '/consultas/algebra-relacional',
    navLabel: 'Álgebra Relacional',
    title: 'Álgebra Relacional',
    paradigmTag: 'Consultas Procedimentales',
    subtitle: 'Operadores relacionales formales (σ, π, ρ, ⋈, ∪, ∩, −, ×, ÷) evaluados en memoria.',
  },
  {
    language: 'TRC',
    path: '/consultas/calculo-tuplas',
    navLabel: 'Cálculo de Tuplas',
    title: 'Cálculo Relacional de Tuplas (CRT)',
    paradigmTag: 'Consultas No Procedimentales · Tuplas',
    subtitle: 'Predicados de primer orden con pertenencia t ∈ R, indexación t[col] y cuantificadores (∃, ∀).',
  },
  {
    language: 'DRC',
    path: '/consultas/calculo-dominios',
    navLabel: 'Cálculo de Dominios',
    title: 'Cálculo Relacional de Dominios (CRD)',
    paradigmTag: 'Consultas No Procedimentales · Dominios',
    subtitle: 'Variables ligadas al dominio de atributos individuales con unificación posicional y comodines (_).',
  },
  {
    language: 'SQL_DML',
    path: '/consultas/sql-dml',
    navLabel: 'SQL DML',
    title: 'Consultas SQL DML',
    paradigmTag: 'Manipulación de Datos · ANSI SQL',
    subtitle: 'Consultas SELECT (JOIN, WHERE, GROUP BY, HAVING, ORDER BY) y mutaciones INSERT, UPDATE y DELETE.',
  },
  {
    language: 'SQL_DDL',
    path: '/consultas/sql-ddl',
    navLabel: 'SQL DDL',
    title: 'Consultas SQL DDL',
    paradigmTag: 'Definición de Esquemas · DDL',
    subtitle: 'Creación y modificación estructural de tablas en memoria: CREATE TABLE, ALTER, TRUNCATE y DROP.',
  },
];

export const DER_ROUTE_PATH = '/diagramas-der';
export const LANDING_ROUTE_PATH = '/';

export function getRouteByLanguage(lang: QueryLanguage): QuerySectionRoute {
  return QUERY_SECTION_ROUTES.find((r) => r.language === lang) ?? QUERY_SECTION_ROUTES[0];
}

export function resolveLocationRoute(
  pathname: string,
  hash: string
): { view: AppView; language?: QueryLanguage } {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // Direct query section URLs
  const matchedQuery = QUERY_SECTION_ROUTES.find((r) => r.path === cleanPath);
  if (matchedQuery) {
    return { view: 'studio', language: matchedQuery.language };
  }

  // Generic /consultas fallback -> Álgebra Relacional
  if (cleanPath === '/consultas') {
    return { view: 'studio', language: 'RA' };
  }

  // DER Diagrammer URL
  if (cleanPath === DER_ROUTE_PATH || cleanPath === '/der') {
    return { view: 'der' };
  }

  // Legacy hash fallback support
  if (hash === '#der') return { view: 'der' };
  if (hash === '#studio') return { view: 'studio', language: 'RA' };

  return { view: 'landing' };
}

