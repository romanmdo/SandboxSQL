# Documentación Técnica y Arquitectura de Ingeniería — AlgebraDB (SetQuery)

## 1. Visión General del Sistema

**AlgebraDB** es un sistema de evaluación relacional en memoria (*Client-Side Relational Evaluation Engine*) cuya interfaz web lleva por nombre **SetQuery**. Su objetivo es proporcionar un laboratorio abierto (*Open Source*, sin necesidad de autenticación) donde estudiantes, docentes e investigadores puedan escribir, ejecutar y comparar consultas en los cinco lenguajes fundamentales de bases de datos relacionales:

1. **Álgebra Relacional (`RA`)**
2. **Cálculo Relacional de Tuplas (`TRC`)**
3. **Cálculo Relacional de Dominios (`DRC`)**
4. **SQL DML (`Data Manipulation Language`)**
5. **SQL DDL (`Data Definition Language`)**

SetQuery incluye una interfaz de usuario minimalista y sobria en escala de grises y blanco/negro puro (*Strict Monochrome*), con soporte nativo de modo claro y modo oscuro, selector jerárquico de bases de datos organizadas por guías de trabajos prácticos, editor con barra de símbolos matemáticos, traza paso a paso de evaluación, visor de relaciones y exportador formal a archivos `.mkd`.

---

## 2. Arquitectura del Motor Relacional (`src/engine/`)

El flujo de evaluación sigue una arquitectura de compilador e intérprete en cuatro etapas:

```text
[Expresión de Entrada + Esquema Relacional Activo]
                      │
                      ▼
    ┌───────────────────────────────────┐
    │  1. Enrutador Multi-Paradigma     │  (src/engine/index.ts)
    └─────────────────┬─────────────────┘
                      │
      ┌───────────────┼───────────────┬───────────────┐
      ▼               ▼               ▼               ▼
┌───────────┐   ┌───────────┐   ┌───────────┐   ┌───────────┐
│ Parser RA │   │Parser TRC │   │Parser DRC │   │Motor SQL  │
│ (AST Rec.)│   │(1er Orden)│   │(Unificac.)│   │DML & DDL  │
└─────┬─────┘   └─────┬─────┘   └─────┬─────┘   └─────┬─────┘
      └───────────────┼───────────────┴───────────────┘
                      ▼
    ┌───────────────────────────────────┐
    │  2. Evaluador de Predicados       │  (src/engine/predicateEvaluator.ts)
    │     Lógicos, Relacionales y Arit. │
    └─────────────────┬─────────────────┘
                      ▼
    ┌───────────────────────────────────┐
    │  3. Generador de Traza Paso a     │  (ExecutionStep[] + Equivalencias)
    │     Paso y Traductor de Codd      │
    └─────────────────┬─────────────────┘
                      ▼
    ┌───────────────────────────────────┐
    │  4. Exportador Documental (.mkd)  │  (src/utils/mkdExporter.ts)
    └───────────────────────────────────┘
```

### 2.1 Modelo de Datos en Memoria (`src/types/database.ts`)

Cada relación $R(A_1: D_1, A_2: D_2, \dots, A_n: D_n)$ se representa mediante la interfaz `RelationTable`:

- **`name`**: Nombre identificador de la relación.
- **`columns`**: Arreglo de `ColumnSchema` con nombre, dominio (`INTEGER`, `DECIMAL`, `VARCHAR`, `BOOLEAN`, `DATE`), restricciones de clave primaria (`primaryKey`), nulabilidad (`nullable`), unicidad (`unique`), valor por defecto (`defaultValue`) y clave foránea (`references`).
- **`rows`**: Conjunto de tuplas (`TupleRow[]`), donde cada tupla es un diccionario `Record<string, CellValue>`.

---

## 3. Especificación Formal de los Motores de Evaluación

### 3.1 Evaluador de Predicados (`src/engine/predicateEvaluator.ts`)

