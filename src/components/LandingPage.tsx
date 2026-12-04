import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Database,
  Layers,
  Moon,
  Play,
  Sparkles,
  Sun,
  Table,
  Terminal,
  User,
  Zap,
} from 'lucide-react';
import { SandboxLogo } from './SandboxLogo.tsx';
import { ScrollReveal, AnimatedCounter } from './ScrollReveal.tsx';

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
  const [activeTab, setActiveTab] = useState<'ra' | 'trc' | 'drc' | 'dml' | 'ddl'>('ra');
  const [activeTheorySection, setActiveTheorySection] = useState<'ra' | 'crt' | 'crd' | 'dml' | 'ddl'>('ra');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrollPercent = windowHeight > 0 ? (totalScroll / windowHeight) * 100 : 0;
      setScrollProgress(scrollPercent);
      setIsScrolled(totalScroll > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F2EB] dark:bg-[#020617] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-150 selection:bg-sky-500 selection:text-white">
      {/* Scroll Progress Bar at very top */}
      <div
        className="fixed top-0 left-0 h-[2.5px] bg-gradient-to-r from-sky-500 via-sky-400 to-cyan-300 z-50 transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Glow Ambient Top Light Effect (Inspiración en maquetas modernas) */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] sm:w-[1000px] h-[360px] bg-sky-400/20 dark:bg-blue-600/20 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse-glow" />

      {/* Modern Sticky Navigation */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'border-b border-[#E2DDD0] dark:border-slate-800/90 bg-[#F5F2EB]/90 dark:bg-[#020617]/90 shadow-sm backdrop-blur-md py-0'
            : 'border-b border-transparent bg-transparent py-1'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 flex items-center justify-center shadow-xs p-1">
              <SandboxLogo className="w-full h-full" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-neutral-900 dark:text-white flex items-center gap-1.5">
                SandboxSQL
              </span>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium -mt-0.5 hidden sm:block">
                Relational Studio
              </p>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-neutral-600 dark:text-neutral-400">
            <a href="#sistema" className="hover:text-sky-600 dark:hover:text-sky-400 transition">
              El Sistema
            </a>
            <a href="#lenguajes" className="hover:text-sky-600 dark:hover:text-sky-400 transition">
              5 Lenguajes
            </a>
            <a href="#teoria" className="hover:text-sky-600 dark:hover:text-sky-400 transition">
              Apuntes Teóricos
            </a>
            <a href="#bibliografia" className="hover:text-sky-600 dark:hover:text-sky-400 transition">
              Bibliografía
            </a>
            <a href="#sobre-mi" className="hover:text-sky-600 dark:hover:text-sky-400 transition">
              Sobre el Creador
            </a>
            <button
              type="button"
              onClick={onOpenDer}
              className="text-sky-600 dark:text-sky-400 font-semibold hover:underline transition"
            >
              Diagramador DER
            </button>
          </nav>

          {/* Right Action CTAs */}
          <div className="flex items-center gap-2.5">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              className="p-2 rounded-lg text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-sky-400" /> : <Moon className="w-4 h-4 text-neutral-700" />}
            </button>

            {/* DER Tool CTA */}
            <button
              type="button"
              onClick={onOpenDer}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFECE3] hover:bg-[#E6E1D5] dark:bg-[#0b162c] dark:hover:bg-[#132547] border border-[#DCD6C7] dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-xs transition"
            >
              <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Diagramador DER</span>
            </button>

            {/* Studio Launch CTA */}
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-black font-semibold text-xs shadow-md shadow-sky-500/20 hover:shadow-sky-500/30 transition transform active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Abrir Sandbox</span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-14 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center max-w-6xl mx-auto">
            {/* Left Column: Badge, Headline, Subtitle & CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              {/* Pill Announcement Badge */}
              <ScrollReveal direction="down" delayMs={50}>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-400 text-xs font-semibold backdrop-blur-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sandbox Relacional Interactivo de Código Abierto</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                </div>
              </ScrollReveal>

              {/* Main Headline */}
              <ScrollReveal direction="up" delayMs={100}>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                  Domina los fundamentos del <br className="hidden sm:inline" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-400 dark:from-sky-300 dark:via-sky-400 dark:to-blue-400">
                    Modelo Relacional y SQL
                  </span>
                </h1>
              </ScrollReveal>

              {/* Subtitle */}
              <ScrollReveal direction="up" delayMs={180}>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                  Evalúa interactivamente expresiones de <strong>Álgebra Relacional</strong>, <strong>Cálculo de Tuplas</strong>, <strong>Cálculo de Dominios</strong>, <strong>SQL DML</strong> y <strong>SQL DDL</strong> sobre 22 bases de datos de actividades prácticas reales. Sin registro, en tu navegador y con exportación formal en <code>.mkd</code>.
                </p>
              </ScrollReveal>

              {/* Action Buttons */}
              <ScrollReveal direction="up" delayMs={240}>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-bold text-sm shadow-xl shadow-sky-500/25 transition transform hover:-translate-y-0.5 active:scale-95"
                  >
                    <span>Probar Sandbox Ahora</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenDer}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EFECE3] hover:bg-[#E6E1D5] dark:bg-[#0b162c] dark:hover:bg-[#112240] border border-[#DCD6C7] dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm transition hover:-translate-y-0.5"
                  >
                    <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>Crear Diagrama DER</span>
                  </button>

                  <a
                    href="#teoria"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 font-semibold text-sm transition"
                  >
                    <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>Explorar Teoría</span>
                  </a>
                </div>
              </ScrollReveal>
            </div>

            {/* Right Column: Spinning SandboxSQL Hero Logo */}
            <ScrollReveal direction="scale" delayMs={200} className="lg:col-span-5 flex items-center justify-center">
              <div className="relative flex items-center justify-center w-52 h-52 sm:w-64 sm:h-64 lg:w-80 lg:h-80">
                {/* Ambient Glow */}
                <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-sky-500/25 via-blue-500/20 to-cyan-400/25 dark:from-sky-500/30 dark:via-blue-600/25 dark:to-cyan-400/20 blur-3xl animate-pulse-glow pointer-events-none" />
                {/* Subtle Orbital Ring */}
                <div className="absolute inset-0 rounded-full border border-sky-300/40 dark:border-sky-500/20 border-dashed animate-spin-slow pointer-events-none" />
                {/* Spinning Logo */}
                <img
                  src="/logo.png"
                  alt="SandboxSQL Logo"
                  className="relative w-40 h-40 sm:w-52 sm:h-52 lg:w-64 lg:h-64 object-contain select-none animate-spin-slow drop-shadow-[0_0_28px_rgba(56,189,248,0.35)]"
                />
              </div>
            </ScrollReveal>
          </div>

          {/* Interactive Floating Hero Mockup (Inspiración en fotos modernas de producto) */}
          <ScrollReveal direction="scale" delayMs={300} className="mt-14 max-w-5xl mx-auto relative">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-sky-400/25 via-blue-500/20 to-cyan-400/25 blur-xl opacity-75 dark:opacity-60 animate-pulse-glow" />

            <div className="relative rounded-2xl bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800 shadow-2xl overflow-hidden">
              {/* Window Header */}
              <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-[#EFECE3] dark:bg-[#040c1c] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-sky-500/80" />
                  <span className="ml-2 font-mono text-xs text-neutral-400">sandboxsql-workspace.session</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                  <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400 font-semibold">
                    Bases de Datos Relacionales
                  </span>
                </div>
              </div>

              {/* Window Body: Live Code & Table Mockup */}
              <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 p-1.5 flex items-center justify-center shrink-0">
                      <SandboxLogo className="w-full h-full" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Álgebra Relacional en Acción</h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Sintaxis limpia sin guiones bajos: <code>σ</code> y <code>π</code></p>
                    </div>
                  </div>

                  <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-3.5 font-mono text-xs text-neutral-800 dark:text-neutral-200 space-y-1">
                    <p className="text-neutral-400 text-[11px]">// Consulta Inciso a) Práctico Nº 2</p>
                    <p className="text-sky-600 dark:text-sky-400 font-semibold">
                      σ(Mes_Ult_Movim = 'AGOSTO')(Articulo)
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div className="flex items-center gap-1.5 text-neutral-500">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>Evaluación: <strong>0.8 ms</strong></span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenStudio}
                      className="text-sky-600 dark:text-sky-400 font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <span>Abrir en el Sandbox</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Table Preview */}
                <div className="lg:col-span-7">
                  <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden bg-neutral-50 dark:bg-black">
                    <div className="px-3.5 py-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-neutral-800 dark:text-neutral-200">Relación Resultante (3 tuplas)</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-500/15 text-sky-600 dark:text-sky-400 font-semibold">
                        ✓ Éxito
                      </span>
                    </div>
                    <div className="overflow-x-auto text-[11px] font-mono">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 text-neutral-500">
                            <th className="px-3 py-1.5">#art</th>
                            <th className="px-3 py-1.5">descripción</th>
                            <th className="px-3 py-1.5">precio</th>
                            <th className="px-3 py-1.5">Mes_Ult_Movim</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60 text-neutral-700 dark:text-neutral-300">
                          <tr>
                            <td className="px-3 py-1.5 font-bold">1</td>
                            <td className="px-3 py-1.5">Café en Grano 1kg</td>
                            <td className="px-3 py-1.5">$5.20</td>
                            <td className="px-3 py-1.5 text-sky-600 dark:text-sky-400 font-semibold">AGOSTO</td>
                          </tr>
                          <tr>
                            <td className="px-3 py-1.5 font-bold">3</td>
                            <td className="px-3 py-1.5">Harina 000 1kg</td>
                            <td className="px-3 py-1.5">$1.10</td>
                            <td className="px-3 py-1.5 text-sky-600 dark:text-sky-400 font-semibold">AGOSTO</td>
                          </tr>
                          <tr>
                            <td className="px-3 py-1.5 font-bold">7</td>
                            <td className="px-3 py-1.5">Fideos Tallarines 500g</td>
                            <td className="px-3 py-1.5">$1.80</td>
                            <td className="px-3 py-1.5 text-sky-600 dark:text-sky-400 font-semibold">AGOSTO</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* KEY METRICS BAR CON ANIMACIÓN NUMÉRICA */}
      <section className="border-y border-[#E2DDD0] dark:border-slate-800/80 bg-[#EFECE3]/70 dark:bg-[#071022]/60 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <ScrollReveal delayMs={0} className="space-y-1">
              <p className="text-3xl sm:text-4xl font-extrabold text-sky-600 dark:text-sky-400 font-mono">
                <AnimatedCounter target={5} />
              </p>
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Paradigmas Relacionales</p>
              <p className="text-[11px] text-neutral-500">RA, TRC, DRC, SQL DML, DDL</p>
            </ScrollReveal>
            <ScrollReveal delayMs={100} className="space-y-1">
              <p className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white font-mono">
                <AnimatedCounter target={22} />
              </p>
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Bases de Datos Prácticas</p>
              <p className="text-[11px] text-neutral-500">Ejercicios prácticos reales</p>
            </ScrollReveal>
            <ScrollReveal delayMs={200} className="space-y-1">
              <p className="text-3xl sm:text-4xl font-extrabold text-sky-600 dark:text-sky-400 font-mono">
                &lt; 1 ms
              </p>
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Latencia de Evaluación</p>
              <p className="text-[11px] text-neutral-500">100% en memoria del navegador</p>
            </ScrollReveal>
            <ScrollReveal delayMs={300} className="space-y-1">
              <p className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white font-mono">.mkd</p>
              <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Exportación Markdown</p>
              <p className="text-[11px] text-neutral-500">Descarga de informes y trazas</p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SECCIÓN 1: EL SISTEMA CHAMELEONSQL */}
      <section id="sistema" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <ScrollReveal direction="up" className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Arquitectura de Software
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
            ¿Qué es SandboxSQL y cómo funciona?
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            SandboxSQL es un motor relacional en memoria construido con TypeScript y React 19. Diseñado como un entorno de pruebas interactivo y seguro, el sistema permite experimentar con 5 paradigmas de consulta diferentes mientras preserva rigurosamente las propiedades matemáticas del álgebra de Codd.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollReveal delayMs={100}>
            <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl p-6 space-y-3 shadow-xs hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/5 transition duration-300">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">Evaluación Directa en Cliente</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                No requiere servidores lentos ni conexiones a bases de datos remotas. Todo el parseo sintáctico, la unificación posicional de dominios y la evaluación de cuantificadores corre en el navegador en menos de 1 milisegundo.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={200}>
            <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl p-6 space-y-3 shadow-xs hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/5 transition duration-300">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">Teorema de Equivalencia de Codd</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Dada una consulta en Álgebra Relacional, el sistema traduce automáticamente la expresión a sus formas equivalentes en Cálculo de Tuplas, Cálculo de Dominios y SQL estándar.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={300}>
            <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl p-6 space-y-3 shadow-xs hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/5 transition duration-300">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">Traza Paso a Paso</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Visualiza cada operación atómica: selección de tuplas, proyecciones intermedias, productos cartesianos y joins con sus correspondientes cardinalidades y esquemas de salida.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECCIÓN 2: LOS 5 LENGUAJES RELACIONALES (INTERACTIVO) */}
      <section id="lenguajes" className="py-20 border-t border-[#E2DDD0] dark:border-slate-800/80 bg-[#EFECE3]/70 dark:bg-[#030916]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <ScrollReveal direction="up" className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              5 Paradigmas en un solo lugar
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
              Explora y experimenta con cada lenguaje
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              Selecciona una pestaña para ver la sintaxis limpia, su propósito y un ejemplo real funcional.
            </p>
          </ScrollReveal>

          {/* Language Selector Tabs */}
          <ScrollReveal direction="up" delayMs={100} className="flex items-center justify-center gap-1.5 flex-wrap">
            {[
              { id: 'ra', label: '1. Álgebra Relacional (RA)' },
              { id: 'trc', label: '2. Cálculo de Tuplas (TRC)' },
              { id: 'drc', label: '3. Cálculo de Dominios (DRC)' },
              { id: 'dml', label: '4. SQL DML (Consultas)' },
              { id: 'ddl', label: '5. SQL DDL (Esquemas)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${activeTab === tab.id
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-black shadow-md'
                  : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white border border-neutral-200 dark:border-neutral-800'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </ScrollReveal>

          {/* Active Tab Panel */}
          <ScrollReveal direction="scale" delayMs={180}>
            <div className="max-w-4xl mx-auto bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
            {activeTab === 'ra' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    <span className="text-sky-600 dark:text-sky-400 font-mono">RA</span>
                    <span>Álgebra Relacional — Procedimental Formal</span>
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 font-mono">
                    Sintaxis Limpia (sin _)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Es un lenguaje de consulta <strong>procedimental</strong> donde el usuario especifica paso a paso las operaciones matemáticas para producir el resultado. En SandboxSQL escribes los operadores directamente como <code>σ(condición)(Tabla)</code> y <code>π(columnas)(Tabla)</code>.
                </p>
                <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-4 font-mono text-xs text-neutral-800 dark:text-neutral-200 space-y-2">
                  <p className="text-neutral-400">// Ejemplo: Selección y Proyección encadenada</p>
                  <p className="text-sky-600 dark:text-sky-400 font-semibold">
                    π(nombre, precio)(σ(precio &gt; 2.0 ∧ cantidad &gt; 10)(Articulo))
                  </p>
                  <p className="text-neutral-400">// Reunión natural:</p>
                  <p className="text-sky-600 dark:text-sky-400">
                    Curso ⋈ Realiza ⋈ Alumno
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline pt-2"
                >
                  <span>Probar Álgebra Relacional en el Sandbox</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeTab === 'trc' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    <span className="text-sky-600 dark:text-sky-400 font-mono">TRC</span>
                    <span>Cálculo Relacional de Tuplas (CRT) — Lógica de 1er Orden</span>
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 font-mono">
                    Declarativo Seguro
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Es un lenguaje <strong>no procedimental</strong> donde se describe qué tuplas se desean obtener mediante una fórmula de predicados de primer orden: <code>{`{ t | t ∈ Relacion ∧ P(t) }`}</code>. Utiliza indexación por corchetes <code>t[atributo]</code> y cuantificadores acotados (<code>∃p ∈ Relacion (...)</code>, <code>∀p ∈ Relacion (...)</code>).
                </p>
                <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-4 font-mono text-xs text-neutral-800 dark:text-neutral-200 space-y-2">
                  <p className="text-neutral-400">// Autos fabricados en Julio de 2026 (Práctico 2 Ejercicio 4)</p>
                  <p className="text-sky-600 dark:text-sky-400 font-semibold break-all">
                    {`{ t | t ∈ auto ∧ ∃p ∈ produccion (t[cod_auto] = p[cod_auto] ∧ p[año_produccion] = 2026 ∧ p[mes_produccion] = "Julio") }`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline pt-2"
                >
                  <span>Probar Cálculo de Tuplas en el Sandbox</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeTab === 'drc' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    <span className="text-sky-600 dark:text-sky-400 font-mono">DRC</span>
                    <span>Cálculo Relacional de Dominios (CRD)</span>
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 font-mono">
                    Variables por Atributo
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  A diferencia del CRT que usa tuplas completas, el Cálculo de Dominios utiliza variables para cada atributo de la relación: <code>{`{ <x1, x2, ...> | P(x1, x2, ...) }`}</code>, realizando unificación posicional automática.
                </p>
                <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-4 font-mono text-xs text-neutral-800 dark:text-neutral-200 space-y-2">
                  <p className="text-neutral-400">// Proyección de DNI ligando parámetros posicionales</p>
                  <p className="text-sky-600 dark:text-sky-400 font-semibold">
                    {`{ <dni> | ∃c, n (Realiza(c, dni, n) ∧ c = 'BASES DE DATOS') }`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline pt-2"
                >
                  <span>Probar Cálculo de Dominios en el Sandbox</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeTab === 'dml' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    <span className="text-sky-600 dark:text-sky-400 font-mono">SQL</span>
                    <span>SQL DML — Data Manipulation Language</span>
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 font-mono">
                    SELECT · INSERT · UPDATE · DELETE
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  El estándar industrial por excelencia. SandboxSQL soporta cláusulas completas: <code>SELECT</code>, <code>FROM</code>, <code>WHERE</code>, <code>GROUP BY</code>, <code>HAVING</code>, <code>ORDER BY</code>, funciones agregadas (<code>AVG</code>, <code>SUM</code>, <code>COUNT</code>, <code>MAX</code>, <code>MIN</code>), y operaciones <code>UNION</code>, <code>INTERSECT</code> y <code>EXCEPT</code>.
                </p>
                <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-4 font-mono text-xs text-neutral-800 dark:text-neutral-200 space-y-2">
                  <p className="text-sky-600 dark:text-sky-400 font-semibold">
                    SELECT c.nombre_curso, COUNT(r.dni) AS total_alumnos, AVG(r.nota) AS promedio<br />
                    FROM Curso c<br />
                    JOIN Realiza r ON c.nombre_curso = r.nombre_curso<br />
                    WHERE r.nota &gt;= 4<br />
                    GROUP BY c.nombre_curso<br />
                    ORDER BY promedio DESC;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline pt-2"
                >
                  <span>Probar SQL DML en el Sandbox</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeTab === 'ddl' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                    <span className="text-sky-600 dark:text-sky-400 font-mono">DDL</span>
                    <span>SQL DDL — Data Definition Language</span>
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 font-mono">
                    CREATE · ALTER · DROP
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Permite definir y alterar el catálogo de relaciones en vivo: agregar columnas con <code>ALTER TABLE</code>, definir restricciones <code>PRIMARY KEY</code>, <code>FOREIGN KEY</code> con borrado en cascada, y crear nuevas relaciones.
                </p>
                <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-4 font-mono text-xs text-neutral-800 dark:text-neutral-200 space-y-2">
                  <p className="text-sky-600 dark:text-sky-400 font-semibold">
                    ALTER TABLE Articulo ADD COLUMN observacion VARCHAR DEFAULT 'Verificado';
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline pt-2"
                >
                  <span>Probar SQL DDL en el Sandbox</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECCIÓN 3: APUNTES TEÓRICOS DE LA MATERIA (TEÓRICOS 3, 4 y 5) */}
      <section id="teoria" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <ScrollReveal direction="up" className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Contenido Académico Oficial
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Apuntes y Fundamentos Teóricos de Cátedra
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Resumen riguroso extraído directamente de los apuntes teóricos oficiales de la asignatura Bases de Datos.
          </p>
        </ScrollReveal>

        {/* Section Navigation Pills */}
        <ScrollReveal direction="up" delayMs={100} className="flex items-center justify-center gap-2 flex-wrap">
          {[
            { id: 'ra', label: 'Teórico 3: Álgebra Relacional' },
            { id: 'crt', label: 'Teórico 3: Cálculo Tuplas (CRT)' },
            { id: 'crd', label: 'Teórico 3: Cálculo Dominios (CRD)' },
            { id: 'dml', label: 'Teórico 4: SQL DML Completo' },
            { id: 'ddl', label: 'Teórico 5: SQL DDL y Restricciones' },
          ].map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveTheorySection(sec.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${activeTheorySection === sec.id
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold'
                : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                }`}
            >
              {sec.label}
            </button>
          ))}
        </ScrollReveal>

        {/* Deep Theory Content Panels */}
        <ScrollReveal direction="scale" delayMs={150}>
          <div className="bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800/90 rounded-2xl p-6 sm:p-10 shadow-xs space-y-8">
          {activeTheorySection === 'ra' && (
            <div className="space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Teórico 3 — Álgebra Relacional y Modelo Relacional
                </h3>
                <p className="text-xs text-neutral-500 mt-1">Concepto matemático de relación, claves y operadores.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-neutral-700 dark:text-neutral-300">
                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                    <Table className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    El Modelo Relacional y Tuplas
                  </h4>
                  <p className="leading-relaxed">
                    Una relación es un subconjunto del producto cartesiano de los dominios de sus atributos: <code className="font-mono text-sky-600 dark:text-sky-400">R ⊆ D₁ × D₂ × ... × Dₙ</code>. Cada fila es una <strong>tupla</strong> (valores concretos) y cada columna representa un atributo con un tipo o dominio determinado.
                  </p>
                  <p className="leading-relaxed">
                    Se distingue entre <strong>esquema</strong> (diseño lógico e inmutable de la estructura) e <strong>instancia</strong> (conjunto de datos almacenados en un instante de tiempo).
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    Superclaves, Claves Candidatas y Primaria
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                    <li><strong>Superclave:</strong> Conjunto de atributos K tal que si t₁ ≠ t₂ entonces t₁[K] ≠ t₂[K].</li>
                    <li><strong>Clave Candidata:</strong> Superclave minimal (no existe un subconjunto propio SK ⊂ K que también sea superclave).</li>
                    <li><strong>Clave Primaria:</strong> Clave candidata elegida por el diseñador como identificador principal de las tuplas.</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <h4 className="font-bold text-sm text-neutral-900 dark:text-white">
                  Clasificación de Operadores de Codd
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 space-y-2">
                    <p className="font-bold text-sky-600 dark:text-sky-400">Operadores Básicos</p>
                    <ul className="space-y-1 text-neutral-600 dark:text-neutral-400">
                      <li>• <strong>Selección:</strong> <code>σ(p)(R)</code> — Filtra filas según predicado.</li>
                      <li>• <strong>Proyección:</strong> <code>π(cols)(R)</code> — Selecciona atributos y elimina duplicados.</li>
                      <li>• <strong>Unión:</strong> <code>R ∪ S</code> — Requiere unión-compatibilidad.</li>
                      <li>• <strong>Diferencia:</strong> <code>R − S</code> — Tuplas en R que no están en S.</li>
                      <li>• <strong>Producto Cartesiano:</strong> <code>R × S</code> — Concatenación total.</li>
                      <li>• <strong>Renombramiento:</strong> <code>ρ(Nuevo)(R)</code> — Cambia nombres para cruces.</li>
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 space-y-2">
                    <p className="font-bold text-sky-600 dark:text-sky-400">Operadores Derivados</p>
                    <ul className="space-y-1 text-neutral-600 dark:text-neutral-400">
                      <li>• <strong>Intersección:</strong> <code>R ∩ S = R − (R − S)</code></li>
                      <li>• <strong>Reunión Natural:</strong> <code>R ⋈ S</code> (empareja atributos comunes).</li>
                      <li>• <strong>Reunión Theta:</strong> <code>R ⋈(cond) S = σ(cond)(R × S)</code></li>
                      <li>• <strong>División:</strong> <code>R ÷ S</code> — Tuplas combinadas con todo S.</li>
                      <li>• <strong>Outer Joins:</strong> Left (⟕), Right (⟖), Full (⟗) rellenando con NULL.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTheorySection === 'crt' && (
            <div className="space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Cálculo Relacional de Tuplas (CRT)
                </h3>
                <p className="text-xs text-neutral-500 mt-1">Lógica no procedimental basada en variables de tupla.</p>
              </div>

              <div className="space-y-3 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                <p>
                  El Cálculo Relacional de Tuplas describe la información que se desea obtener sin detallar el algoritmo para recuperarla. Las consultas tienen la forma matemática:
                </p>
                <div className="p-3 rounded-lg bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 font-mono text-center text-sm font-bold text-sky-600 dark:text-sky-400">
                  {`{ t | P(t) }`}
                </div>
                <p>Donde <code>t</code> es una variable de tupla libre y <code>P(t)</code> es una fórmula de primer orden compuesta por:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Átomos de pertenencia:</strong> <code>t ∈ R</code> (la tupla <code>t</code> pertenece a la relación <code>R</code>).</li>
                  <li><strong>Átomos de comparación:</strong> <code>t[A] = u[B]</code> o <code>t[A] = constante</code> (con comparadores <code>=, !=, &lt;, &gt;, &lt;=, &gt;=</code>).</li>
                  <li><strong>Cuantificadores acotados:</strong> <code>∃p ∈ R (Q(p))</code> (existe al menos una tupla en R) y <code>∀p ∈ R (Q(p))</code> (para toda tupla en R).</li>
                </ul>

                <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-3.5 font-mono text-[11px] space-y-1">
                  <p className="text-neutral-400">// Ejemplo canónico adaptado al práctico:</p>
                  <p className="text-sky-600 dark:text-sky-400 break-all font-semibold">
                    {`{ t | t ∈ auto ∧ ∃p ∈ produccion (t[cod_auto] = p[cod_auto] ∧ p[año_produccion] = 2026 ∧ p[mes_produccion] = "Julio") }`}
                  </p>
                </div>

                <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-neutral-800 dark:text-neutral-200 space-y-1">
                  <p className="font-bold text-amber-700 dark:text-amber-400">Seguridad de Expresiones (Safe TRC Expressions):</p>
                  <p className="text-[11px]">
                    Una expresión <code>{`{ t | P(t) }`}</code> se denomina <strong>segura</strong> si todos los valores que aparecen en el resultado pertenecen al dominio de referencia <code>Dom(P)</code>. Esto impide la generación de relaciones con infinitas tuplas ajenas a la base de datos (por ejemplo, el complemento universal de una tabla).
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTheorySection === 'crd' && (
            <div className="space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Cálculo Relacional de Dominios (CRD)
                </h3>
                <p className="text-xs text-neutral-500 mt-1">Variables asociadas a dominios de atributos individuales.</p>
              </div>

              <div className="space-y-3 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                <p>
                  En lugar de vincular variables a tuplas enteras, el Cálculo de Dominios liga cada variable al dominio de un atributo específico:
                </p>
                <div className="p-3 rounded-lg bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 font-mono text-center text-sm font-bold text-sky-600 dark:text-sky-400">
                  {`{ <x₁, x₂, ..., xₙ> | P(x₁, x₂, ..., xₙ) }`}
                </div>
                <p>
                  Las fórmulas se componen de átomos relacionales de la forma <code>R(a₁, a₂, ..., aₘ)</code>, donde cada <code>aᵢ</code> puede ser una variable de dominio, una constante literal para filtrar, o el comodín <code>_</code>.
                </p>
                <div className="bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800 rounded-xl p-3.5 font-mono text-[11px] space-y-1">
                  <p className="text-neutral-400">// Ejemplo del apunte: Préstamos superiores a $200.000</p>
                  <p className="text-sky-600 dark:text-sky-400">
                    {`{ <np, ns, i, nc> | <np, ns, i, nc> ∈ prestamo ∧ i > 200000 }`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTheorySection === 'dml' && (
            <div className="space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Teórico 4 — SQL DML (Structured Query Language)
                </h3>
                <p className="text-xs text-neutral-500 mt-1">Historia del estándar, comando SELECT, funciones de agregación y mutación.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-neutral-700 dark:text-neutral-300">
                <div className="space-y-2">
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Historia del Estándar</h4>
                  <p className="leading-relaxed">
                    Diseñado originalmente sobre el prototipo SEQUEL de IBM. Estandarizado por ANSI e ISO en SQL-86, SQL-89, SQL-92 (ampliamente implementado), SQL:1999 (triggers y objeto-relacional) hasta el actual SQL:2023.
                  </p>
                  <p className="leading-relaxed">
                    Se divide en <strong>DML</strong> (manipulación y consulta), <strong>DDL</strong> (definición de esquemas) y <strong>DCL</strong> (control de permisos).
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Estructura del Comando SELECT</h4>
                  <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                    <li><code>SELECT [DISTINCT]</code>: Columnas proyectadas o expresiones aritméticas.</li>
                    <li><code>FROM</code>: Tablas involucradas y alias (<code>t_alias</code>).</li>
                    <li><code>WHERE</code>: Filtro de filas con <code>BETWEEN</code>, <code>LIKE '%'</code>, <code>IN</code>, <code>EXISTS</code>.</li>
                    <li><code>GROUP BY</code>: Agrupa filas similares para cálculo sumario.</li>
                    <li><code>HAVING</code>: Condición sobre las funciones de agregación.</li>
                    <li><code>ORDER BY ... ASC|DESC</code>: Ordenamiento de resultados.</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800 text-xs">
                <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Funciones Agregadas y Mutaciones</h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono">
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <p className="font-bold text-sky-600 dark:text-sky-400">AVG()</p>
                    <p className="text-[10px] text-neutral-500">Promedio</p>
                  </div>
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <p className="font-bold text-sky-600 dark:text-sky-400">SUM()</p>
                    <p className="text-[10px] text-neutral-500">Suma total</p>
                  </div>
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <p className="font-bold text-sky-600 dark:text-sky-400">COUNT()</p>
                    <p className="text-[10px] text-neutral-500">Cantidad</p>
                  </div>
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <p className="font-bold text-sky-600 dark:text-sky-400">MAX()</p>
                    <p className="text-[10px] text-neutral-500">Valor máximo</p>
                  </div>
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <p className="font-bold text-sky-600 dark:text-sky-400">MIN()</p>
                    <p className="text-[10px] text-neutral-500">Valor mínimo</p>
                  </div>
                </div>
                <p className="text-neutral-500 pt-2 text-[11px]">
                  <strong>Mutaciones:</strong> <code>INSERT INTO tabla VALUES (...)</code>, <code>UPDATE tabla SET campo = valor WHERE cond</code>, <code>DELETE FROM tabla WHERE cond</code>.
                </p>
              </div>
            </div>
          )}

          {activeTheorySection === 'ddl' && (
            <div className="space-y-6">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Teórico 5 — SQL DDL (Data Definition Language)
                </h3>
                <p className="text-xs text-neutral-500 mt-1">Definición de tablas, dominios, índices, aserciones y disparadores (triggers).</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-neutral-700 dark:text-neutral-300">
                <div className="space-y-2">
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Restricciones e Integridad Referencial</h4>
                  <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                    <li><code>PRIMARY KEY</code>: Clave única y no nula identificadora.</li>
                    <li><code>UNIQUE</code>: Clave secundaria o candidata sin repetidos.</li>
                    <li><code>CHECK (condicion)</code>: Validación escalar sobre datos de la fila.</li>
                    <li>
                      <code>FOREIGN KEY (ref) REFERENCES tabla_padre</code> con acciones:
                      <ul className="list-circle pl-4 space-y-0.5 mt-1 text-[11px] text-neutral-500">
                        <li>• <strong>CASCADE:</strong> Borra o actualiza en cascada en la hija.</li>
                        <li>• <strong>SET NULL:</strong> Establece NULL si no es NOT NULL.</li>
                        <li>• <strong>SET DEFAULT:</strong> Asigna valor por defecto.</li>
                        <li>• <strong>RESTRICT / NO ACTION:</strong> Rechaza la operación si hay hijos.</li>
                      </ul>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Estructuras Avanzadas</h4>
                  <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                    <li><code>ALTER TABLE tabla ADD|DROP COLUMN ...</code></li>
                    <li><code>CREATE DOMAIN nombreDominio AS tipo CHECK (...)</code></li>
                    <li><code>CREATE INDEX nombreIndice ON tabla(columna)</code></li>
                    <li><code>CREATE VIEW vista AS SELECT ...</code></li>
                    <li><code>DROP TABLE | VIEW | INDEX</code></li>
                    <li><strong>Disparadores (Triggers):</strong> Ejecución automática ante INSERT, UPDATE o DELETE con variables contextuales <code>OLD</code> y <code>NEW</code>.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
          </div>
        </ScrollReveal>
      </section>

      {/* SECCIÓN 4: BIBLIOGRAFÍA OFICIAL (CON LA IMAGEN DE SILBERSCHATZ) */}
      <section id="bibliografia" className="py-20 border-t border-[#E2DDD0] dark:border-slate-800/80 bg-[#EFECE3]/60 dark:bg-[#030916]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <ScrollReveal direction="up" className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Soporte Bibliográfico
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
              Libro Oficial de Referencia
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              La teoría, semántica formal y diseño de los operadores de SandboxSQL siguen los estándares del texto canónico de la materia.
            </p>
          </ScrollReveal>

          <ScrollReveal direction="scale" delayMs={150}>
            <div className="max-w-4xl mx-auto bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center gap-8">
              {/* Book Cover Image */}
              <div className="w-48 sm:w-56 shrink-0 relative group">
                <div className="absolute -inset-1 rounded-xl bg-sky-500/20 blur-lg opacity-60 group-hover:opacity-100 transition duration-300" />
                <img
                  src="/silberschatz_book.jpg"
                  alt="Fundamentos de Bases de Datos - Silberschatz, Korth, Sudarshan"
                  className="relative rounded-lg shadow-xl border border-neutral-200 dark:border-neutral-800 w-full object-cover transition transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Book Details */}
              <div className="space-y-4 flex-1 text-xs sm:text-sm">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/15 text-sky-600 dark:text-sky-400">
                    Bibliografía Principal de Cátedra
                  </span>
                  <h3 className="text-xl font-extrabold text-neutral-900 dark:text-white">
                    Fundamentos de Bases de Datos (6.ª Edición)
                  </h3>
                  <p className="text-neutral-600 dark:text-neutral-400 font-medium">
                    Abraham Silberschatz (Yale) · Henry F. Korth (Lehigh) · S. Sudarshan (IIT Bombay)
                  </p>
                  <p className="text-neutral-400 text-xs">Editorial McGraw-Hill Education</p>
                </div>

                <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed text-xs">
                  Este texto clásico establece los fundamentos teóricos y las demostraciones formales de completitud relacional implementadas en el motor de SandboxSQL:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <span className="font-bold text-sky-600 dark:text-sky-400">Capítulo 2:</span> El Modelo Relacional
                  </div>
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <span className="font-bold text-sky-600 dark:text-sky-400">Capítulo 3:</span> Introducción a SQL
                  </div>
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <span className="font-bold text-sky-600 dark:text-sky-400">Capítulo 4:</span> SQL Intermedio y Avanzado
                  </div>
                  <div className="p-2 rounded bg-[#F2EFE7] dark:bg-[#030a17] border border-[#E2DDD0] dark:border-slate-800">
                    <span className="font-bold text-sky-600 dark:text-sky-400">Capítulo 6:</span> Álgebra y Cálculos Relacionales
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECCIÓN 5: SOBRE EL AUTOR / CREADOR ("SOBRE MÍ") */}
      <section id="sobre-mi" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <ScrollReveal direction="up" className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Perfil del Proyecto
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Sobre el Creador
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            Desarrollado con dedicación para la comunidad académica de Ciencias de la Computación.
          </p>
        </ScrollReveal>

        <ScrollReveal direction="scale" delayMs={150}>
          <div className="max-w-3xl mx-auto bg-[#FAF8F3] dark:bg-[#071022] border border-[#E2DDD0] dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                <User className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white">Román Maldonado</h3>
                <p className="text-xs text-neutral-500 font-medium">
                  Desarrollador de Software · Estudiante de la Licenciatura en Ciencias de la Computación
                </p>
                <p className="text-xs text-sky-600 dark:text-sky-400 font-semibold mt-0.5">
                  Ciencias de la Computación / Sistemas
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              <p>
                Hola, soy <strong>Román</strong>. Creé <strong>SandboxSQL</strong> motivado por una necesidad concreta que enfrentamos los estudiantes al cursar Bases de Datos: la dificultad de experimentar y verificar consultas formales de <em>Álgebra Relacional</em>, <em>Cálculo Relacional de Tuplas</em> y <em>Cálculo de Dominios</em> de manera inmediata, visual e interactiva, comparándolas en tiempo real con sus equivalentes en <em>SQL</em>.
              </p>
              <p>
                En lugar de depender de herramientas desactualizadas o complejas configuraciones de servidores, diseñé este sistema como una aplicación web de código abierto, moderna, ultra-minimalista y sin fricción de inicio de sesión (*Zero-Auth*), integrando <strong>todas las tablas y datos de las actividades prácticas de la materia</strong>.
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                <span className="font-mono text-neutral-500">Licencia MIT · 100% Código Abierto</span>
              </div>
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-black font-semibold transition"
              >
                <span>Ir al Sandbox de Prácticas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* CALL TO ACTION FINAL */}
      <section className="py-16 border-t border-neutral-200 dark:border-neutral-850 bg-gradient-to-b from-transparent to-sky-500/10 dark:to-blue-950/30">
        <ScrollReveal direction="scale" delayMs={100} className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#EFECE3] dark:bg-[#0b162c] border border-[#E2DDD0] dark:border-slate-800 p-2 mx-auto shadow-md">
            <SandboxLogo className="w-full h-full" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white">
            ¿Listo para poner a prueba tus consultas?
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto">
            Elige una de las 22 bases de datos de los trabajos prácticos, escribe tu expresión y obtén la tabla resultante y su traza en milisegundos.
          </p>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-black font-bold text-sm shadow-xl shadow-sky-500/25 transition transform active:scale-95 hover:scale-105"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Abrir Sandbox de SandboxSQL</span>
          </button>
        </ScrollReveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E2DDD0] dark:border-slate-800/80 py-8 bg-[#FAF8F3] dark:bg-[#020617] text-xs text-neutral-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SandboxLogo className="w-5 h-5" />
            <span className="font-bold text-neutral-800 dark:text-neutral-200">SandboxSQL</span>
            <span>· Sandbox Relacional</span>
          </div>
          <p>
            Creado por Román Maldonado · Bases de Datos · Licencia MIT
          </p>
        </div>
      </footer>
    </div>
  );
};
