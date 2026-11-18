# AlgebraDB — SetQuery (`v1.0.0`)

> **SetQuery** es la plataforma web interactiva de **AlgebraDB**, un motor relacional de código abierto (*Open Source*, Licencia MIT) construido con **React 19 + TypeScript + Tailwind CSS + Vite**, optimizado para despliegue instantáneo en **Vercel**.

Permite evaluar, visualizar paso a paso y traducir expresiones formales en **5 lenguajes de bases de datos relacionales** sin necesidad de iniciar sesión ni configurar servidores externos:

1. **Álgebra Relacional (`RA`)** — $\sigma, \pi, \rho, \bowtie, \bowtie_\theta, \cup, \cap, -, \times, \div, ⟕, ⟖, ⟗$
2. **Cálculo Relacional de Tuplas (`TRC`)** — $\{ t \mid P(t) \}$ con cuantificadores $\exists, \forall$
3. **Cálculo Relacional de Dominios (`DRC`)** — $\{ \langle x_1, x_2, \dots \rangle \mid P(x_1, x_2, \dots) \}$
4. **Consultas SQL DML (`SQL_DML`)** — `SELECT`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `UNION/INTERSECT/EXCEPT`, `INSERT INTO`, `UPDATE`, `DELETE FROM`
5. **Consultas SQL DDL (`SQL_DDL`)** — `CREATE TABLE`, `ALTER TABLE (ADD / DROP / RENAME COLUMN)`, `TRUNCATE TABLE`, `DROP TABLE`

---

## Características Principales

- **Diseño Minimalista Monocromático:** Estética sobria en escala de grises y blanco/negro puro (*Strict Monochrome*), sin colores estridentes ni tonos violetas. Cuenta con selector dinámico de **Modo Claro** y **Modo Oscuro** persistido en `localStorage`.
- **Uso Inmediato Sin Sesión (*Zero-Auth Sandbox*):** El usuario ingresa a **SetQuery** y puede seleccionar cualquiera de las 22 bases de datos de los trabajos prácticos oficiales con datos ficticios para experimentar inmediatamente.
- **22 Bases de Datos de Trabajos Prácticos (UNRC Bases de Datos 3384):**
  - **Práctico Nº 2 (7 Presets):** Stock de Almacén (`Articulo`), Cursos y Alumnos (`Curso`, `Alumno`, `Realiza`), Producción Automotriz (`auto`, `color`, `produccion`), Turismo y Complejos (`complejos`, `turistas`, `reservas`), Programadores y Lenguajes (`Programador`, `Lenguaje`, `Programa`), Vuelos y Conexiones (`Vuelo`), Hotel y Habitaciones (`tipo`, `cliente`, `habitaciones`, `reserva`).
  - **Práctico Nº 2 Complementaria (13 Presets):** Deportes Olímpicos (`competidor`, `deporte`, `competencia`, `medalla`), Clubes y Competencias (`Competencia_Club`, `Club`, `Participacion_Club`), Bodegas y Vinos (`tipo_uva`, `bodega`, `vinos`, `produccion_vino`), Clínica Veterinaria (`Mascota`, `Veterinario`, `Medicamento`, `Consulta`, `Suministra`), Boletas de Servicios (`proveedor`, `cliente_servicio`, `boleta_servicio`, `pago`), Máquinas e Importaciones (`paises`, `maquinas`, `importaciones`), Relojes y Pilas (`pilas`, `marcas`, `relojes`), Reparación de PCs (`pcs`, `tipo_reparacion`, `reparaciones`), Lámparas y Autos (`Lampara`, `Automovil`, `Lampara_Utilizada`, `Comercio`, `Vende`), Emergencias (`Afiliado`, `Ambulancia`, `Personal`, `Medico`, `Turno`, `Prestacion`), Tránsito e Infracciones (`Vehiculo`, `Propietario`, `Infraccion`, `Multa`, `Persona_Transito`), Salud y Vacunas (`municipios`, `vacunas`, `personas_salud`, `contagios`, `vacunados`), Seguridad y Delitos (`delitos`, `personas_seguridad`, `denuncias`).
  - **Práctico Nº 3 – SQL Primera Parte (2 Presets):** Facturación y Ventas (`Cliente_Facturacion`, `Producto_Facturacion`, `Factura`, `ItemFactura`), Alumnos y Talleres (`Alumno_Taller`, `Taller`, `Realiza_Taller`).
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
    │   ├── presets.ts                # Índice unificado de bases de datos
    │   └── presets/
    │       ├── practico2.ts          # Ejercicios 1 al 8 del Práctico Nº 2
    │       ├── practico2Compl.ts     # Ejercicios 1 al 13 del Práctico Nº 2 Compl.
    │       └── practico3.ts          # Ejercicios 1 y 3 del Práctico Nº 3 (SQL)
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
| **Selección** | `σ_{condición}(R)` | `sigma[condición](R)` | `σ_{Mes_Ult_Movim = 'AGOSTO'}(Articulo)` |
| **Proyección** | `π_{col1, col2}(R)` | `pi[col1, col2](R)` | `π_{Nombre_y_Apellido, nota}(Realiza)` |
| **Renombramiento** | `ρ_{Nuevo(c1,c2)}(R)` | `rho[Nuevo](R)` | `ρ_{Alumnos}(Alumno)` |
| **Reunión Natural** | `R ⋈ S` | `R join S` | `Curso ⋈ Realiza ⋈ Alumno` |
| **Reunión Theta** | `R ⋈_{cond} S` | `R join[cond] S` | `relojes ⋈_{cod_pila = cod_pila} pilas` |
| **Unión** | `R ∪ S` | `R union S` | `R ∪ S` |
| **Intersección** | `R ∩ S` | `R intersect S` | `R ∩ S` |
| **Diferencia** | `R − S` | `R diff S` | `π_{dni}(turistas) − π_{dni}(reservas)` |
| **Producto Cartesiano**| `R × S` | `R cross S` | `auto × color` |
| **División Relacional**| `R ÷ S` | `R div S` | `π_{dni, cod_complejo}(reservas) ÷ complejos` |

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

Con variables de dominio compartidas (Join) y filtros de fecha:
```text
{ <cod, nom> | ∃th, f, cli (habitaciones(cod, nom, th) ∧ reserva(f, cod, cli) ∧ f >= '2026-07-01' ∧ f <= '2026-07-31') }
```

### 4. Consultas SQL DML

```sql
SELECT a.Nombre_y_Apellido, c.Nombre_Curso, r.nota 
FROM Alumno a 
JOIN Realiza r ON a.dni = r.dni 
JOIN Curso c ON r.Nombre_Curso = c.Nombre_Curso 
WHERE c.Cantidad_Maxima_Alumnos = 25 
ORDER BY r.nota DESC;
```

### 5. Consultas SQL DDL

```sql
ALTER TABLE Articulo ADD COLUMN proveedor_habitual VARCHAR DEFAULT 'Distribuidora Central';
CREATE TABLE Aula (nro_aula INTEGER PRIMARY KEY, capacidad INTEGER, edificio VARCHAR);
```

---

## Ejecución Local y Despliegue en Vercel

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo local
npm run dev

# 3. Compilar para producción (TypeScript + Vite)
npm run build

# 4. Desplegar en Vercel (CLI)
vercel
```

---

## Licencia

Distribuido bajo la Licencia **MIT**. Consulta `LICENSE` para más información.