Unifica la evaluación booleana y escalar para todos los lenguajes:

- **Jerarquía de precedencia lógica (de menor a mayor):**
  1. Implicación material ($\to$, `->`, `=>`): evaluada mediante la tautología $(P \to Q) \equiv (\neg P \lor Q)$.
  2. Disyunción lógica ($\lor$, `OR`, `||`).
  3. Conjunción lógica ($\land$, `AND`, `&&`), respetando cláusulas ternarias `BETWEEN a AND b`.
  4. Negación lógica ($\neg$, `NOT`, `!`).
  5. Predicados relacionales: `=`, `!=`, `<>`, $\neq$, `<`, `<=`, $\le$, `>`, `>=`, $\ge$, `LIKE`, `NOT LIKE`, `IN (...)`, `NOT IN (...)`, `IS NULL`, `IS NOT NULL`.
- **Resolución de identificadores:** Soporta atributos calificados (`e.nombre`, `Estudiante.nombre`) y no calificados (`nombre`), además de operaciones aritméticas (`+`, `-`, `*`, `/`).

### 3.2 Motor de Álgebra Relacional (`src/engine/relationalAlgebra.ts`)

Implementa un analizador sintáctico descendente recursivo (*Recursive Descent Parser*) que respeta el anidamiento de paréntesis y la precedencia de operadores:

1. **Nivel 1 (Menor precedencia — Operadores de conjunto aditivos):**
   - Unión ($R \cup S$) y Diferencia ($R - S$). Verifican compatibilidad de aridad (grado de ambas relaciones) y normalizan los nombres de atributos al esquema del operando izquierdo.
2. **Nivel 2 (Operador de conjunto multiplicativo):**
   - Intersección ($R \cap S$).
3. **Nivel 3 (Operadores binarios de combinación y cociente):**
   - **Reunión Natural ($R \bowtie S$):** Detecta automáticamente la intersección de nombres de atributos $\text{Attr}(R) \cap \text{Attr}(S)$, iguala sus valores y elimina columnas duplicadas.
   - **Reunión Theta ($R \bowtie_\theta S$):** Evalúa el producto cartesiano filtrado por la condición $\theta$.
   - **Reuniones Externas ($R ⟕ S$, $R ⟖ S$, $R ⟗ S$):** Preservan tuplas huérfanas rellenando con `NULL` los atributos del operando opuesto.
   - **Producto Cartesiano ($R \times S$):** Prefija con el nombre de relación los atributos homónimos para evitar colisiones.
   - **División Relacional ($R \div S$):** Sea $R(X, Y)$ y $S(Y)$, calcula:
     $$R \div S = \{ t[X] \mid t \in R \land \forall s \in S \, ( \langle t[X], s[Y] \rangle \in R ) \}$$
4. **Nivel 4 (Operadores unarios prefijos):**
   - **Selección ($\sigma_p(R)$):** Filtra tuplas según el predicado $p$.
   - **Proyección ($\pi_{L}(R)$):** Extrae las columnas o expresiones en $L$ y aplica `deduplicateRows` para garantizar que el resultado sea un conjunto matemático sin repetidos.
   - **Renombramiento ($\rho_{S(B_1, \dots, B_n)}(R)$):** Rebautiza la relación y/o sus atributos.

### 3.3 Motor de Cálculo Relacional de Tuplas (`src/engine/tupleCalculus.ts`)

Evalúa expresiones declarativas de la forma:
$$\{ t_1.A_1, \dots, t_k.A_m \mid P(t_1, \dots, t_k) \}$$

