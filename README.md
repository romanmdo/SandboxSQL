# AlgebraDB — SetQuery (`v1.0.0`)

> **SetQuery** es la plataforma web interactiva de **AlgebraDB**, un motor relacional de código abierto (*Open Source*, Licencia MIT) construido con **React 19 + TypeScript + Tailwind CSS + Vite**, optimizado para despliegue instantáneo en **Vercel**.

Permite evaluar, visualizar paso a paso y traducir expresiones formales en **5 lenguajes de bases de datos relacionales** sin necesidad de iniciar sesión ni configurar servidores externos:

1. **Álgebra Relacional (`RA`)** — $\sigma, \pi, \rho, \bowtie, \bowtie_\theta, \cup, \cap, -, \times, \div, \, \, \$
2. **Cálculo Relacional de Tuplas (`TRC`)** — $\{ t \mid P(t) \}$ con cuantificadores $\exists, \forall$
3. **Cálculo Relacional de Dominios (`DRC`)** — $\{ \langle x_1, x_2, \dots \rangle \mid P(x_1, x_2, \dots) \}$
4. **Consultas SQL DML (`SQL_DML`)** — `SELECT`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `UNION/INTERSECT/EXCEPT`, `INSERT INTO`, `UPDATE`, `DELETE FROM`
5. **Consultas SQL DDL (`SQL_DDL`)** — `CREATE TABLE`, `ALTER TABLE (ADD / DROP / RENAME COLUMN)`, `TRUNCATE TABLE`, `DROP TABLE`

---

## Características Principales

- **Uso Inmediato Sin Sesión (*Zero-Auth Sandbox*):** El usuario ingresa a **SetQuery** y puede elegir cualquiera de los esquemas y tablas precargadas con datos ficticios para experimentar inmediatamente en memoria.
- **3 Bases de Datos Ficticias Precargadas (15 Tablas en Total):**
  - **Campus Universitario (`universidad`):** `Estudiante`, `EstudianteBecado`, `Curso`, `Profesor`, `Inscripcion`, `CursoTroncal`.
  - **Corporación & Proyectos Tech (`empresa`):** `Empleado`, `EmpleadoExterno`, `Departamento`, `Proyecto`, `Asignacion`.
  - **Comercio Electrónico & Pedidos (`ecommerce`):** `Cliente`, `Producto`, `Pedido`, `DetallePedido`.
- **Árbol y Traza de Evaluación Paso a Paso:** Cada subexpresión muestra la operación formal ejecutada, la relación intermedia generada y su cardinalidad.
- **Traductor Automático de Equivalencias (Teorema de Codd):** Convierte consultas entre Álgebra Relacional, Cálculo de Tuplas, Cálculo de Dominios y SQL.
- **Exportación Nativa a `.mkd`:** Permite descargar la consulta actual o un cuaderno completo de consultas en un archivo con extensión **`.mkd`** (*Markdown Query Document*) que incluye metadatos, código fuente, equivalencias, traza de ejecución y tablas de resultados.

---

## Estructura del Proyecto

```text
algebradb/
├── index.html                        # Punto de entrada HTML (Título: SetQuery — AlgebraDB)
├── package.json                      # Manifiesto de dependencias y scripts
├── vercel.json                       # Configuración lista para deploy en Vercel
├── LICENSE                           # Licencia MIT (Código Abierto)
├── README.md                         # Documentación general del sistema
├── docs/
│   └── DOCUMENTACION_TECNICA.md      # Arquitectura interna, gramáticas y algoritmos
└── src/
    ├── App.tsx                       # Interfaz principal de la aplicación SetQuery
    ├── main.tsx                      # Bootstrap de React 19
    ├── index.css                     # Estilos base y configuración de Tailwind CSS
    ├── types/
    │   └── database.ts               # Contratos de tipos del modelo relacional
    ├── data/
    │   └── presets.ts                # Esquemas, tablas con datos ficticios y consultas ejemplo
    ├── engine/
    │   ├── index.ts                  # Enrutador multi-paradigma y metadatos de símbolos
    │   ├── predicateEvaluator.ts     # Evaluador de fórmulas booleanas y aritméticas
    │   ├── relationalAlgebra.ts      # Parser AST y evaluador de Álgebra Relacional
    │   ├── tupleCalculus.ts          # Parser y evaluador de Cálculo Relacional de Tuplas
    │   ├── domainCalculus.ts         # Parser y evaluador de Cálculo Relacional de Dominios
    │   └── sqlEngine.ts              # Motor SQL DML y SQL DDL en memoria
    ├── components/
    │   ├── DocumentationView.tsx     # Documentación interactiva integrada en SetQuery
    │   └── MkdExportModal.tsx        # Modal de vista previa y descarga de archivos .mkd
    └── utils/
        └── mkdExporter.ts            # Generador de documentos .mkd
```

