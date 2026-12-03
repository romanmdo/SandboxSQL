<p align="center">
  <img src="public/logo.png" alt="SandboxSQL Logo" width="140" />
</p>

<h1 align="center">SandboxSQL</h1>

<p align="center">
  <strong>Sandbox Web de Consultas y Modelos Relacionales</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licencia-MIT-0ea5e9.svg" alt="Licencia MIT" /></a>
  <a href="https://vercel.com"><img src="https://img.shields.io/badge/Deploy-Vercel-020617.svg?logo=vercel" alt="Deploy with Vercel" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.9-0ea5e9.svg?logo=typescript" alt="TypeScript" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.3-0ea5e9.svg?logo=react" alt="React 19" /></a>
</p>

---

## 1. Informacion del Sistema

**SandboxSQL** es una plataforma web interactiva de codigo abierto (*Open Source*, Licencia MIT) disenada para estudiar, experimentar y verificar consultas formales sobre bases de datos relacionales directamente desde el navegador, sin necesidad de instalar motores externos ni iniciar sesion (*Zero-Auth*).

El motor de evaluacion corre integramente en memoria del lado del cliente, ofreciendo respuestas en menos de 1 milisegundo junto con trazas de ejecucion paso a paso, traduccion automatica de equivalencias segun el Teorema de Codd y exportacion documental en formato `.mkd` (*Markdown Query Document*).

---

## 2. Que Incluye el Sistema

