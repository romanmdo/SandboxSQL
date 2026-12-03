# SandboxSQL
### *Sandbox Web de Consultas y Modelos Relacionales*

[![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-0ea5e9.svg)](LICENSE)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel-black.svg?logo=vercel)](https://vercel.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-0ea5e9.svg?logo=typescript)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React-19.3-0ea5e9.svg?logo=react)](https://react.dev/)

**SandboxSQL** es una plataforma web interactiva de código abierto (*Open Source*, Licencia MIT) diseñada para evaluar, experimentar y aprender los fundamentos del modelo relacional. Permite ejecutar de forma unificada expresiones formales en **5 lenguajes relacionales** sobre bases de datos con datos ficticios reales:

1. **Álgebra Relacional (`RA`)** — $\sigma, \pi, \rho, \bowtie, \bowtie(\theta), \cup, \cap, -, \times, \div, ⟕, ⟖, ⟗$ (con sintaxis limpia sin guiones bajos: `σ(...)`, `π(...)`, `ρ(...)`).
2. **Cálculo Relacional de Tuplas (`TRC`)** — $\{ t \mid P(t) \}$ con cuantificadores existenciales y universales ($\exists, \forall$).
3. **Cálculo Relacional de Dominios (`DRC`)** — $\{ \langle x_1, x_2, \dots \rangle \mid P(x_1, x_2, \dots) \}$.
4. **Consultas SQL DML (`SQL_DML`)** — `SELECT`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `UNION/INTERSECT/EXCEPT`, `INSERT`, `UPDATE`, `DELETE`.
5. **Consultas SQL DDL (`SQL_DDL`)** — `CREATE TABLE`, `ALTER TABLE`, `TRUNCATE TABLE`, `DROP TABLE`.

---

## 📦 Identidad Visual y Diseño Minimalista

- **Isotipo Oficial SandboxSQL:** Un arenero minimalista (*sandbox*) con el cilindro clásico de base de datos relacional en su interior, representando experimentación segura e inmediata.
- **Landing Page Moderna:** Página de bienvenida interactiva de última generación con estética *glow* minimalista, inspirada en plataformas modernas de producto:
  - Hero interactivo con previsualización en vivo de consultas relacionales.
  - Pestañas interactivas para explorar los 5 paradigmas (RA, TRC, DRC, SQL DML, SQL DDL).
  - Resumen exhaustivo de los apuntes teóricos de cátedra (Teóricos 3, 4 y 5: Álgebra Relacional, SQL DML y SQL DDL).
  - Sección bibliográfica destacada con el libro oficial *Fundamentos de Bases de Datos* (6.ª Edición) de Silberschatz, Korth y Sudarshan.
  - Perfil del autor: Román Maldonado (desarrollador de software y estudiante de Ciencias de la Computación).
- **Paleta de Colores de Alto Rendimiento:**
  - **Modo Oscuro (*Midnight Black & Deep Navy*):** Fondo negro profundo y azul oscuro (`#020617` / `#071022`) con acentos en azul cielo (`#38bdf8`), logrando contraste superior y estética técnica moderna.
  - **Modo Claro (*White & Sky Blue*):** Fondo blanco pulcro con superficies y detalles interactivos en celeste (`#0ea5e9` / `sky-500`).
- **Simplicidad de Uso:** Transición fluida entre la Landing Page y el Sandbox Interactivo con un solo clic.

---

## ✨ Características Principales

- **Acceso Inmediato Sin Registro (*Zero-Auth Sandbox*):** Utilización directa en el navegador sin login ni bases de datos remotas.
- **22 Bases de Datos de Trabajos Prácticos:**
  - **Práctico Nº 2 (7 Presets):** Stock de Almacén (`Articulo`), Cursos y Alumnos (`Curso`, `Alumno`, `Realiza`), Producción Automotriz (`auto`, `color`, `produccion`), Turismo y Complejos (`complejos`, `turistas`, `reservas`), Programadores y Lenguajes (`Programador`, `Lenguaje`, `Programa`), Vuelos y Conexiones (`Vuelo`), Hotel y Habitaciones (`tipo`, `cliente`, `habitaciones`, `reserva`).
  - **Práctico Nº 2 Complementario (13 Presets):** Deportes Olímpicos, Clubes y Competencias, Bodegas y Vinos, Clínica Veterinaria, Boletas de Servicios, Máquinas e Importaciones, Relojes y Pilas, Reparación de PCs, Lámparas y Autos, Emergencias Médicas, Tránsito e Infracciones, Salud y Vacunación, Seguridad y Delitos.
  - **Práctico Nº 3 – SQL Primera Parte (2 Presets):** Facturación y Ventas (`Cliente_Facturacion`, `Producto_Facturacion`, `Factura`, `ItemFactura`), Alumnos y Talleres (`Alumno_Taller`, `Taller`, `Realiza_Taller`).
- **Sintaxis de Operadores Limpia y Elegante:** Se eliminó el guion bajo `_` obligatorio. Los operadores se escriben de forma natural: `σ(condicion)(Tabla)`, `π(col1, col2)(Tabla)`, `ρ(NuevoNombre)(Tabla)`, `R ⋈ S`, `R ⋈(a = b) S`.
- **Traza de Ejecución y Pasos Intermedios:** Muestra paso a paso el árbol de ejecución de cada consulta con sus cardinalidades y tipos resultantes.
- **Traductor de Equivalencias de Codd:** Traduce automáticamente consultas en Álgebra Relacional a sus equivalentes formales en TRC, DRC y SQL.
- **Exportación a `.mkd` (*Markdown Query Document*):** Descarga consultas individuales o cuadernos del Sandbox completos listos para entregar en informes académicos o documentación técnica.

---

## 📚 Sintaxis de los 5 Lenguajes

### 1. Álgebra Relacional (`RA`)

| Operación | Sintaxis Limpia | Sintaxis Alternativa | Ejemplo Funcional |
| :--- | :--- | :--- | :--- |
| **Selección** | `σ(condición)(R)` | `σ_{cond}(R)`, `sigma[cond](R)` | `σ(Mes_Ult_Movim = 'AGOSTO')(Articulo)` |
| **Proyección** | `π(col1, col2)(R)` | `π_{cols}(R)`, `pi[cols](R)` | `π(Nombre_y_Apellido, nota)(Realiza)` |
| **Renombramiento** | `ρ(Nuevo)(R)` | `ρ_{Nuevo}(R)`, `rho[Nuevo](R)` | `ρ(Alumnos)(Alumno)` |
| **Reunión Natural** | `R ⋈ S` | `R join S` | `Curso ⋈ Realiza ⋈ Alumno` |
| **Reunión Theta** | `R ⋈(cond) S` | `R ⋈_{cond} S`, `R join[cond] S` | `relojes ⋈(cod_pila = cod_pila) pilas` |
| **Unión** | `R ∪ S` | `R union S` | `R ∪ S` |
| **Intersección** | `R ∩ S` | `R intersect S` | `R ∩ S` |
| **Diferencia** | `R − S` | `R diff S` | `π(dni)(turistas) − π(dni)(reservas)` |
| **Producto Cartesiano**| `R × S` | `R cross S` | `auto × color` |
| **División Relacional**| `R ÷ S` | `R div S` | `π(dni, cod_complejo)(reservas) ÷ complejos` |

### 2. Cálculo Relacional de Tuplas (`TRC`)

```text
{ t.dni | Realiza(t) ∧ t.Nombre_Curso = 'BASES DE DATOS' }
```

Con cuantificador existencial ($\exists$):
```text
{ a.cod_auto, a.nombre_auto | auto(a) ∧ ∃p (produccion(p) ∧ p.cod_auto = a.cod_auto ∧ p.mes_produccion = 'JULIO' ∧ p.año_produccion = 2026) }
```

### 3. Cálculo Relacional de Dominios (`DRC`)

```text
{ <dni> | ∃c, n (Realiza(c, dni, n) ∧ c = 'BASES DE DATOS') }
```

### 4. Consultas SQL DML

```sql
SELECT c.nombre_curso, COUNT(r.dni) AS total_alumnos, AVG(r.nota) AS promedio
FROM Curso c
JOIN Realiza r ON c.nombre_curso = r.nombre_curso
WHERE r.nota >= 4
GROUP BY c.nombre_curso
ORDER BY promedio DESC;
```

### 5. Consultas SQL DDL

```sql
ALTER TABLE Articulo ADD COLUMN observacion VARCHAR DEFAULT 'Verificado';
```

---

## 🛠️ Tecnologías Empleadas

- **Frontend:** [React 19](https://react.dev/), [TypeScript 5.9](https://www.typescriptlang.org/)
- **Estilos:** [Tailwind CSS 4](https://tailwindcss.com/)
- **Iconos:** [Lucide React](https://lucide.dev/) + Isotipo vectorial propio SVG
- **Build Tool:** [Vite 8](https://vitejs.dev/)
- **Hosting / Deploy:** [Vercel](https://vercel.com/) (configuración `vercel.json` incluida)

---

## 🚀 Instalación y Desarrollo Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/usuario/sandboxsql.git
cd sandboxsql

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo local
npm run dev

# 4. Compilar para producción
npm run build

# 5. Vista previa de la build de producción
npm run preview
```

---

## 📄 Licencia

Este proyecto está distribuido bajo la **Licencia MIT**. Eres libre de usarlo, modificarlo, redistribuirlo y desplegarlo para fines académicos o comerciales. Consulta el archivo [LICENSE](LICENSE) para más detalles.