---

## Guía Rápida de los 5 Lenguajes Soportados

### 1. Álgebra Relacional (`RA`)

| Operación | Sintaxis Unicode | Sintaxis ASCII Alternativa | Ejemplo Funcional |
| :--- | :--- | :--- | :--- |
| **Selección** | `σ_{condición}(R)` | `sigma[condición](R)` | `σ_{promedio >= 9.0}(Estudiante)` |
| **Proyección** | `π_{col1, col2}(R)` | `pi[col1, col2](R)` | `π_{nombre, carrera}(Estudiante)` |
| **Renombramiento** | `ρ_{Nuevo(c1,c2)}(R)` | `rho[Nuevo](R)` | `ρ_{Alumnos}(Estudiante)` |
| **Reunión Natural** | `R ⋈ S` | `R join S` | `Estudiante ⋈ Inscripcion` |
| **Reunión Theta** | `R ⋈_{cond} S` | `R join[cond] S` | `Empleado ⋈_{salario > 5500} Departamento` |
| **Unión** | `R ∪ S` | `R union S` | `Estudiante ∪ EstudianteBecado` |
| **Intersección** | `R ∩ S` | `R intersect S` | `Estudiante ∩ EstudianteBecado` |
| **Diferencia** | `R − S` | `R diff S` | `Estudiante − EstudianteBecado` |
| **Producto Cartesiano**| `R × S` | `R cross S` | `Profesor × Curso` |
| **División Relacional**| `R ÷ S` | `R div S` | `π_{id_est, id_curso}(Inscripcion) ÷ CursoTroncal` |

### 2. Cálculo Relacional de Tuplas (`TRC`)

```text
{ t.id_est, t.nombre, t.promedio | Estudiante(t) ∧ t.carrera = 'Ingeniería en Sistemas' ∧ t.promedio >= 9.0 }
```

Con cuantificador existencial ($\exists$):
```text
{ e.nombre, e.carrera | Estudiante(e) ∧ ∃i (Inscripcion(i) ∧ i.id_est = e.id_est ∧ i.nota_final >= 9.5) }
```

### 3. Cálculo Relacional de Dominios (`DRC`)

```text
{ <cod, tit, depto> | ∃cred, cup (Curso(cod, tit, cred, depto, cup) ∧ cred = 6) }
```

Con variables de dominio compartidas (Join) y comodines (`_`):
```text
{ <nom, curso, nota> | Estudiante(id, nom, _, _, _, _) ∧ Inscripcion(id, curso, _, nota) ∧ nota >= 9.2 }
```

### 4. Consultas SQL DML (`SQL_DML`)

```sql
SELECT carrera, COUNT(*) AS total_alumnos, AVG(promedio) AS promedio_carrera
FROM Estudiante
GROUP BY carrera
ORDER BY promedio_carrera DESC;
```

```sql
INSERT INTO Estudiante (id_est, nombre, carrera, semestre, promedio, becado)
VALUES (110, 'Lucía Valdivia', 'Ciencia de Datos', 7, 9.7, true);
```

### 5. Consultas SQL DDL (`SQL_DDL`)

```sql
CREATE TABLE Laboratorio (
  id_lab INTEGER PRIMARY KEY,
  nombre_lab VARCHAR NOT NULL,
  edificio VARCHAR,
  capacidad INTEGER DEFAULT 25
);
```

```sql
ALTER TABLE Curso ADD COLUMN modalidad VARCHAR DEFAULT 'Presencial';
```

---

## Instalación, Ejecución Local y Despliegue en Vercel

### Ejecución en Entorno Local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo (Vite HMR)
npm run dev

# 3. Compilar versión de producción
npm run build
```

### Despliegue en Vercel

El proyecto incluye `vercel.json` preconfigurado para despliegue directo:

1. Sube este repositorio a GitHub / GitLab / Bitbucket o ejecuta `vercel` desde la terminal.
2. Vercel detectará automáticamente **Vite** (`npm run build`, directorio `dist`).
3. Haz clic en **Deploy**. No requiere variables de entorno ni bases de datos externas.

---

## Licencia

Distribuido bajo la **Licencia MIT**. Consulta el archivo [LICENSE](./LICENSE) para más información.