### 2.1 Cinco Lenguajes Relacionales Integrados
1. **Algebra Relacional (`RA`):** seleccion (`σ`), proyeccion (`π`), renombramiento (`ρ`), reunion natural (`⋈`), reunion theta (`⋈(θ)`), union (`∪`), interseccion (`∩`), diferencia (`−`), producto cartesiano (`×`), division (`÷`) y outer joins (`⟕`, `⟖`, `⟗`), con sintaxis limpia sin guiones bajos.
2. **Calculo Relacional de Tuplas (`TRC` / `CRT`):** expresiones declarativas con notacion de pertenencia e indexacion por corchetes (`{ t | t ∈ auto ∧ ∃p ∈ produccion (t[cod_auto] = p[cod_auto]) }`) y soporte para cuantificadores existenciales (`∃`) y universales (`∀`).
3. **Calculo Relacional de Dominios (`DRC` / `CRD`):** variables asociadas a dominios de atributos individuales (`{ <x1, x2> | P(x1, x2) }`) con unificacion posicional y comodines (`_`).
4. **SQL DML:** consultas `SELECT` (`JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`, `UNION`, `INTERSECT`, `EXCEPT`, funciones agregadas `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) y sentencias `INSERT INTO`, `UPDATE` y `DELETE FROM`.
5. **SQL DDL:** creacion y modificacion del esquema en memoria mediante `CREATE TABLE`, `ALTER TABLE` (`ADD`, `DROP`, `RENAME COLUMN`), `TRUNCATE TABLE` y `DROP TABLE`.

### 2.2 Contenido Academico y Herramientas
- **22 Bases de Datos de Trabajos Practicos:** presets precargados con datos ficticios realistas correspondientes al Practico N. 2 (7 bases de datos), Practico N. 2 Complementario (13 bases de datos) y Practico N. 3 SQL Primera Parte (2 bases de datos).
- **Interfaz Didactica del Sandbox:** panel contextual por lenguaje, ejemplos rapidos ejecutables en un clic, barra de insercion de operadores, explorador de tablas y columnas interactivo, ordenamiento/filtrado en resultados y cuaderno de consultas guardadas.
- **Traza de Ejecucion y Equivalencias de Codd:** visualizacion paso a paso de cada operacion intermedia y traduccion automatica entre RA, TRC, DRC y SQL.
- **Landing Page y Apuntes Teoricos:** seccion teorica con resumen de contenidos de catedra y referencia a la bibliografia oficial (*Fundamentos de Bases de Datos*, 6.a Edicion — Silberschatz, Korth y Sudarshan).
- **Diagramador Entidad-Relacion (DER) Interactivo:** herramienta visual completa basada en el Teorico 2 con arrastrar y soltar sobre un lienzo gris, todos los objetos formales (Entidad, Entidad Debil, Relacion, Relacion Identificadora, Atributo Simple, Clave Primaria, Clave Parcial/Determinante, Multivaluado, Derivado, Compuesto, Generalizacion/Especializacion ISA, Agregacion y Anotaciones), conexiones libres entre cualquier par de objetos con puntas de flecha editables, cardinalidades (`0..1`, `1`, `0..N`, `1..N`, `N`, `M`), roles, edicion de fuentes y tamanos, ejemplos precargados del Teorico 2 y exportacion completa a **PDF**, **PNG**, **SVG** y **JSON**.
- **Exportacion `.mkd`, CSV y Markdown:** descarga de reportes individuales o cuadernos completos listos para documentacion o entrega academica.
- **Doble Tema Visual:**
  - **Modo Oscuro:** gama negro y azul oscuro (`#020617` / `#071022`) con acentos en azul cielo (`#38bdf8`).
  - **Modo Claro:** gama beige calido (`#F5F2EB` / `#FAF8F3`) de bajo brillo visual con detalles en celeste (`#0ea5e9`).

---

## 3. Tecnologias Utilizadas

| Categoria | Tecnologia | Uso en el Proyecto |
| :--- | :--- | :--- |
| **Framework UI** | React 19 (`react`, `react-dom`) | Construccion de la interfaz interactiva y gestion de estado |
| **Lenguaje** | TypeScript 5.9 | Tipado estatico del motor relacional, AST y esquemas |
| **Build Tool** | Vite 8 (`@vitejs/plugin-react`) | Servidor de desarrollo rapido y empaquetado de produccion |
| **Estilos** | Tailwind CSS 3 (`postcss`, `autoprefixer`) | Sistema de diseno responsivo, modo claro beige y modo oscuro |
| **Iconografia** | Lucide React | Conjunto de iconos vectoriales minimalistas |
| **Despliegue** | Vercel (`vercel.json`) | Hosting estatico con soporte SPA y despliegues continuos |

---

## 4. Como Desplegarlo Localmente

### Requisitos Previos
- [Node.js](https://nodejs.org/) v18 o superior
- `npm` (incluido con Node.js)

### Pasos de Instalacion y Ejecucion

```bash
# 1. Clonar el repositorio
git clone https://github.com/romanmdo/setquery.git
cd setquery

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo local
npm run dev
```

Una vez iniciado, abri la URL que muestra la terminal (por defecto `http://localhost:5173`).

### Compilacion para Produccion

```bash
# Generar el build optimizado en la carpeta dist/
npm run build

# Previsualizar el build de produccion localmente
npm run preview
```

---

## 5. Estructura del Proyecto

```text
.
├── public/
│   ├── logo.png                  # Logo oficial de SandboxSQL
│   └── silberschatz_book.jpg     # Portada de la bibliografia de referencia
├── src/
│   ├── components/
│   │   ├── DerEditor.tsx         # Diagramador Entidad-Relacion (DER) con exportacion PDF
│   │   ├── LandingPage.tsx       # Pagina principal, teoria y bibliografia
│   │   ├── DocumentationView.tsx # Guia interactiva de sintaxis
│   │   ├── MkdExportModal.tsx    # Modal de exportacion .mkd
│   │   ├── SandboxLogo.tsx       # Componente del logo del sistema
│   │   └── ScrollReveal.tsx      # Animaciones de scroll
│   ├── data/
│   │   ├── derTemplates.ts       # Catalogo DER y ejemplos del Teorico 2
│   │   └── presets/              # 22 bases de datos de trabajos practicos
│   ├── engine/                   # Motores RA, TRC, DRC, SQL DML y SQL DDL
│   ├── types/                    # Definiciones de tipos TypeScript (BD y DER)
│   ├── utils/
│   │   ├── derGeometry.ts        # Geometria de puertos, curvas y bounding-box DER
│   │   ├── derPdfExporter.ts     # Exportador PDF, SVG y PNG del diagrama completo
│   │   └── mkdExporter.ts        # Generador de archivos .mkd
│   ├── App.tsx                   # Interfaz principal del Sandbox
│   └── index.css                 # Estilos globales, temas y animaciones
├── docs/DOCUMENTACION_TECNICA.md # Especificacion tecnica del motor
├── vercel.json                   # Configuracion de despliegue en Vercel
└── package.json
```

---

## 6. Licencia

Este proyecto se distribuye bajo la **Licencia MIT**. Consulta el archivo [LICENSE](LICENSE) para mas detalles.