1. **Extracción de Dominios de Variables Libres:** Identifica los átomos de rango `Relacion(t)` o `t ∈ Relacion` en la conjunción de nivel superior para acotar el universo de discurso de cada variable libre (condición de *consulta segura* o *safe TRC expression*).
2. **Construcción del Espacio de Entornos:** Genera las asignaciones candidatas de las variables libres.
3. **Evaluación de Cuantificadores de Primer Orden:**
   - **Cuantificador Existencial ($\exists v \, (\text{Rel}(v) \land F(v))$):** Se evalúa mediante `table.rows.some(...)` extendiendo el entorno léxico con las ligaduras de $v$.
   - **Cuantificador Universal ($\forall v \, (\text{Rel}(v) \to F(v))$):** Se evalúa mediante `table.rows.every(...)`.

### 3.4 Motor de Cálculo Relacional de Dominios (`src/engine/domainCalculus.ts`)

Evalúa expresiones de la forma:
$$\{ \langle x_1, x_2, \dots, x_n \rangle \mid P(x_1, x_2, \dots, x_n) \}$$

1. **Desempaquetado de Cuantificadores Existenciales:** Reconoce variables cuantificadas explícitamente ($\exists c_1, c_2$) o implícitamente.
2. **Unificación Posicional de Dominios:** Para cada átomo relacional $R(a_1, a_2, \dots, a_m)$:
   - Verifica que la aridad $m$ coincida con el grado de la tabla $R$.
   - Si $a_i$ es el comodín `_`, acepta cualquier valor sin crear ligadura.
   - Si $a_i$ es una constante literal (ej. `'BASES DE DATOS'` o `'AGOSTO'`), filtra las filas cuyo atributo $i$-ésimo coincida con la constante.
   - Si $a_i$ es una variable de dominio aún no ligada en el entorno actual, la vincula al valor de la celda; si ya estaba ligada por el mismo u otro átomo, exige igualdad de valores (ejecutando naturalmente un *Equi-Join* por variable compartida).

### 3.5 Motor SQL DML y SQL DDL (`src/engine/sqlEngine.ts`)

- **Consultas `SELECT` (DML):**
  - Soporta `SELECT [DISTINCT]`, alias `AS`, comodines `*` y `alias.*`.
  - Soporta `INNER JOIN`, `LEFT [OUTER] JOIN`, `RIGHT [OUTER] JOIN`, `FULL [OUTER] JOIN`, `CROSS JOIN` y `NATURAL JOIN`.
  - Soporta subconsultas correlacionadas/no correlacionadas en `WHERE col IN (SELECT ...)`, `WHERE col NOT IN (SELECT ...)`.
  - Soporta agrupamiento `GROUP BY`, funciones de agregación (`COUNT(*)`, `COUNT(DISTINCT col)`, `SUM`, `AVG`, `MIN`, `MAX`), filtrado de grupos `HAVING`, ordenamiento multicriterio `ORDER BY ... ASC|DESC`, paginación `LIMIT / OFFSET` y operaciones de conjuntos (`UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT`).
- **Mutaciones `INSERT`, `UPDATE`, `DELETE` (DML):**
  - Clonación inmutable del estado de las tablas (`cloneTables`), coerción de tipos según el esquema de cada columna y validación de unicidad de `PRIMARY KEY`.
- **Definición de Esquemas `CREATE`, `ALTER`, `DROP`, `TRUNCATE` (DDL):**
  - Modifica en vivo el catálogo de relaciones en memoria y refleja los cambios inmediatamente en el explorador lateral de tablas de SetQuery.

---

## 4. Esquemas Relacionales Oficiales (UNRC Bases de Datos 3384)

El sistema incorpora **todas las tablas y relaciones oficiales** de las actividades prácticas de la Universidad Nacional de Río Cuarto (Facultad de Ciencias Exactas, Físico-Químicas y Naturales, Departamento de Computación, Asignatura: Bases de Datos 3384), pobladas con datos ficticios diseñados con precisión para satisfacer los requerimientos de las consignas:

