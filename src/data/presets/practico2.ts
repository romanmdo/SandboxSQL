import type { DatabasePreset } from '../../types/database.ts';

export const PRACTICO2_PRESETS: DatabasePreset[] = [
  // Ejercicio 1: Stock de Almacén
  {
    id: 'p2_ej1_stock',
    name: 'P2 Ej 1: Control de Stock',
    category: 'Práctico Nº 2',
    badge: 'P2 Ej 1 · 1 Tabla',
    description:
      'Control de stock de un almacén comercial con artículos, cantidades, umbrales de reposición, fecha de vencimiento y último mes de movimiento (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Articulo',
        description: 'Catálogo de artículos en stock con niveles mínimo y máximo de reposición y fecha de caducidad.',
        columns: [
          { name: 'nro_art', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número identificador del artículo (#art)' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Descripción o denominación del producto' },
          { name: 'precio', type: 'DECIMAL', nullable: false, description: 'Precio unitario en pesos' },
          { name: 'cantidad', type: 'INTEGER', nullable: false, description: 'Existencia actual en el depósito' },
          { name: 'Stock_Min', type: 'INTEGER', nullable: false, description: 'Punto de pedido mínimo para reposición' },
          { name: 'Stock_Max', type: 'INTEGER', nullable: false, description: 'Capacidad máxima de almacenamiento' },
          { name: 'Mes_Ult_Movim', type: 'VARCHAR', nullable: false, description: 'Mes del último movimiento registrado' },
          { name: 'Fecha_Vto', type: 'DATE', nullable: false, description: 'Fecha de caducidad o vencimiento' },
        ],
        rows: [
          { nro_art: 101, descripcion: 'Aceite de Girasol 1.5L', precio: 2800.0, cantidad: 12, Stock_Min: 20, Stock_Max: 100, Mes_Ult_Movim: 'AGOSTO', Fecha_Vto: '2026-11-15' },
          { nro_art: 102, descripcion: 'Harina de Trigo 000 1kg', precio: 1100.0, cantidad: 50, Stock_Min: 15, Stock_Max: 120, Mes_Ult_Movim: 'JUNIO', Fecha_Vto: '2026-04-10' },
          { nro_art: 103, descripcion: 'Arroz Largo Fino 1kg', precio: 1950.0, cantidad: 8, Stock_Min: 25, Stock_Max: 80, Mes_Ult_Movim: 'AGOSTO', Fecha_Vto: '2026-12-30' },
          { nro_art: 104, descripcion: 'Leche Entera UAT 1L', precio: 1400.0, cantidad: 45, Stock_Min: 30, Stock_Max: 150, Mes_Ult_Movim: 'MAYO', Fecha_Vto: '2026-05-20' },
          { nro_art: 105, descripcion: 'Fideos Secos Tallarín 500g', precio: 1300.0, cantidad: 5, Stock_Min: 10, Stock_Max: 60, Mes_Ult_Movim: 'JULIO', Fecha_Vto: '2026-03-01' },
          { nro_art: 106, descripcion: 'Azúcar Blanca Común 1kg', precio: 1250.0, cantidad: 70, Stock_Min: 20, Stock_Max: 100, Mes_Ult_Movim: 'AGOSTO', Fecha_Vto: '2027-02-18' },
          { nro_art: 107, descripcion: 'Café Molido Torrado 500g', precio: 4900.0, cantidad: 14, Stock_Min: 15, Stock_Max: 50, Mes_Ult_Movim: 'JUNIO', Fecha_Vto: '2026-08-25' },
          { nro_art: 108, descripcion: 'Yerba Mate Suave 1kg', precio: 3600.0, cantidad: 22, Stock_Min: 18, Stock_Max: 90, Mes_Ult_Movim: 'ABRIL', Fecha_Vto: '2027-01-05' },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2e1_a',
        title: 'Inciso a) Artículos con último movimiento en AGOSTO',
        language: 'RA',
        query: "σ_{Mes_Ult_Movim = 'AGOSTO'}(Articulo)",
        description: 'Selecciona las tuplas cuyo mes de último movimiento corresponde exactamente a AGOSTO.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e1_b',
        title: 'Inciso b) Artículos que NO tuvieron último movimiento en JUNIO',
        language: 'RA',
        query: "σ_{Mes_Ult_Movim != 'JUNIO'}(Articulo)",
        description: 'Selecciona artículos con movimiento en meses distintos a JUNIO.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e1_c',
        title: 'Inciso c) Artículos a reponer (cantidad ≤ Stock_Min)',
        language: 'RA',
        query: 'σ_{cantidad <= Stock_Min}(Articulo)',
        description: 'Filtra aquellos productos cuya existencia actual ha alcanzado o caído por debajo del umbral mínimo.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e1_d',
        title: 'Inciso d) Artículos vencidos a junio de 2026',
        language: 'RA',
        query: "σ_{Fecha_Vto < '2026-06-01'}(Articulo)",
        description: 'Compara la fecha de vencimiento respecto al 1 de junio de 2026.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e1_sql_c',
        title: 'SQL: Listado ordenado de artículos a reponer',
        language: 'SQL_DML',
        query: 'SELECT nro_art, descripcion, cantidad, Stock_Min, (Stock_Max - cantidad) AS unidades_a_pedir FROM Articulo WHERE cantidad <= Stock_Min ORDER BY cantidad ASC;',
        description: 'Consulta SQL que calcula la brecha de reposición y ordena por urgencia.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e1_trc_a',
        title: 'TRC: Artículos con movimiento en AGOSTO',
        language: 'TRC',
        query: "{t | Articulo(t) ∧ t.Mes_Ult_Movim = 'AGOSTO'}",
        description: 'Cálculo Relacional de Tuplas para el inciso a).',
        difficulty: 'Básico',
      },
    ],
  },

  // Ejercicio 2: Cursos y Alumnos
  {
    id: 'p2_ej2_cursos',
    name: 'P2 Ej 2: Cursos y Alumnos',
    category: 'Práctico Nº 2',
    badge: 'P2 Ej 2 · 3 Tablas',
    description:
      'Gestión académica con cursos, cupos máximos, alumnos y actas de calificaciones de materias realizadas (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Curso',
        description: 'Oferta de cursos con límite máximo de cupo de matriculación.',
        columns: [
          { name: 'Nombre_Curso', type: 'VARCHAR', primaryKey: true, nullable: false, description: 'Nombre único de la asignatura' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Resumen temático del curso' },
          { name: 'Cantidad_Maxima_Alumnos', type: 'INTEGER', nullable: false, description: 'Cupo máximo de matriculados' },
        ],
        rows: [
          { Nombre_Curso: 'BASES DE DATOS', descripcion: 'Modelos relacionales, SQL, álgebra y cálculo relacional', Cantidad_Maxima_Alumnos: 25 },
          { Nombre_Curso: 'ALGORITMOS II', descripcion: 'Estructuras de datos avanzadas y complejidad temporal', Cantidad_Maxima_Alumnos: 25 },
          { Nombre_Curso: 'REDES DE DATOS', descripcion: 'Protocolos TCP/IP, enrutamiento y seguridad de redes', Cantidad_Maxima_Alumnos: 40 },
          { Nombre_Curso: 'SISTEMAS OPERATIVOS', descripcion: 'Concurrencia, planificación de CPU y gestión de memoria', Cantidad_Maxima_Alumnos: 30 },
        ],
      },
      {
        name: 'Alumno',
        description: 'Padrón de estudiantes registrados.',
        columns: [
          { name: 'dni', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Documento Nacional de Identidad' },
          { name: 'Nombre_y_Apellido', type: 'VARCHAR', nullable: false, description: 'Nombre y apellido del alumno' },
          { name: 'direccion', type: 'VARCHAR', nullable: false, description: 'Domicilio de residencia' },
        ],
        rows: [
          { dni: 42100200, Nombre_y_Apellido: 'Mateo Rossi', direccion: 'Constitución 450, Río Cuarto' },
          { dni: 43250310, Nombre_y_Apellido: 'Lucía Benítez', direccion: 'Alvear 1280, Río Cuarto' },
          { dni: 41890450, Nombre_y_Apellido: 'Joaquín Gómez', direccion: 'Sobremonte 890, Río Cuarto' },
          { dni: 44120980, Nombre_y_Apellido: 'Valentina Morales', direccion: 'San Martín 320, Holmberg' },
          { dni: 42980112, Nombre_y_Apellido: 'Ignacio Silva', direccion: 'Bv. Roca 610, Río Cuarto' },
        ],
      },
      {
        name: 'Realiza',
        description: 'Inscripción y calificación obtenida por el alumno en cada curso.',
        columns: [
          { name: 'Nombre_Curso', type: 'VARCHAR', nullable: false, references: { table: 'Curso', column: 'Nombre_Curso' }, description: 'Clave foránea a Curso' },
          { name: 'dni', type: 'INTEGER', nullable: false, references: { table: 'Alumno', column: 'dni' }, description: 'Clave foránea a Alumno' },
          { name: 'nota', type: 'DECIMAL', nullable: false, description: 'Calificación final obtenida (1 a 10)' },
        ],
        rows: [
          { Nombre_Curso: 'BASES DE DATOS', dni: 42100200, nota: 9.5 },
          { Nombre_Curso: 'BASES DE DATOS', dni: 43250310, nota: 8.0 },
          { Nombre_Curso: 'BASES DE DATOS', dni: 44120980, nota: 10.0 },
          { Nombre_Curso: 'ALGORITMOS II', dni: 42100200, nota: 7.5 },
          { Nombre_Curso: 'ALGORITMOS II', dni: 41890450, nota: 8.5 },
          { Nombre_Curso: 'REDES DE DATOS', dni: 43250310, nota: 9.0 },
          { Nombre_Curso: 'SISTEMAS OPERATIVOS', dni: 42980112, nota: 6.5 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2e2_a',
        title: 'Inciso a) DNI de alumnos de "BASES DE DATOS"',
        language: 'RA',
        query: "π_{dni}(σ_{Nombre_Curso = 'BASES DE DATOS'}(Realiza))",
        description: 'Proyecta el documento de quienes están matriculados en la materia Bases de Datos.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e2_b',
        title: 'Inciso b) Nombre y nota en cursos con cupo máximo = 25',
        language: 'RA',
        query: 'π_{Nombre_y_Apellido, nota}(σ_{Cantidad_Maxima_Alumnos = 25}(Curso ⋈ Realiza ⋈ Alumno))',
        description: 'Realiza el producto natural entre las 3 tablas, filtra por cupo de 25 y proyecta nombre y calificación.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e2_trc_a',
        title: 'TRC: Inciso a) DNI de alumnos en Bases de Datos',
        language: 'TRC',
        query: "{ t.dni | Realiza(t) ∧ t.Nombre_Curso = 'BASES DE DATOS' }",
        description: 'Cálculo de tuplas vinculando la variable libre a la relación Realiza.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e2_drc_a',
        title: 'DRC: Inciso a) DNI de alumnos en Bases de Datos',
        language: 'DRC',
        query: "{<dni> | ∃c, n (Realiza(c, dni, n) ∧ c = 'BASES DE DATOS')}",
        description: 'Cálculo de dominios ligando la variable posicional del curso a la constante.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e2_sql_b',
        title: 'SQL: Alumnos y notas en cursos con cupo = 25',
        language: 'SQL_DML',
        query: 'SELECT a.Nombre_y_Apellido, c.Nombre_Curso, r.nota FROM Alumno a JOIN Realiza r ON a.dni = r.dni JOIN Curso c ON r.Nombre_Curso = c.Nombre_Curso WHERE c.Cantidad_Maxima_Alumnos = 25 ORDER BY r.nota DESC;',
        description: 'Inner Join entre Alumno, Realiza y Curso filtrando por cupo 25.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 4: Producción Automotriz
  {
    id: 'p2_ej4_autos',
    name: 'P2 Ej 4: Producción Automotriz',
    category: 'Práctico Nº 2',
    badge: 'P2 Ej 4 · 3 Tablas',
    description:
      'Control industrial de modelos de automóviles, cartas de colores y registros mensuales de fabricación por año (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'auto',
        description: 'Catálogo de modelos de vehículos fabricados.',
        columns: [
          { name: 'cod_auto', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código único del automóvil' },
          { name: 'nombre_auto', type: 'VARCHAR', nullable: false, description: 'Nombre comercial del modelo' },
        ],
        rows: [
          { cod_auto: 1, nombre_auto: 'Cronos Drive' },
          { cod_auto: 2, nombre_auto: 'Peugeot 208 Active' },
          { cod_auto: 3, nombre_auto: 'Toyota Hilux SRX' },
          { cod_auto: 4, nombre_auto: 'Volkswagen Taos' },
        ],
      },
      {
        name: 'color',
        description: 'Colores disponibles en la línea de montaje.',
        columns: [
          { name: 'cod_color', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código único del color' },
          { name: 'nombre_color', type: 'VARCHAR', nullable: false, description: 'Denominación del acabado' },
        ],
        rows: [
          { cod_color: 10, nombre_color: 'Blanco Banchisa' },
          { cod_color: 20, nombre_color: 'Gris Silverstone' },
          { cod_color: 30, nombre_color: 'Rojo Montecarlo' },
        ],
      },
      {
        name: 'produccion',
        description: 'Historial de producción mensual por modelo, color y año.',
        columns: [
          { name: 'mes_produccion', type: 'VARCHAR', nullable: false, description: 'Mes de fabricación' },
          { name: 'año_produccion', type: 'INTEGER', nullable: false, description: 'Año de fabricación' },
          { name: 'cod_auto', type: 'INTEGER', nullable: false, references: { table: 'auto', column: 'cod_auto' }, description: 'FK a auto' },
          { name: 'cod_color', type: 'INTEGER', nullable: false, references: { table: 'color', column: 'cod_color' }, description: 'FK a color' },
        ],
        rows: [
          // Auto 1 (Cronos): producido en 2025 y 2026 en todos los colores
          { mes_produccion: 'JULIO', año_produccion: 2026, cod_auto: 1, cod_color: 10 },
          { mes_produccion: 'JULIO', año_produccion: 2026, cod_auto: 1, cod_color: 20 },
          { mes_produccion: 'JULIO', año_produccion: 2026, cod_auto: 1, cod_color: 30 },
          { mes_produccion: 'MARZO', año_produccion: 2025, cod_auto: 1, cod_color: 10 },
          { mes_produccion: 'NOVIEMBRE', año_produccion: 2025, cod_auto: 1, cod_color: 20 },
          { mes_produccion: 'DICIEMBRE', año_produccion: 2025, cod_auto: 1, cod_color: 30 },
          // Auto 2 (Peugeot 208): producción en julio 2026 solo color 10
          { mes_produccion: 'JULIO', año_produccion: 2026, cod_auto: 2, cod_color: 10 },
          { mes_produccion: 'AGOSTO', año_produccion: 2025, cod_auto: 2, cod_color: 20 },
          // Auto 3 (Hilux): solo en 2025
          { mes_produccion: 'ABRIL', año_produccion: 2025, cod_auto: 3, cod_color: 20 },
          // Auto 4 (Taos): producido en 2026 pero en mayo
          { mes_produccion: 'MAYO', año_produccion: 2026, cod_auto: 4, cod_color: 10 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2e4_a',
        title: 'Inciso a) Autos producidos en JULIO de 2026 (operadores básicos)',
        language: 'RA',
        query: "π_{cod_auto, nombre_auto}(σ_{mes_produccion = 'JULIO' ∧ año_produccion = 2026}(produccion ⋈ auto))",
        description: 'Join natural entre auto y produccion, filtrado por julio de 2026 y proyección final.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e4_e_trc',
        title: 'Inciso e) Resolver inciso a) con Cálculo Relacional de Tuplas',
        language: 'TRC',
        query: "{ a.cod_auto, a.nombre_auto | auto(a) ∧ ∃p (produccion(p) ∧ p.cod_auto = a.cod_auto ∧ p.mes_produccion = 'JULIO' ∧ p.año_produccion = 2026) }",
        description: 'Especificación del inciso a) en TRC ligando la variable libre a auto y cuantificando sobre producción.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e4_c',
        title: 'Inciso c) Autos que tuvieron producción en TODOS los años',
        language: 'RA',
        query: 'π_{cod_auto, nombre_auto}(auto) - π_{cod_auto, nombre_auto}((π_{cod_auto}(auto) × π_{año_produccion}(produccion) - π_{cod_auto, año_produccion}(produccion)) ⋈ auto)',
        description: 'División relacional expresada mediante operadores algebraicos fundamentales.',
        difficulty: 'Avanzado',
      },
      {
        id: 'p2e4_sql_d',
        title: 'SQL: Colores con más de un modelo fabricado',
        language: 'SQL_DML',
        query: 'SELECT c.cod_color, c.nombre_color, COUNT(DISTINCT p.cod_auto) AS total_autos FROM color c JOIN produccion p ON c.cod_color = p.cod_color GROUP BY c.cod_color, c.nombre_color HAVING COUNT(DISTINCT p.cod_auto) > 1;',
        description: 'Agrupamiento con HAVING para identificar colores compartidos por múltiples modelos.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 5: Turismo y Complejos
  {
    id: 'p2_ej5_turismo',
    name: 'P2 Ej 5: Turismo y Complejos',
    category: 'Práctico Nº 2',
    badge: 'P2 Ej 5 · 3 Tablas',
    description:
      'Sistema de reservas turísticas en complejos vacacionales de las sierras con turistas, alojamientos y fechas (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'complejos',
        description: 'Complejos turísticos y cabañas disponibles.',
        columns: [
          { name: 'cod_complejo', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código único del complejo' },
          { name: 'nombre_complejo', type: 'VARCHAR', nullable: false, description: 'Nombre comercial del complejo turístico' },
        ],
        rows: [
          { cod_complejo: 1, nombre_complejo: 'Cabañas Las Rosas (Merlo)' },
          { cod_complejo: 2, nombre_complejo: 'Solar del Río (Alpa Corral)' },
          { cod_complejo: 3, nombre_complejo: 'Sierras Azules (La Cumbrecita)' },
        ],
      },
      {
        name: 'turistas',
        description: 'Registro de turistas y pasajeros.',
        columns: [
          { name: 'dni', type: 'INTEGER', primaryKey: true, nullable: false, description: 'DNI del turista' },
          { name: 'nombre_persona', type: 'VARCHAR', nullable: false, description: 'Nombre completo del pasajero' },
        ],
        rows: [
          { dni: 30111222, nombre_persona: 'Mariana Acosta' },
          { dni: 35444555, nombre_persona: 'Gabriel Varela' },
          { dni: 28999000, nombre_persona: 'Claudia Bustos' },
          { dni: 38777888, nombre_persona: 'Nicolás Ferrero' },
        ],
      },
      {
        name: 'reservas',
        description: 'Historial de reservas realizadas.',
        columns: [
          { name: 'fecha_reserva', type: 'DATE', nullable: false, description: 'Fecha en que se efectuó la reserva' },
          { name: 'dni', type: 'INTEGER', nullable: false, references: { table: 'turistas', column: 'dni' }, description: 'FK a turistas' },
          { name: 'cod_complejo', type: 'INTEGER', nullable: false, references: { table: 'complejos', column: 'cod_complejo' }, description: 'FK a complejos' },
        ],
        rows: [
          // Mariana reservó en todos los complejos en 2026
          { fecha_reserva: '2026-01-15', dni: 30111222, cod_complejo: 1 },
          { fecha_reserva: '2026-03-20', dni: 30111222, cod_complejo: 2 },
          { fecha_reserva: '2026-07-10', dni: 30111222, cod_complejo: 3 },
          // Gabriel reservó en 2026 en complejo 1 y en 2 fechas distintas
          { fecha_reserva: '2026-02-14', dni: 35444555, cod_complejo: 1 },
          { fecha_reserva: '2026-06-21', dni: 35444555, cod_complejo: 1 },
          // Claudia reservó en 2025 en complejo 1
          { fecha_reserva: '2025-11-05', dni: 28999000, cod_complejo: 1 },
          // Nicolás no tiene reservas
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2e5_a',
        title: 'Inciso a) Turistas con reservas en el año 2026',
        language: 'RA',
        query: "π_{dni, nombre_persona}(σ_{fecha_reserva >= '2026-01-01' ∧ fecha_reserva <= '2026-12-31'}(reservas ⋈ turistas))",
        description: 'Devuelve DNI y nombre de pasajeros que registraron reservas durante 2026.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e5_c',
        title: 'Inciso c) Complejos que NO tuvieron reservas en 2025',
        language: 'RA',
        query: "π_{cod_complejo, nombre_complejo}(complejos) - π_{cod_complejo, nombre_complejo}(σ_{fecha_reserva >= '2025-01-01' ∧ fecha_reserva <= '2025-12-31'}(reservas ⋈ complejos))",
        description: 'Diferencia de conjuntos entre todos los complejos y aquellos con reservas en 2025.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e5_b',
        title: 'Inciso b) Turistas con reservas en TODOS los complejos',
        language: 'RA',
        query: 'π_{dni, nombre_persona}(turistas) - π_{dni, nombre_persona}((π_{dni}(turistas) × π_{cod_complejo}(complejos) - π_{dni, cod_complejo}(reservas)) ⋈ turistas)',
        description: 'División relacional: turistas que visitaron la totalidad de la oferta hotelera.',
        difficulty: 'Avanzado',
      },
      {
        id: 'p2e5_sql_d',
        title: 'SQL: Turistas con reservas en distintas fechas',
        language: 'SQL_DML',
        query: 'SELECT t.dni, t.nombre_persona, COUNT(DISTINCT r.fecha_reserva) AS total_fechas FROM turistas t JOIN reservas r ON t.dni = r.dni GROUP BY t.dni, t.nombre_persona HAVING COUNT(DISTINCT r.fecha_reserva) > 1;',
        description: 'Agrupamiento SQL con conteo de fechas distintas.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 6: Programadores y Lenguajes
  {
    id: 'p2_ej6_programadores',
    name: 'P2 Ej 6: Programadores y Lenguajes',
    category: 'Práctico Nº 2',
    badge: 'P2 Ej 6 · 3 Tablas',
    description:
      'Habilidades de desarrollo de software: programadores, lenguajes de programación conocidos y fechas de aprendizaje (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Programador',
        description: 'Padrón de ingenieros de software y programadores.',
        columns: [
          { name: 'dni_prog', type: 'INTEGER', primaryKey: true, nullable: false, description: 'DNI del programador' },
          { name: 'nombre_prog', type: 'VARCHAR', nullable: false, description: 'Nombre del programador' },
        ],
        rows: [
          { dni_prog: 33001001, nombre_prog: 'Esteban Quilodrán' },
          { dni_prog: 36222333, nombre_prog: 'Florencia Zabala' },
          { dni_prog: 40555666, nombre_prog: 'Martín Barbero' },
          { dni_prog: 41999888, nombre_prog: 'Lucía Santillán' },
        ],
      },
      {
        name: 'Lenguaje',
        description: 'Catálogo de lenguajes de programación y extensión de archivos fuente.',
        columns: [
          { name: 'cod_leng', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código identificador del lenguaje' },
          { name: 'nom_leng', type: 'VARCHAR', nullable: false, description: 'Nombre comercial del lenguaje' },
          { name: 'extension_fuente', type: 'VARCHAR', nullable: false, description: 'Extensión habitual de archivo' },
        ],
        rows: [
          { cod_leng: 1, nom_leng: 'Python', extension_fuente: '.py' },
          { cod_leng: 2, nom_leng: 'TypeScript', extension_fuente: '.ts' },
          { cod_leng: 3, nom_leng: 'Rust', extension_fuente: '.rs' },
          { cod_leng: 4, nom_leng: 'Haskell', extension_fuente: '.hs' },
        ],
      },
      {
        name: 'Programa',
        description: 'Relación de lenguajes dominados por cada programador con fecha de aprendizaje.',
        columns: [
          { name: 'dni_prog', type: 'INTEGER', nullable: false, references: { table: 'Programador', column: 'dni_prog' }, description: 'FK a Programador' },
          { name: 'cod_leng', type: 'INTEGER', nullable: false, references: { table: 'Lenguaje', column: 'cod_leng' }, description: 'FK a Lenguaje' },
          { name: 'fecha_que_aprendio', type: 'DATE', nullable: false, description: 'Fecha de certificación o aprendizaje' },
        ],
        rows: [
          // Esteban aprendió Python en 2025 y TypeScript en 2024
          { dni_prog: 33001001, cod_leng: 1, fecha_que_aprendio: '2025-04-12' },
          { dni_prog: 33001001, cod_leng: 2, fecha_que_aprendio: '2024-09-01' },
          // Florencia sabe Python, TypeScript y Rust (aprendió Rust en 2025)
          { dni_prog: 36222333, cod_leng: 1, fecha_que_aprendio: '2023-03-15' },
          { dni_prog: 36222333, cod_leng: 2, fecha_que_aprendio: '2024-01-20' },
          { dni_prog: 36222333, cod_leng: 3, fecha_que_aprendio: '2025-10-30' },
          // Martín solo aprendió Python en 2026
          { dni_prog: 40555666, cod_leng: 1, fecha_que_aprendio: '2026-02-18' },
          // Lucía no tiene lenguajes registrados aún; Haskell (cod 4) nadie lo sabe
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2e6_a',
        title: 'Inciso a) Programadores que aprendieron un lenguaje en 2025',
        language: 'RA',
        query: "π_{dni_prog, nombre_prog}(σ_{fecha_que_aprendio >= '2025-01-01' ∧ fecha_que_aprendio <= '2025-12-31'}(Programa ⋈ Programador))",
        description: 'Filtra por rango de fechas de 2025 y proyecta los datos del programador.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e6_e_trc',
        title: 'Inciso e) TRC: Programadores que aprendieron un lenguaje en 2025',
        language: 'TRC',
        query: "{ pr.dni_prog, pr.nombre_prog | Programador(pr) ∧ ∃p (Programa(p) ∧ p.dni_prog = pr.dni_prog ∧ p.fecha_que_aprendio >= '2025-01-01' ∧ p.fecha_que_aprendio <= '2025-12-31') }",
        description: 'Cálculo Relacional de Tuplas para el inciso a) con cuantificación existencial.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e6_e_drc',
        title: 'Inciso e) DRC: Programadores que aprendieron un lenguaje en 2025',
        language: 'DRC',
        query: "{<dni, nombre> | ∃cod, f (Programador(dni, nombre) ∧ Programa(dni, cod, f) ∧ f >= '2025-01-01' ∧ f <= '2025-12-31')}",
        description: 'Cálculo Relacional de Dominios para el inciso a).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e6_d',
        title: 'Inciso d) Lenguajes que NO tienen programadores que lo sepan',
        language: 'RA',
        query: 'π_{cod_leng, nom_leng}(Lenguaje) - π_{cod_leng, nom_leng}(Programa ⋈ Lenguaje)',
        description: 'Diferencia de conjuntos para detectar tecnologías sin ningún desarrollador asignado (Haskell).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e6_sql_b',
        title: 'SQL: Programadores que saben dos o más lenguajes',
        language: 'SQL_DML',
        query: 'SELECT pr.dni_prog, pr.nombre_prog, COUNT(p.cod_leng) AS cantidad_lenguajes FROM Programador pr JOIN Programa p ON pr.dni_prog = p.dni_prog GROUP BY pr.dni_prog, pr.nombre_prog HAVING COUNT(p.cod_leng) >= 2;',
        description: 'Agrupamiento y condición HAVING count >= 2.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 7: Vuelos y Conexiones
  {
    id: 'p2_ej7_vuelos',
    name: 'P2 Ej 7: Vuelos y Conexiones',
    category: 'Práctico Nº 2',
    badge: 'P2 Ej 7 · 1 Tabla',
    description:
      'Red de vuelos aerocomerciales, itinerarios directos, conexiones y horarios de salida y llegada (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Vuelo',
        description: 'Itinerarios de vuelos regulares con orígenes, destinos y horarios.',
        columns: [
          { name: 'nro_vuelo', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de vuelo (#vuelo)' },
          { name: 'origen', type: 'VARCHAR', nullable: false, description: 'Ciudad o aeropuerto de origen' },
          { name: 'destino', type: 'VARCHAR', nullable: false, description: 'Ciudad o aeropuerto de destino' },
          { name: 'h_salida', type: 'VARCHAR', nullable: false, description: 'Hora de partida (HH:MM)' },
          { name: 'h_llegada', type: 'VARCHAR', nullable: false, description: 'Hora de arribo (HH:MM)' },
        ],
        rows: [
          { nro_vuelo: 2101, origen: 'RIO CUARTO', destino: 'BS. AS', h_salida: '07:30', h_llegada: '08:45' },
          { nro_vuelo: 2102, origen: 'RIO CUARTO', destino: 'CORDOBA', h_salida: '09:00', h_llegada: '09:40' },
          { nro_vuelo: 2103, origen: 'CORDOBA', destino: 'BS. AS', h_salida: '11:15', h_llegada: '12:30' },
          { nro_vuelo: 2104, origen: 'CORDOBA', destino: 'MENDOZA', h_salida: '13:00', h_llegada: '14:10' },
          { nro_vuelo: 2105, origen: 'MENDOZA', destino: 'BS. AS', h_salida: '16:00', h_llegada: '17:45' },
          { nro_vuelo: 2106, origen: 'BS. AS', destino: 'BARILOCHE', h_salida: '14:00', h_llegada: '16:20' },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2e7_directos',
        title: 'Inciso a) Vuelos directos de RIO CUARTO a BS. AS',
        language: 'RA',
        query: "σ_{origen = 'RIO CUARTO' ∧ destino = 'BS. AS'}(Vuelo)",
        description: 'Filtra las frecuencias directas entre Río Cuarto y Buenos Aires.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e7_escala',
        title: 'Inciso b) Vuelos con una conexión (Río Cuarto → Escala → Bs. As)',
        language: 'RA',
        query: "π_{v1_nro, origen, conexion, v2_nro, destino, h_salida, h_llegada}(ρ_{v1(v1_nro, origen, conexion, h_salida, h_llegada_1)}(σ_{origen = 'RIO CUARTO'}(Vuelo)) ⋈_{conexion = conex_orig ∧ h_llegada_1 < h_salida_2} ρ_{v2(v2_nro, conex_orig, destino, h_salida_2, h_llegada)}(σ_{destino = 'BS. AS'}(Vuelo)))",
        description: 'Autojoin para calcular conexiones con coherencia horaria entre vuelos.',
        difficulty: 'Avanzado',
      },
      {
        id: 'p2e7_sql_directos',
        title: 'SQL: Itinerarios directos de RIO CUARTO a BS. AS',
        language: 'SQL_DML',
        query: "SELECT nro_vuelo, origen, destino, h_salida, h_llegada FROM Vuelo WHERE origen = 'RIO CUARTO' AND destino = 'BS. AS';",
        description: 'Consulta directa simple en SQL.',
        difficulty: 'Básico',
      },
      {
        id: 'p2e7_trc',
        title: 'TRC: Vuelos directos de RIO CUARTO a BS. AS',
        language: 'TRC',
        query: "{t | Vuelo(t) ∧ t.origen = 'RIO CUARTO' ∧ t.destino = 'BS. AS'}",
        description: 'Fórmula en cálculo relacional de tuplas.',
        difficulty: 'Básico',
      },
    ],
  },

  // Ejercicio 8: Hotel y Habitaciones
  {
    id: 'p2_ej8_hotel',
    name: 'P2 Ej 8: Hotel y Habitaciones',
    category: 'Práctico Nº 2',
    badge: 'P2 Ej 8 · 4 Tablas',
    description:
      'Administración hotelera con categorías de habitaciones (Single, Doble Deluxe, Suite), huéspedes y reservas temporales (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'tipo',
        description: 'Tipologías de habitaciones y comodidades.',
        columns: [
          { name: 'cod_tipo', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del tipo' },
          { name: 'nombre_tipo', type: 'VARCHAR', nullable: false, description: 'Denominación (SINGLE, DOBLE, SUITE)' },
        ],
        rows: [
          { cod_tipo: 1, nombre_tipo: 'SINGLE' },
          { cod_tipo: 2, nombre_tipo: 'DOBLE' },
          { cod_tipo: 3, nombre_tipo: 'SUITE DE LUXE' },
        ],
      },
      {
        name: 'cliente',
        description: 'Huéspedes del hotel.',
        columns: [
          { name: 'cod_cliente', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código único de cliente' },
          { name: 'nombre_cliente', type: 'VARCHAR', nullable: false, description: 'Nombre completo del huésped' },
        ],
        rows: [
          { cod_cliente: 10, nombre_cliente: 'Alejandro Ceballos' },
          { cod_cliente: 20, nombre_cliente: 'Romina Gallardo' },
          { cod_cliente: 30, nombre_cliente: 'Esteban Lucero' },
        ],
      },
      {
        name: 'habitaciones',
        description: 'Inventario físico de habitaciones.',
        columns: [
          { name: 'cod_habitacion', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número identificador' },
          { name: 'nombre_habitacion', type: 'VARCHAR', nullable: false, description: 'Nombre o número de puerta' },
          { name: 'tipo_habitacion', type: 'INTEGER', nullable: false, references: { table: 'tipo', column: 'cod_tipo' }, description: 'FK a tipo' },
        ],
        rows: [
          { cod_habitacion: 101, nombre_habitacion: 'Habitación 101 Vista Jardín', tipo_habitacion: 1 },
          { cod_habitacion: 201, nombre_habitacion: 'Habitación 201 Balcón Superior', tipo_habitacion: 2 },
          { cod_habitacion: 301, nombre_habitacion: 'Suite Presidencial 301', tipo_habitacion: 3 },
        ],
      },
      {
        name: 'reserva',
        description: 'Historial de ocupación y reservas.',
        columns: [
          { name: 'fecha_reserva', type: 'DATE', nullable: false, description: 'Fecha de estadía' },
          { name: 'cod_hab_reserva', type: 'INTEGER', nullable: false, references: { table: 'habitaciones', column: 'cod_habitacion' }, description: 'FK a habitaciones' },
          { name: 'cliente_reserva', type: 'INTEGER', nullable: false, references: { table: 'cliente', column: 'cod_cliente' }, description: 'FK a cliente' },
        ],
        rows: [
          // La habitación 101 fue reservada en julio de 2026 por el cliente 10
          { fecha_reserva: '2026-07-05', cod_hab_reserva: 101, cliente_reserva: 10 },
          { fecha_reserva: '2026-07-15', cod_hab_reserva: 101, cliente_reserva: 20 },
          { fecha_reserva: '2026-07-22', cod_hab_reserva: 101, cliente_reserva: 30 },
          // Alejandro (cliente 10) tiene otra reserva en agosto
          { fecha_reserva: '2026-08-10', cod_hab_reserva: 201, cliente_reserva: 10 },
          // Romina (cliente 20) reservó también la 301
          { fecha_reserva: '2026-05-18', cod_hab_reserva: 301, cliente_reserva: 20 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2e8_a',
        title: 'Inciso a) Habitaciones reservadas durante JULIO de 2026',
        language: 'RA',
        query: "π_{cod_habitacion, nombre_habitacion}(σ_{fecha_reserva >= '2026-07-01' ∧ fecha_reserva <= '2026-07-31'}(reserva ⋈_{cod_hab_reserva = cod_habitacion} habitaciones))",
        description: 'Filtra las reservas de julio 2026 y proyecta código y nombre de la habitación.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e8_e_drc',
        title: 'Inciso e) DRC: Habitaciones reservadas durante julio 2026',
        language: 'DRC',
        query: "{<cod, nom> | ∃th, f, cli (habitaciones(cod, nom, th) ∧ reserva(f, cod, cli) ∧ f >= '2026-07-01' ∧ f <= '2026-07-31')}",
        description: 'Cálculo Relacional de Dominios para el inciso a).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2e8_b',
        title: 'Inciso b) Habitaciones reservadas por TODOS los clientes',
        language: 'RA',
        query: 'π_{cod_habitacion, nombre_habitacion}(habitaciones) - π_{cod_habitacion, nombre_habitacion}((π_{cod_habitacion}(habitaciones) × π_{cod_cliente}(cliente) - π_{cod_hab_reserva, cliente_reserva}(reserva)) ⋈_{cod_habitacion = cod_hab_reserva} habitaciones)',
        description: 'División relacional sobre el historial de clientes.',
        difficulty: 'Avanzado',
      },
      {
        id: 'p2e8_sql_d',
        title: 'SQL: Clientes con más de una reserva',
        language: 'SQL_DML',
        query: 'SELECT c.cod_cliente, c.nombre_cliente, COUNT(r.fecha_reserva) AS total_reservas FROM cliente c JOIN reserva r ON c.cod_cliente = r.cliente_reserva GROUP BY c.cod_cliente, c.nombre_cliente HAVING COUNT(r.fecha_reserva) > 1;',
        description: 'Agrupamiento SQL con conteo total de reservas por huésped.',
        difficulty: 'Intermedio',
      },
    ],
  },
];
