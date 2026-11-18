# Documentación Técnica y Arquitectura de Ingeniería — ChameleonSQL (SetQuery)

## 1. Visión General del Sistema

**ChameleonSQL** es un sistema integral de evaluación relacional en memoria (*Client-Side Relational Evaluation Engine*) cuya interfaz de laboratorio interactivo lleva por nombre **SetQuery**. Su propósito es proporcionar un entorno de experimentación libre, transparente y de código abierto (*Open Source*, Licencia MIT), sin autenticación requerida (*Zero-Auth Sandbox*), donde estudiantes, docentes y desarrolladores puedan escribir, ejecutar, comparar y verificar consultas sobre los cinco formalismos cardinales de bases de datos relacionales:

1. **Álgebra Relacional (`RA`)**
2. **Cálculo Relacional de Tuplas (`TRC`)**
3. **Cálculo Relacional de Dominios (`DRC`)**
4. **SQL DML (`Data Manipulation Language`)**
5. **SQL DDL (`Data Definition Language`)**

ChameleonSQL adopta una interfaz minimalista de alta usabilidad con una estética refinada:
- **Modo Oscuro (*Pure Black*):** Fondo negro puro (`#000000`) sin tonalidades azuladas ni violetas, garantizando nitidez absoluta y máxima eficiencia energética.
- **Modo Claro:** Fondo neutro con controles, acentos y botones interactivos en verde camaleón esmeralda (`#10b981` / `emerald-600`).
- **Isotipo Oficial:** Camaleón estilizado perched sobre un tambor/cilindro clásico de base de datos relacional de tres niveles, con espiral caudal y pupila esmeralda.
- **Sintaxis de Operadores Limpia:** Sin necesidad de guiones bajos (`_`), admitiendo `σ(condición)(R)`, `π(columnas)(R)`, `ρ(Nuevo)(R)`, `R ⋈ S` y `R ⋈(condición) S`, manteniendo compatibilidad con notaciones en llaves y corchetes.

---

## 2. Arquitectura del Motor Relacional (`src/engine/`)

El flujo de procesamiento sigue una arquitectura modular de intérprete y analizador sintáctico descendente recursivo (*Recursive Descent Parser*) sin dependencias externas:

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

Implementa un analizador sintáctico descendente recursivo (*Recursive Descent Parser*) que procesa tanto la notación limpia moderna como las variantes bibliográficas tradicionales:

1. **Operadores Unarios Limpios:**
   - **Selección ($\sigma(p)(R)$ o $\sigma_p(R)$):** Filtra tuplas según el predicado booleano $p$.
   - **Proyección ($\pi(L)(R)$ o $\pi_L(R)$):** Extrae los atributos o expresiones indicadas en $L$ y deduplica tuplas para respetar la semántica de conjuntos.
   - **Renombramiento ($\rho(S)(R)$ o $\rho(S(B_1,\dots,B_n))(R)$):** Renombra la relación o sus atributos.
2. **Operadores Binarios de Combinación:**
   - **Reunión Natural ($R \bowtie S$):** Detecta automáticamente la intersección de atributos comunes $\text{Attr}(R) \cap \text{Attr}(S)$ e iguala sus valores.
   - **Reunión Theta ($R \bowtie(p) S$ o $R \bowtie_p S$):** Aplica producto cartesiano y evalúa el predicado de unión $p$.
   - **Reuniones Externas ($R ⟕ S$, $R ⟖ S$, $R ⟗ S$):** Preservan tuplas sin emparejar asignando `NULL` en atributos faltantes.
3. **Operadores de Conjunto Clásicos:**
   - Unión ($R \cup S$), Diferencia ($R - S$), Intersección ($R \cap S$), Producto Cartesiano ($R \times S$) y División Relacional ($R \div S$).

### 3.3 Motor de Cálculo Relacional de Tuplas (`src/engine/tupleCalculus.ts`)

Evalúa expresiones declarativas seguras de la forma:
$$\{ t_1.A_1, \dots, t_k.A_m \mid P(t_1, \dots, t_k) \}$$

- Identifica los átomos de pertenencia `Relacion(t)` o `t ∈ Relacion` en la conjunción principal para acotar las variables libres.
- Evalúa cuantificadores existenciales ($\exists v \, (\text{Rel}(v) \land F(v))$) mediante `rows.some(...)` y universales ($\forall v \, (\text{Rel}(v) \to F(v))$) mediante `rows.every(...)`.

### 3.4 Motor de Cálculo Relacional de Dominios (`src/engine/domainCalculus.ts`)

Evalúa expresiones posicionales de la forma:
$$\{ \langle x_1, x_2, \dots, x_n \rangle \mid P(x_1, x_2, \dots, x_n) \}$$

- Desempaqueta variables cuantificadas ($\exists c_1, c_2$).
- Aplica unificación posicional de constantes, variables ligadas y comodines `_` sobre las relaciones referenciadas.

### 3.5 Motor SQL DML y SQL DDL (`src/engine/sqlEngine.ts`)

- **Consultas `SELECT` (DML):**
  - Soporta `SELECT [DISTINCT]`, alias `AS`, comodines `*` y `alias.*`.
  - Soporta `INNER JOIN`, `LEFT [OUTER] JOIN`, `RIGHT [OUTER] JOIN`, `FULL [OUTER] JOIN`, `CROSS JOIN` y `NATURAL JOIN`.
  - Subconsultas en cláusula `WHERE col [NOT] IN (SELECT ...)`.
  - Cláusulas `GROUP BY`, agregaciones (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`), `HAVING`, `ORDER BY`, `LIMIT / OFFSET` y operaciones de conjuntos (`UNION`, `INTERSECT`, `EXCEPT`).
- **Mutaciones DML e Instrucciones DDL:**
  - `INSERT INTO`, `UPDATE`, `DELETE FROM` sobre estado inmutable.
  - `CREATE TABLE`, `ALTER TABLE (ADD / DROP / RENAME COLUMN)`, `DROP TABLE`, `TRUNCATE TABLE`.

---

## 4. Esquemas Relacionales Oficiales (UNRC Bases de Datos 3384)

El sistema incorpora las 22 bases de datos de las guías prácticas oficiales de la Universidad Nacional de Río Cuarto:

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

Los archivos `.mkd` descargables son documentos estructurados en Markdown estándar que contienen:
1. **Encabezado y Metadatos:** Identificación de ChameleonSQL, esquema activo, lenguaje evaluado, fecha y latencia.
2. **Código Fuente de la Consulta:** Bloque con la expresión analizada.
3. **Traducciones Equivalentes:** Expresiones formales según Codd en RA, TRC, DRC y SQL.
4. **Relación Resultante:** Tabla formateada en Markdown con columnas, tipos y tuplas.
5. **Traza Paso a Paso:** Desglose secuencial de cada paso de evaluación intermedia con sus respectivas cardinalidades.
6. **Catálogo de Tablas del Esquema:** Resumen de las relaciones y columnas activas.
