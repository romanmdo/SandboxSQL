import React from 'react';
import {
  ArrowRight,
  Layers,
  Moon,
  Play,
  Sun,
  Terminal,
} from 'lucide-react';
import { SandboxLogo } from './SandboxLogo.tsx';
import { ScrollReveal } from './ScrollReveal.tsx';

interface LandingPageProps {
  onOpenStudio: () => void;
  onOpenDer: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenStudio,
  onOpenDer,
  theme,
  onToggleTheme,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E8] dark:bg-[#070D1F] text-[#191B23] dark:text-[#E1E7F5] font-sans antialiased transition-colors duration-150 selection:bg-[#2563EB] selection:text-white">
      {/* Minimal Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 dark:bg-[#070D1F]/95 backdrop-blur-md border-b border-[#D8D0BE] dark:border-[#1E335C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div className="w-9 h-9 rounded-lg bg-[#EDE8DC] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] flex items-center justify-center p-1">
              <SandboxLogo className="w-full h-full" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-base text-[#191B23] dark:text-[#E8EEFF] leading-tight">
                SandboxSQL
              </span>
              <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#7E96C4] leading-tight hidden sm:block">
                Relational Studio
              </span>
            </div>
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 shrink-0 text-[13px] font-medium"
          >
            <a
              href="#consultas"
              className="text-[#434655] dark:text-[#A9BCE0] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
            >
              Consultas
            </a>
            <a
              href="#diagramas"
              className="text-[#434655] dark:text-[#A9BCE0] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
            >
              Diagramas DER
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Cambiar a modo claro beige' : 'Cambiar a modo oscuro azul'}
              className="p-2 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#111E3C] dark:hover:bg-[#182B54] border border-[#D8D0BE] dark:border-[#243B6B] text-[#434655] dark:text-[#93C5FD] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenDer}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#111E3C] dark:hover:bg-[#182B54] text-[#191B23] dark:text-[#E8EEFF] border border-[#D8D0BE] dark:border-[#243B6B] hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors text-xs font-semibold whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
              <span>Diagramas DER</span>
            </button>

            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white transition-colors text-xs font-bold shadow-sm shadow-blue-600/25 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Consultas</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Minimalist Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-16 pb-16 sm:pt-20 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <ScrollReveal direction="up" delayMs={50} className="lg:col-span-6 flex flex-col gap-6">
              <h1 className="font-display font-bold text-3xl sm:text-5xl lg:text-[52px] lg:leading-[58px] tracking-tight text-[#191B23] dark:text-[#EEF2FF]">
                Modelo relacional y diagramas DER,{' '}
                <span className="text-[#2563EB] dark:text-[#60A5FA]">sin fricción</span>.
              </h1>

              <p className="text-base sm:text-[17px] leading-[26px] text-[#434655] dark:text-[#A9BCE0] max-w-prose">
                Evalúa Álgebra Relacional, Cálculo de Tuplas, Dominios y SQL sobre 22 bases
                prácticas, o modela esquemas Entidad-Relación directo en tu navegador.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white font-semibold text-sm shadow-md shadow-blue-600/25 transition-colors"
                >
                  <Terminal className="w-4 h-4" />
                  <span>Explorar Consultas</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenDer}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#EDE8DC] hover:bg-[#E2DBCC] dark:bg-[#111E3C] dark:hover:bg-[#182B54] text-[#191B23] dark:text-[#E8EEFF] border border-[#D8D0BE] dark:border-[#243B6B] hover:border-[#2563EB] dark:hover:border-[#60A5FA] font-semibold text-sm transition-colors"
                >
                  <Layers className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>Crear Diagrama DER</span>
                </button>
              </div>

              <div className="pt-4 border-t border-[#D8D0BE] dark:border-[#1E335C] flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs">
                <span className="text-[#6B7280] dark:text-[#7E96C4] tabular-nums">5 paradigmas</span>
                <span className="text-[#6B7280] dark:text-[#7E96C4] tabular-nums">22 bases prácticas</span>
                <span className="text-[#2563EB] dark:text-[#60A5FA] font-semibold tabular-nums">
                  &lt; 1 ms en cliente
                </span>
                <span className="text-[#6B7280] dark:text-[#7E96C4]">Exportación .mkd / .pdf</span>
              </div>
            </ScrollReveal>

            {/* Hero Right: SandboxSQL Emblem Logo inside Concentric Rings */}
            <ScrollReveal direction="scale" delayMs={120} className="lg:col-span-6 flex items-center justify-center py-4">
              <div className="w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-dashed border-[#C7BFA9] dark:border-[#29447A] bg-[#EDE8DC]/70 dark:bg-[#0C152B] flex items-center justify-center relative">
                <div className="absolute inset-6 rounded-full bg-blue-500/10 dark:bg-blue-600/20 blur-2xl pointer-events-none" />
                <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-[#FAF7F0] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] flex items-center justify-center shadow-lg">
                  <img
                    src="/logo.png"
                    alt="Logo de SandboxSQL"
                    className="w-36 h-36 sm:w-44 sm:h-44 object-contain select-none animate-spin-slow drop-shadow-[0_6px_18px_rgba(37,99,235,0.28)]"
                  />
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Two Pillars: Consultas (5 subsecciones) & Diagramas DER */}
        <section className="border-t border-[#D8D0BE] dark:border-[#1E335C] bg-[#EDE8DC] dark:bg-[#0C152B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Pillar 1: Sección Consultas */}
            <ScrollReveal delayMs={60}>
              <article
                id="consultas"
                className="h-full bg-[#FAF7F0] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] rounded-xl p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="flex flex-col gap-5">
                  <header className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                        Sección 01
                      </span>
                      <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#191B23] dark:text-[#EEF2FF] mt-1">
                        Consultas
                      </h2>
                    </div>
                    <span className="font-mono text-xs px-3 py-1 rounded-full bg-[#2563EB]/12 dark:bg-[#1E3A8A]/60 text-[#1D4ED8] dark:text-[#93C5FD] border border-[#2563EB]/25 dark:border-[#3B82F6]/40">
                      5 subsecciones
                    </span>
                  </header>

                  <p className="text-sm text-[#434655] dark:text-[#A9BCE0] leading-relaxed">
                    Ejecuta y compara expresiones formales con traza paso a paso y equivalencias automáticas de Codd.
                  </p>

                  {/* 5 Subsections Clean List */}
                  <ul className="divide-y divide-[#D8D0BE] dark:divide-[#243B6B] border-y border-[#D8D0BE] dark:border-[#243B6B]">
                    <li className="py-3 flex items-center justify-between gap-4">
                      <span className="font-semibold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                        Álgebra Relacional
                      </span>
                      <code className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        σ · π · ⋈ · ÷
                      </code>
                    </li>
                    <li className="py-3 flex items-center justify-between gap-4">
                      <span className="font-semibold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                        Cálculo Relacional de Tuplas
                      </span>
                      <code className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {'{ t | P(t) }'}
                      </code>
                    </li>
                    <li className="py-3 flex items-center justify-between gap-4">
                      <span className="font-semibold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                        Cálculo Relacional de Dominios
                      </span>
                      <code className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        {'{ <x₁, x₂> | P }'}
                      </code>
                    </li>
                    <li className="py-3 flex items-center justify-between gap-4">
                      <span className="font-semibold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                        Consultas SQL DML
                      </span>
                      <code className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        SELECT · JOIN
                      </code>
                    </li>
                    <li className="py-3 flex items-center justify-between gap-4">
                      <span className="font-semibold text-sm text-[#191B23] dark:text-[#EEF2FF]">
                        Consultas SQL DDL
                      </span>
                      <code className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        CREATE · ALTER
                      </code>
                    </li>
                  </ul>
                </div>

                <footer>
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    <span>Abrir estudio de Consultas</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </footer>
              </article>
            </ScrollReveal>

            {/* Pillar 2: Sección Diagramas DER */}
            <ScrollReveal delayMs={140}>
              <article
                id="diagramas"
                className="h-full bg-[#FAF7F0] dark:bg-[#111E3C] border border-[#D8D0BE] dark:border-[#243B6B] rounded-xl p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="flex flex-col gap-5">
                  <header className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                        Sección 02
                      </span>
                      <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#191B23] dark:text-[#EEF2FF] mt-1">
                        Diagramas DER
                      </h2>
                    </div>
                    <span className="font-mono text-xs px-3 py-1 rounded-full bg-[#2563EB]/12 dark:bg-[#1E3A8A]/60 text-[#1D4ED8] dark:text-[#93C5FD] border border-[#2563EB]/25 dark:border-[#3B82F6]/40">
                      Notación Chen
                    </span>
                  </header>

                  <p className="text-sm text-[#434655] dark:text-[#A9BCE0] leading-relaxed">
                    Diseña esquemas Entidad-Relación con entidades débiles, atributos compuestos, jerarquías ISA y exportación a PDF.
                  </p>

                  {/* Minimalist DER Preview */}
                  <div className="p-6 rounded-lg bg-[#F2EDE2] dark:bg-[#070D1F] border border-[#D8D0BE] dark:border-[#1E335C] flex flex-col items-center justify-center gap-5 min-h-[210px]">
                    <div className="flex flex-wrap items-center justify-center gap-3.5">
                      <span className="font-mono text-xs px-3 py-1 rounded-full border border-[#2563EB] dark:border-[#60A5FA] text-[#191B23] dark:text-[#EEF2FF] underline font-semibold">
                        legajo
                      </span>
                      <span className="font-mono text-xs px-3 py-1 rounded-full border border-[#C7BFA9] dark:border-[#243B6B] text-[#434655] dark:text-[#A9BCE0]">
                        nombre
                      </span>
                      <span className="font-mono text-xs px-3 py-1 rounded-full border border-[#C7BFA9] dark:border-[#243B6B] border-dashed text-[#434655] dark:text-[#A9BCE0]">
                        promedio
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <span className="font-display font-bold text-sm px-5 py-2 border-2 border-[#191B23] dark:border-[#E8EEFF] bg-[#FAF7F0] dark:bg-[#111E3C] text-[#191B23] dark:text-[#EEF2FF]">
                        Alumno
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        — 0..N —
                      </span>
                      <span className="text-xs font-bold px-4 py-1.5 rounded border border-[#2563EB] dark:border-[#60A5FA] bg-[#2563EB]/10 dark:bg-[#182B54] text-[#1D4ED8] dark:text-[#93C5FD]">
                        ◆ Rindió
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        — 1..N —
                      </span>
                      <span className="font-display font-bold text-sm px-5 py-2 border-2 border-[#191B23] dark:border-[#E8EEFF] bg-[#FAF7F0] dark:bg-[#111E3C] text-[#191B23] dark:text-[#EEF2FF]">
                        Evaluación
                      </span>
                    </div>
                  </div>
                </div>

                <footer>
                  <button
                    type="button"
                    onClick={onOpenDer}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                  >
                    <span>Abrir Diagramador DER</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </footer>
              </article>
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#D8D0BE] dark:border-[#1E335C] bg-[#FAF7F0] dark:bg-[#070D1F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <SandboxLogo className="w-5 h-5" />
            <span className="text-[#6B7280] dark:text-[#7E96C4]">
              SandboxSQL · Creado por Román Maldonado · Basado en Silberschatz (6.ª Ed.) · Licencia MIT
            </span>
          </div>
          <div className="flex items-center gap-6 font-semibold">
            <button
              type="button"
              onClick={onOpenStudio}
              className="text-[#434655] dark:text-[#A9BCE0] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              Consultas
            </button>
            <button
              type="button"
              onClick={onOpenDer}
              className="text-[#434655] dark:text-[#A9BCE0] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              Diagramas DER
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