### 4.1 Práctico Nº 2 (7 Presets)
1. **P2 Ej 1: Control de Stock:** `Articulo` (#art, descripción, precio, cantidad, Stock_Min, Stock_Max, Mes_Ult_Movim, Fecha_Vto).
2. **P2 Ej 2: Cursos y Alumnos:** `Curso`, `Alumno`, `Realiza`.
3. **P2 Ej 4: Producción Automotriz:** `auto`, `color`, `produccion`.
4. **P2 Ej 5: Turismo y Complejos:** `complejos`, `turistas`, `reservas`.
5. **P2 Ej 6: Programadores y Lenguajes:** `Programador`, `Lenguaje`, `Programa`.
6. **P2 Ej 7: Vuelos y Conexiones:** `Vuelo` (#vuelo, origen, destino, h_salida, h_llegada).
7. **P2 Ej 8: Hotel y Habitaciones:** `tipo`, `cliente`, `habitaciones`, `reserva`.

### 4.2 Práctico Nº 2 Complementaria (13 Presets)
1. **P2C Ej 1: Deportes y Competidores:** `competidor`, `deporte`, `competencia`, `medalla`.
2. **P2C Ej 2: Clubes y Competencias:** `Competencia_Club`, `Club`, `Participacion_Club`.
3. **P2C Ej 3: Bodegas y Vinos:** `tipo_uva`, `bodega`, `vinos`, `produccion_vino`.
4. **P2C Ej 4: Clínica Veterinaria:** `Mascota`, `Veterinario`, `Medicamento`, `Consulta`, `Suministra`.
5. **P2C Ej 5: Boletas de Servicios:** `proveedor`, `cliente_servicio`, `boleta_servicio`, `pago`.
6. **P2C Ej 6: Máquinas e Importaciones:** `paises`, `maquinas`, `importaciones`.
7. **P2C Ej 7: Relojes y Pilas:** `pilas`, `marcas`, `relojes`.
8. **P2C Ej 8: Reparación de PCs:** `pcs`, `tipo_reparacion`, `reparaciones`.
9. **P2C Ej 9: Lámparas y Automóviles:** `Lampara`, `Automovil`, `Lampara_Utilizada`, `Comercio`, `Vende`.
10. **P2C Ej 10: Emergencias y Ambulancias:** `Afiliado`, `Ambulancia`, `Personal`, `Medico`, `Turno`, `Prestacion`.
11. **P2C Ej 11: Tránsito e Infracciones:** `Vehiculo`, `Propietario`, `Infraccion`, `Multa`, `Persona_Transito`.
12. **P2C Ej 12: Salud, Vacunas y Municipios:** `municipios`, `vacunas`, `personas_salud`, `contagios`, `vacunados`.
13. **P2C Ej 13: Seguridad y Delitos:** `delitos`, `personas_seguridad`, `denuncias`.

### 4.3 Práctico Nº 3 – SQL Primera Parte (2 Presets)
1. **P3 Ej 1: Facturación y Clientes:** `Cliente_Facturacion`, `Producto_Facturacion`, `Factura`, `ItemFactura`.
2. **P3 Ej 3: Alumnos y Talleres:** `Alumno_Taller`, `Taller`, `Realiza_Taller`.

---

## 5. Especificación del Formato de Exportación `.mkd` (`src/utils/mkdExporter.ts`)

Los archivos `.mkd` generados por SetQuery son documentos Markdown autodescriptivos que contienen:

1. **Cabecera de Metadatos:** Sistema, esquema utilizado, paradigma evaluado, marca de tiempo y latencia en milisegundos.
2. **Expresión Original:** Bloque de código con la expresión exacta evaluada.
3. **Traducciones Equivalentes:** Expresiones equivalentes en RA, TRC, DRC y SQL.
4. **Relación Resultante:** Tabla Markdown con todas las columnas y tuplas obtenidas.
5. **Traza Paso a Paso:** Secuencia numerada de las operaciones intermedias ejecutadas.
6. **Resumen del Esquema Relacional:** Catálogo de tablas y atributos activos durante la sesión.
