import type { DatabasePreset } from '../../types/database.ts';

export const PRACTICO2_COMPL_PRESETS: DatabasePreset[] = [
  // Ejercicio 1: Deportes Olímpicos
  {
    id: 'p2c_ej1_olimpicos',
    name: 'P2C Ej 1: Deportes y Competidores',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 1 · 4 Tablas',
    description:
      'Competencias deportivas internacionales, atletas de delegaciones, puestos obtenidos y medallero histórico (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'deporte',
        description: 'Disciplinas deportivas oficiales.',
        columns: [
          { name: 'codigo_deporte', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del deporte' },
          { name: 'denominacion', type: 'VARCHAR', nullable: false, description: 'Nombre de la disciplina' },
        ],
        rows: [
          { codigo_deporte: 1, denominacion: 'FUTBOL' },
          { codigo_deporte: 2, denominacion: 'VOLEIBOL' },
          { codigo_deporte: 3, denominacion: 'BASQUETBOL' },
          { codigo_deporte: 4, denominacion: 'NATACION' },
        ],
      },
      {
        name: 'competidor',
        description: 'Deportistas y atletas participantes por país y año.',
        columns: [
          { name: 'nro_competidor', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de credencial del atleta' },
          { name: 'pais', type: 'VARCHAR', nullable: false, description: 'País de origen' },
          { name: 'anio', type: 'INTEGER', nullable: false, description: 'Año de la cita deportiva' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Nombre y apellido del atleta' },
          { name: 'codigo_deporte', type: 'INTEGER', nullable: false, references: { table: 'deporte', column: 'codigo_deporte' }, description: 'FK a deporte' },
        ],
        rows: [
          { nro_competidor: 10, pais: 'ARGENTINA', anio: 2026, nombre: 'Julián Álvarez', codigo_deporte: 1 },
          { nro_competidor: 11, pais: 'ARGENTINA', anio: 2026, nombre: 'Enzo Fernández', codigo_deporte: 1 },
          { nro_competidor: 12, pais: 'ARGENTINA', anio: 2026, nombre: 'Alexis Mac Allister', codigo_deporte: 1 },
          { nro_competidor: 13, pais: 'ARGENTINA', anio: 2026, nombre: 'Facundo Conte', codigo_deporte: 2 },
          { nro_competidor: 20, pais: 'BRASIL', anio: 2026, nombre: 'Vinicius Jr', codigo_deporte: 1 },
          { nro_competidor: 21, pais: 'BRASIL', anio: 2024, nombre: 'Bruninho', codigo_deporte: 2 },
          { nro_competidor: 30, pais: 'FRANCIA', anio: 2024, nombre: 'Kylian Mbappé', codigo_deporte: 1 },
          { nro_competidor: 40, pais: 'ITALIA', anio: 2021, nombre: 'Simone Giannelli', codigo_deporte: 2 },
        ],
      },
      {
        name: 'competencia',
        description: 'Clasificaciones y resultados finales por país, deporte y año.',
        columns: [
          { name: 'pais', type: 'VARCHAR', nullable: false, description: 'País participante' },
          { name: 'codigo_deporte', type: 'INTEGER', nullable: false, references: { table: 'deporte', column: 'codigo_deporte' }, description: 'FK a deporte' },
          { name: 'anio', type: 'INTEGER', nullable: false, description: 'Año de la edición' },
          { name: 'puesto', type: 'INTEGER', nullable: false, description: 'Posición final lograda (1, 2, 3...)' },
        ],
        rows: [
          { pais: 'ARGENTINA', codigo_deporte: 1, anio: 2026, puesto: 1 },
          { pais: 'BRASIL', codigo_deporte: 1, anio: 2026, puesto: 2 },
          { pais: 'ARGENTINA', codigo_deporte: 2, anio: 2021, puesto: 3 },
          { pais: 'ITALIA', codigo_deporte: 2, anio: 2024, puesto: 2 },
          { pais: 'BRASIL', codigo_deporte: 2, anio: 2024, puesto: 4 }, // No dentro de los 3 primeros en voleibol 2024
          { pais: 'FRANCIA', codigo_deporte: 2, anio: 2024, puesto: 1 },
        ],
      },
      {
        name: 'medalla',
        description: 'Medallas acumuladas por delegación nacional.',
        columns: [
          { name: 'pais', type: 'VARCHAR', nullable: false, description: 'País galardonado' },
          { name: 'tipo_medalla', type: 'VARCHAR', nullable: false, description: 'ORO, PLATA o BRONCE' },
          { name: 'anio', type: 'INTEGER', nullable: false, description: 'Año de obtención' },
          { name: 'cantidad', type: 'INTEGER', nullable: false, description: 'Cantidad de preseas' },
        ],
        rows: [
          { pais: 'ESTADOS UNIDOS', tipo_medalla: 'ORO', anio: 2020, cantidad: 39 },
          { pais: 'ESTADOS UNIDOS', tipo_medalla: 'ORO', anio: 2021, cantidad: 40 },
          { pais: 'ESTADOS UNIDOS', tipo_medalla: 'ORO', anio: 2022, cantidad: 36 },
          { pais: 'ARGENTINA', tipo_medalla: 'ORO', anio: 2026, cantidad: 3 },
          { pais: 'ARGENTINA', tipo_medalla: 'PLATA', anio: 2026, cantidad: 2 },
          { pais: 'BRASIL', tipo_medalla: 'ORO', anio: 2024, cantidad: 3 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce1_a',
        title: 'Inciso a) Integrantes del equipo Argentino de fútbol en 2026',
        language: 'RA',
        query: "π_{nombre}(σ_{pais = 'ARGENTINA' ∧ anio = 2026 ∧ denominacion = 'FUTBOL'}(competidor ⋈ deporte))",
        description: 'Proyecta los nombres de los deportistas argentinos de la delegación de fútbol en 2026.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce1_e_trc',
        title: 'Inciso e) TRC: Equipo Argentino de fútbol en 2026',
        language: 'TRC',
        query: "{ c.nombre | competidor(c) ∧ c.pais = 'ARGENTINA' ∧ c.anio = 2026 ∧ ∃d (deporte(d) ∧ d.codigo_deporte = c.codigo_deporte ∧ d.denominacion = 'FUTBOL') }",
        description: 'Cálculo de tuplas para el inciso a).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce1_sql_medalla',
        title: 'SQL: Países con más de 2 medallas de oro',
        language: 'SQL_DML',
        query: "SELECT pais, anio, cantidad FROM medalla WHERE tipo_medalla = 'ORO' AND cantidad > 2 ORDER BY anio DESC;",
        description: 'Listado en SQL ordenado por edición olímpica.',
        difficulty: 'Básico',
      },
    ],
  },

  // Ejercicio 2: Clubes y Competencias
  {
    id: 'p2c_ej2_clubes',
    name: 'P2C Ej 2: Clubes y Competencias',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 2 · 3 Tablas',
    description:
      'Clubes deportivos, categorías de torneos, presupuestos institucionales y posiciones logradas (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Competencia_Club',
        description: 'Torneos y campeonatos disputados (#competencia).',
        columns: [
          { name: 'nro_competencia', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número identificador del torneo (#competencia)' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Denominación del certamen' },
          { name: 'categoria', type: 'INTEGER', nullable: false, description: 'Categoría jerárquica (1, 2, 3)' },
        ],
        rows: [
          { nro_competencia: 1, descripcion: 'Liga Nacional de Básquet', categoria: 1 },
          { nro_competencia: 2, descripcion: 'Copa Argentina de Fútbol', categoria: 1 },
          { nro_competencia: 3, descripcion: 'Torneo Provincial de Voley', categoria: 2 },
          { nro_competencia: 4, descripcion: 'Intercolegial Regional', categoria: 3 },
        ],
      },
      {
        name: 'Club',
        description: 'Instituciones deportivas y su presupuesto financiero (#club).',
        columns: [
          { name: 'nro_club', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número del club (#club)' },
          { name: 'nombre_club', type: 'VARCHAR', nullable: false, description: 'Nombre de la entidad deportiva' },
          { name: 'presupuesto', type: 'DECIMAL', nullable: false, description: 'Presupuesto anual en pesos' },
        ],
        rows: [
          { nro_club: 10, nombre_club: 'Asociación Atlética Banda Norte', presupuesto: 2500000.0 },
          { nro_club: 20, nombre_club: 'Club Sportivo y Biblioteca Atenas', presupuesto: 3800000.0 },
          { nro_club: 30, nombre_club: 'Estudiantes de Río Cuarto', presupuesto: 8500000.0 },
          { nro_club: 40, nombre_club: 'Centro Cultural Alberdi', presupuesto: 1200000.0 },
          { nro_club: 50, nombre_club: 'Urú Curé Rugby Club', presupuesto: 4200000.0 }, // No participó en ninguna competencia
        ],
      },
      {
        name: 'Participacion_Club',
        description: 'Participaciones y puestos finales obtenidos (#club, #competencia, puesto).',
        columns: [
          { name: 'nro_club', type: 'INTEGER', nullable: false, references: { table: 'Club', column: 'nro_club' }, description: 'FK a Club' },
          { name: 'nro_competencia', type: 'INTEGER', nullable: false, references: { table: 'Competencia_Club', column: 'nro_competencia' }, description: 'FK a Competencia_Club' },
          { name: 'puesto', type: 'INTEGER', nullable: false, description: 'Posición final alcanzada' },
        ],
        rows: [
          // Atenas (20): participó en todas las 4 competencias, campeón en la 1
          { nro_club: 20, nro_competencia: 1, puesto: 1 },
          { nro_club: 20, nro_competencia: 2, puesto: 3 },
          { nro_club: 20, nro_competencia: 3, puesto: 2 },
          { nro_club: 20, nro_competencia: 4, puesto: 1 },
          // Estudiantes (30): presupuesto > 1.5M, participó en categoria 1 (comp 1 y 2), puesto 2
          { nro_club: 30, nro_competencia: 1, puesto: 2 },
          { nro_club: 30, nro_competencia: 2, puesto: 1 },
          // Banda Norte (10): presupuesto > 1.5M, comp 2 (cat 1), pero nunca obtuvo puesto 1 en sus participaciones
          { nro_club: 10, nro_competencia: 2, puesto: 4 },
          { nro_club: 10, nro_competencia: 3, puesto: 3 },
          // Alberdi (40): presupuesto 1.2M (< 1.5M)
          { nro_club: 40, nro_competencia: 3, puesto: 4 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce2_a',
        title: 'Inciso a) Clubes con presupuesto > $1.500.000 en categoría 1',
        language: 'RA',
        query: 'π_{nombre_club}(σ_{presupuesto > 1500000 ∧ categoria = 1}(Club ⋈ Participacion_Club ⋈ Competencia_Club))',
        description: 'Filtra instituciones con presupuesto superior a 1.5 millones que compitieron en la máxima categoría.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce2_c',
        title: 'Inciso c) Clubes que NO han conseguido un primer puesto',
        language: 'RA',
        query: 'π_{nombre_club, presupuesto}(Club) - π_{nombre_club, presupuesto}(σ_{puesto = 1}(Club ⋈ Participacion_Club))',
        description: 'Diferencia relacional para excluir a las instituciones campeonas.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce2_b',
        title: 'Inciso b) Clubes que participaron en TODAS las competiciones',
        language: 'RA',
        query: 'π_{nombre_club}(Club) - π_{nombre_club}((π_{nro_club}(Club) × π_{nro_competencia}(Competencia_Club) - π_{nro_club, nro_competencia}(Participacion_Club)) ⋈ Club)',
        description: 'División relacional sobre el historial de competencias.',
        difficulty: 'Avanzado',
      },
      {
        id: 'p2ce2_sql_d',
        title: 'SQL: Inciso d) Left Join incluyendo clubes sin participación',
        language: 'SQL_DML',
        query: 'SELECT c.nombre_club, c.presupuesto, comp.descripcion AS competencia, p.puesto FROM Club c LEFT JOIN Participacion_Club p ON c.nro_club = p.nro_club LEFT JOIN Competencia_Club comp ON p.nro_competencia = comp.nro_competencia ORDER BY c.nombre_club;',
        description: 'Outer join para conservar todos los clubes, incluso Urú Curé sin participaciones.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 3: Bodegas y Vinos
  {
    id: 'p2c_ej3_bodegas',
    name: 'P2C Ej 3: Bodegas y Vinos',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 3 · 4 Tablas',
    description:
      'Industria vitivinícola: variedades de uva (Malbec, Cabernet, Bonarda), bodegas, etiquetas y cosechas por año (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'tipo_uva',
        description: 'Varietales y cepas de uva.',
        columns: [
          { name: 'cod_tipo_uva', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del varietal' },
          { name: 'nombre_tuva', type: 'VARCHAR', nullable: false, description: 'Cepa (Malbec, Cabernet Sauvignon, Torrontés)' },
        ],
        rows: [
          { cod_tipo_uva: 1, nombre_tuva: 'Malbec' },
          { cod_tipo_uva: 2, nombre_tuva: 'Cabernet Franc' },
          { cod_tipo_uva: 3, nombre_tuva: 'Torrontés Riojano' },
        ],
      },
      {
        name: 'bodega',
        description: 'Establecimientos vitivinícolas.',
        columns: [
          { name: 'cod_bodega', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código de la bodega' },
          { name: 'nombre_bodega', type: 'VARCHAR', nullable: false, description: 'Razón social de la bodega' },
        ],
        rows: [
          { cod_bodega: 10, nombre_bodega: 'Catena Zapata' },
          { cod_bodega: 20, nombre_bodega: 'Zuccardi Valle de Uco' },
          { cod_bodega: 30, nombre_bodega: 'Bodega La Caroyense' },
        ],
      },
      {
        name: 'vinos',
        description: 'Etiquetas y marcas comerciales producidas.',
        columns: [
          { name: 'cod_vino', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del vino' },
          { name: 'nombre_vino', type: 'VARCHAR', nullable: false, description: 'Nombre de la etiqueta' },
          { name: 'cod_tipo_uva', type: 'INTEGER', nullable: false, references: { table: 'tipo_uva', column: 'cod_tipo_uva' }, description: 'FK a tipo_uva' },
          { name: 'cod_bodega', type: 'INTEGER', nullable: false, references: { table: 'bodega', column: 'cod_bodega' }, description: 'FK a bodega' },
        ],
        rows: [
          { cod_vino: 101, nombre_vino: 'Adrianna Vineyard Malbec', cod_tipo_uva: 1, cod_bodega: 10 },
          { cod_vino: 102, nombre_vino: 'Catena Alta Cabernet', cod_tipo_uva: 2, cod_bodega: 10 },
          { cod_vino: 201, nombre_vino: 'Piedra Infinita Malbec', cod_tipo_uva: 1, cod_bodega: 20 },
          { cod_vino: 301, nombre_vino: 'Caroya Frambua Reserva', cod_tipo_uva: 3, cod_bodega: 30 },
        ],
      },
      {
        name: 'produccion_vino',
        description: 'Historial de cosechas y añadas producidas.',
        columns: [
          { name: 'año_produccion', type: 'INTEGER', nullable: false, description: 'Año de la vendimia' },
          { name: 'cod_vino', type: 'INTEGER', nullable: false, references: { table: 'vinos', column: 'cod_vino' }, description: 'FK a vinos' },
        ],
        rows: [
          // Vino 101 producido en 2024, 2025 y 2026
          { año_produccion: 2024, cod_vino: 101 },
          { año_produccion: 2025, cod_vino: 101 },
          { año_produccion: 2026, cod_vino: 101 },
          // Vino 102 producido en 2026
          { año_produccion: 2026, cod_vino: 102 },
          // Vino 201 solo en 2024 y 2025
          { año_produccion: 2024, cod_vino: 201 },
          { año_produccion: 2025, cod_vino: 201 },
          // Vino 301 en 2026
          { año_produccion: 2026, cod_vino: 301 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce3_a',
        title: 'Inciso a) Vinos producidos este año (2026)',
        language: 'RA',
        query: 'π_{cod_vino, nombre_vino}(σ_{año_produccion = 2026}(produccion_vino ⋈ vinos))',
        description: 'Join natural entre cosechas y catálogo de vinos, filtrado por año 2026.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce3_d',
        title: 'Inciso d) Bodegas que tienen más de un vino',
        language: 'RA',
        query: 'π_{cod_bodega, nombre_bodega}(σ_{v1_cod != v2_cod}(ρ_{v1(v1_cod, v1_nom, v1_tuva, cod_bodega)}(vinos) ⋈ ρ_{v2(v2_cod, v2_nom, v2_tuva, cod_bodega)}(vinos) ⋈ bodega))',
        description: 'Autojoin de vinos por bodega para detectar variedad superior a una etiqueta.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce3_sql_a',
        title: 'SQL: Vinos y bodegas con producción en 2026',
        language: 'SQL_DML',
        query: 'SELECT v.cod_vino, v.nombre_vino, b.nombre_bodega, u.nombre_tuva FROM vinos v JOIN bodega b ON v.cod_bodega = b.cod_bodega JOIN tipo_uva u ON v.cod_tipo_uva = u.cod_tipo_uva JOIN produccion_vino p ON v.cod_vino = p.cod_vino WHERE p.año_produccion = 2026;',
        description: 'Consulta SQL completa uniendo el varietal y la bodega.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 4: Clínica Veterinaria
  {
    id: 'p2c_ej4_veterinaria',
    name: 'P2C Ej 4: Clínica Veterinaria',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 4 · 5 Tablas',
    description:
      'Atención médica de animales domésticos, veterinarios matriculados, consultas clínicas, diagnósticos y prescripciones (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Mascota',
        description: 'Ficha médica del paciente animal (#historiaClinica).',
        columns: [
          { name: 'nro_historia_clinica', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de historia clínica (#historiaClinica)' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Nombre de la mascota' },
          { name: 'fechaNac', type: 'DATE', nullable: false, description: 'Fecha de nacimiento aproximada' },
          { name: 'nombreDueño', type: 'VARCHAR', nullable: false, description: 'Propietario responsable' },
          { name: 'direccion', type: 'VARCHAR', nullable: false, description: 'Domicilio' },
        ],
        rows: [
          { nro_historia_clinica: 501, nombre: 'Simón', fechaNac: '2020-03-12', nombreDueño: 'Marcos Peralta', direccion: 'Belgrano 145, Río Cuarto' },
          { nro_historia_clinica: 502, nombre: 'Lola', fechaNac: '2021-07-25', nombreDueño: 'Carla De la Torre', direccion: 'Colón 560, Río Cuarto' },
          { nro_historia_clinica: 503, nombre: 'Milo', fechaNac: '2019-11-04', nombreDueño: 'Andrés Suárez', direccion: 'Lavalle 890, Río Cuarto' },
        ],
      },
      {
        name: 'Veterinario',
        description: 'Cuerpo médico veterinario (#matricula).',
        columns: [
          { name: 'nro_matricula', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de matrícula profesional (#matricula)' },
          { name: 'nombreYApellido', type: 'VARCHAR', nullable: false, description: 'Nombre del veterinario' },
          { name: 'direccion', type: 'VARCHAR', nullable: false, description: 'Consultorio o domicilio' },
        ],
        rows: [
          { nro_matricula: 101, nombreYApellido: 'Dr. Gonzalo Méndez', direccion: 'San Martín 1200' },
          { nro_matricula: 102, nombreYApellido: 'Dra. Silvina Arrieta', direccion: 'Cabrera 430' },
        ],
      },
      {
        name: 'Medicamento',
        description: 'Farmacología veterinaria.',
        columns: [
          { name: 'codigoMedicamento', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del fármaco' },
          { name: 'nombreMedicamento', type: 'VARCHAR', nullable: false, description: 'Nombre comercial o genérico' },
          { name: 'tipo', type: 'VARCHAR', nullable: false, description: 'Tipo farmacológico (Antibiótico, Analgésico, Antiparasitario)' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Indicaciones terapéuticas' },
        ],
        rows: [
          { codigoMedicamento: 1, nombreMedicamento: 'Amoxicilina + Clavulánico', tipo: 'Antibiótico', descripcion: 'Tratamiento de infecciones bacterianas dérmicas y respiratorias' },
          { codigoMedicamento: 2, nombreMedicamento: 'Meloxicam 2mg', tipo: 'Analgésico', descripcion: 'Antiinflamatorio no esteroideo para dolores osteomusculares' },
          { codigoMedicamento: 3, nombreMedicamento: 'Cefalexina 500mg', tipo: 'Antibiótico', descripcion: 'Antibiótico cefalosporínico de amplio espectro' },
          { codigoMedicamento: 4, nombreMedicamento: 'Ivermectina', tipo: 'Antiparasitario', descripcion: 'Control parasitario interno y externo' },
        ],
      },
      {
        name: 'Consulta',
        description: 'Acto de atención clínica con diagnóstico emitido (#consulta).',
        columns: [
          { name: 'nro_consulta', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número identificador (#consulta)' },
          { name: 'fecha', type: 'DATE', nullable: false, description: 'Fecha de la atención' },
          { name: 'nro_historia_clinica', type: 'INTEGER', nullable: false, references: { table: 'Mascota', column: 'nro_historia_clinica' }, description: 'FK a Mascota' },
          { name: 'nro_matricula', type: 'INTEGER', nullable: false, references: { table: 'Veterinario', column: 'nro_matricula' }, description: 'FK a Veterinario' },
          { name: 'diagnostico', type: 'VARCHAR', nullable: false, description: 'Diagnóstico clínico' },
        ],
        rows: [
          // Simón (501): atendido por Dr. Méndez en 2023 y Dra. Arrieta en 2024
          { nro_consulta: 801, fecha: '2023-04-10', nro_historia_clinica: 501, nro_matricula: 101, diagnostico: 'Dermatitis alérgica bacteriana' },
          { nro_consulta: 802, fecha: '2024-08-15', nro_historia_clinica: 501, nro_matricula: 102, diagnostico: 'Otitis externa aguda' },
          // Lola (502): consulta en 2025
          { nro_consulta: 803, fecha: '2025-06-20', nro_historia_clinica: 502, nro_matricula: 101, diagnostico: 'Traumatismo articular leve' },
          // Milo (503): consulta en 2025
          { nro_consulta: 804, fecha: '2025-11-12', nro_historia_clinica: 503, nro_matricula: 102, diagnostico: 'Faringitis infecciosa' },
        ],
      },
      {
        name: 'Suministra',
        description: 'Receta de medicamentos y dosificación administrada.',
        columns: [
          { name: 'nro_consulta', type: 'INTEGER', nullable: false, references: { table: 'Consulta', column: 'nro_consulta' }, description: 'FK a Consulta' },
          { name: 'codigoMedicamento', type: 'INTEGER', nullable: false, references: { table: 'Medicamento', column: 'codigoMedicamento' }, description: 'FK a Medicamento' },
          { name: 'dosis', type: 'VARCHAR', nullable: false, description: 'Posología indicada' },
        ],
        rows: [
          // Consulta 801 (Simón): Antibiótico Amoxicilina
          { nro_consulta: 801, codigoMedicamento: 1, dosis: '1 comprimido cada 12 hs por 10 días' },
          // Consulta 802 (Simón): Antibiótico Cefalexina
          { nro_consulta: 802, codigoMedicamento: 3, dosis: '1 comprimido cada 8 hs' },
          // Consulta 803 (Lola en 2025): Meloxicam + Ivermectina (más de 1 medicamento en 1 consulta)
          { nro_consulta: 803, codigoMedicamento: 2, dosis: '0.5 ml una vez al día' },
          { nro_consulta: 803, codigoMedicamento: 4, dosis: 'Dosis única oral' },
          // Consulta 804 (Milo en 2025): Amoxicilina recetada en 2025
          { nro_consulta: 804, codigoMedicamento: 1, dosis: '1 pastilla cada 12 hs' },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce4_a',
        title: 'Inciso a) Nombre de medicamentos recetados durante el año 2025',
        language: 'RA',
        query: "π_{nombreMedicamento}(σ_{fecha >= '2025-01-01' ∧ fecha <= '2025-12-31'}(Consulta ⋈ Suministra ⋈ Medicamento))",
        description: 'Medicamentos administrados en consultas realizadas en el año 2025.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce4_b',
        title: 'Inciso b) Consultas donde se suministró más de un medicamento',
        language: 'RA',
        query: 'π_{nro_consulta}(σ_{m1 != m2}(ρ_{s1(nro_consulta, m1, d1)}(Suministra) ⋈ ρ_{s2(nro_consulta, m2, d2)}(Suministra)))',
        description: 'Autojoin sobre la relación Suministra para encontrar consultas polimedicadas.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce4_sql_b',
        title: 'SQL: Consultas con más de un medicamento recetado',
        language: 'SQL_DML',
        query: 'SELECT c.nro_consulta, c.fecha, m.nombre AS mascota, COUNT(s.codigoMedicamento) AS cantidad_farmacos FROM Consulta c JOIN Suministra s ON c.nro_consulta = s.nro_consulta JOIN Mascota m ON c.nro_historia_clinica = m.nro_historia_clinica GROUP BY c.nro_consulta, c.fecha, m.nombre HAVING COUNT(s.codigoMedicamento) > 1;',
        description: 'Agrupamiento con HAVING count > 1 en SQL.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 5: Boletas de Servicios
  {
    id: 'p2c_ej5_boletas',
    name: 'P2C Ej 5: Boletas de Servicios',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 5 · 4 Tablas',
    description:
      'Facturación de servicios públicos y telecomunicaciones (Nextel, Ecogas, Epec), boletas con dos vencimientos y comprobantes de pago (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'proveedor',
        description: 'Empresas prestatarias de servicios.',
        columns: [
          { name: 'nombre_empresa', type: 'VARCHAR', primaryKey: true, nullable: false, description: 'Razón social de la prestataria' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Rubro del servicio' },
          { name: 'telefono_contacto', type: 'VARCHAR', nullable: false, description: 'Teléfono de atención al cliente' },
        ],
        rows: [
          { nombre_empresa: 'Nextel', descripcion: 'Telecomunicaciones y radiocomunicación móvil', telefono_contacto: '0800-444-6398' },
          { nombre_empresa: 'ECOGAS', descripcion: 'Distribución de gas natural por red', telefono_contacto: '0810-777-3264' },
          { nombre_empresa: 'EPEC', descripcion: 'Empresa Provincial de Energía de Córdoba', telefono_contacto: '0800-777-0000' },
        ],
      },
      {
        name: 'cliente_servicio',
        description: 'Titulares de cuentas de servicios.',
        columns: [
          { name: 'dni_cliente', type: 'INTEGER', primaryKey: true, nullable: false, description: 'DNI del titular' },
          { name: 'nombre_y_apellido', type: 'VARCHAR', nullable: false, description: 'Nombre completo' },
          { name: 'direccion', type: 'VARCHAR', nullable: false, description: 'Domicilio de suministro' },
        ],
        rows: [
          { dni_cliente: 31111111, nombre_y_apellido: 'Carlos Benavídez', direccion: 'Alvear 540, Río Cuarto' },
          { dni_cliente: 28456789, nombre_y_apellido: 'María Laura Quiroga', direccion: 'Moreno 120, Río Cuarto' },
          { dni_cliente: 35987654, nombre_y_apellido: 'Juan Cruz Osorio', direccion: 'Lamadrid 330, Río Cuarto' },
        ],
      },
      {
        name: 'boleta_servicio',
        description: 'Emisiones de facturas mensuales con 1º y 2º vencimiento.',
        columns: [
          { name: 'id_boleta', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Identificador único de boleta' },
          { name: 'nombre_empresa', type: 'VARCHAR', nullable: false, references: { table: 'proveedor', column: 'nombre_empresa' }, description: 'FK a proveedor' },
          { name: 'dni_cliente', type: 'INTEGER', nullable: false, references: { table: 'cliente_servicio', column: 'dni_cliente' }, description: 'FK a cliente_servicio' },
          { name: 'importe1', type: 'DECIMAL', nullable: false, description: 'Monto con primer vencimiento' },
          { name: 'fecha_vto1', type: 'DATE', nullable: false, description: 'Fecha del primer vencimiento' },
          { name: 'importe2', type: 'DECIMAL', nullable: false, description: 'Monto con recargo en segundo vencimiento' },
          { name: 'fecha_vto2', type: 'DATE', nullable: false, description: 'Fecha límite de segundo vencimiento' },
        ],
        rows: [
          // Carlos Benavídez (31.111.111): Boleta Nextel con 1º vto en MARZO 2026
          { id_boleta: 1001, nombre_empresa: 'Nextel', dni_cliente: 31111111, importe1: 42000.0, fecha_vto1: '2026-03-10', importe2: 44100.0, fecha_vto2: '2026-03-20' },
          // Carlos Benavídez (31.111.111): Boleta ECOGAS con MISMA fecha de primer vencimiento (2026-03-10)
          { id_boleta: 1002, nombre_empresa: 'ECOGAS', dni_cliente: 31111111, importe1: 185000.0, fecha_vto1: '2026-03-10', importe2: 194250.0, fecha_vto2: '2026-03-22' },
          // María Laura (28456789): Boletas abonadas en diciembre 2025
          { id_boleta: 1003, nombre_empresa: 'Nextel', dni_cliente: 28456789, importe1: 35000.0, fecha_vto1: '2025-12-08', importe2: 36750.0, fecha_vto2: '2025-12-18' },
          { id_boleta: 1004, nombre_empresa: 'ECOGAS', dni_cliente: 28456789, importe1: 160000.0, fecha_vto1: '2025-12-12', importe2: 168000.0, fecha_vto2: '2025-12-22' },
          { id_boleta: 1005, nombre_empresa: 'EPEC', dni_cliente: 28456789, importe1: 95000.0, fecha_vto1: '2025-12-15', importe2: 99750.0, fecha_vto2: '2025-12-28' },
        ],
      },
      {
        name: 'pago',
        description: 'Recibos de cobranza y tickets emitidos por caja o débito.',
        columns: [
          { name: 'id_ticket', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de ticket de pago' },
          { name: 'id_boleta', type: 'INTEGER', nullable: false, references: { table: 'boleta_servicio', column: 'id_boleta' }, description: 'FK a boleta_servicio' },
          { name: 'fecha', type: 'DATE', nullable: false, description: 'Fecha efectiva de acreditación' },
          { name: 'importe_pagado', type: 'DECIMAL', nullable: false, description: 'Monto cobrado en caja' },
        ],
        rows: [
          // María Laura pagó en diciembre de 2025 a Nextel, Ecogas y Epec
          { id_ticket: 9001, id_boleta: 1003, fecha: '2025-12-07', importe_pagado: 35000.0 },
          { id_ticket: 9002, id_boleta: 1004, fecha: '2025-12-10', importe_pagado: 160000.0 }, // > 150.000 a ECOGAS
          { id_ticket: 9003, id_boleta: 1005, fecha: '2025-12-14', importe_pagado: 95000.0 },
          // Carlos pagó Ecogas en marzo 2026 > 150000
          { id_ticket: 9004, id_boleta: 1002, fecha: '2026-03-08', importe_pagado: 185000.0 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce5_a',
        title: 'Inciso a) Clientes con boletas de Nextel con 1º vto en MARZO 2026',
        language: 'RA',
        query: "π_{nombre_y_apellido, direccion}(σ_{nombre_empresa = 'Nextel' ∧ fecha_vto1 >= '2026-03-01' ∧ fecha_vto1 <= '2026-03-31'}(boleta_servicio ⋈ cliente_servicio))",
        description: 'Filtrado de clientes con boletas de Nextel con vencimiento en marzo de 2026.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce5_d',
        title: 'Inciso d) Boletas de DNI=31111111 con misma fecha de 1º vto',
        language: 'RA',
        query: 'π_{b1_id, b1_emp}(σ_{b1_id != b2_id}(ρ_{b1(b1_id, b1_emp, dni, imp1, fecha_vto1, imp2, vto2)}(σ_{dni = 31111111}(boleta_servicio)) ⋈ ρ_{b2(b2_id, b2_emp, dni, imp1_2, fecha_vto1, imp2_2, vto2_2)}(σ_{dni = 31111111}(boleta_servicio))))',
        description: 'Autojoin por fecha_vto1 sobre las boletas del cliente con DNI 31.111.111.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce5_e_trc',
        title: 'Inciso e) TRC: Proveedores con sus boletas asociadas',
        language: 'TRC',
        query: '{ p.nombre_empresa, p.descripcion, b.id_boleta | proveedor(p) ∧ boleta_servicio(b) ∧ b.nombre_empresa = p.nombre_empresa }',
        description: 'Cálculo Relacional de Tuplas para relacionar prestatarias con sus emisiones de facturas.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 6: Máquinas e Importaciones
  {
    id: 'p2c_ej6_maquinas',
    name: 'P2C Ej 6: Máquinas e Importaciones',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 6 · 3 Tablas',
    description:
      'Comercio exterior: maquinaria industrial importada, países de procedencia, pertenencia al Mercosur y lotes ingresados (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'paises',
        description: 'Países de origen comercial.',
        columns: [
          { name: 'cod_pais', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del país' },
          { name: 'nombre_pais', type: 'VARCHAR', nullable: false, description: 'Nombre del país' },
          { name: 'es_del_mercosur', type: 'VARCHAR', nullable: false, description: 'Indica si integra el bloque Mercosur (SI / NO)' },
        ],
        rows: [
          { cod_pais: 54, nombre_pais: 'Brasil', es_del_mercosur: 'SI' },
          { cod_pais: 49, nombre_pais: 'Alemania', es_del_mercosur: 'NO' },
          { cod_pais: 39, nombre_pais: 'Italia', es_del_mercosur: 'NO' },
          { cod_pais: 598, nombre_pais: 'Uruguay', es_del_mercosur: 'SI' },
        ],
      },
      {
        name: 'maquinas',
        description: 'Catálogo de maquinaria de capital importable.',
        columns: [
          { name: 'cod_maq', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código de la máquina' },
          { name: 'nombre_maq', type: 'VARCHAR', nullable: false, description: 'Denominación técnica' },
          { name: 'cod_pais_procedencia', type: 'INTEGER', nullable: false, references: { table: 'paises', column: 'cod_pais' }, description: 'FK a paises' },
        ],
        rows: [
          { cod_maq: 101, nombre_maq: 'Torno CNC Paralelo 5 Ejes', cod_pais_procedencia: 49 },
          { cod_maq: 102, nombre_maq: 'Inyectora de Plástico Hidráulica', cod_pais_procedencia: 54 },
          { cod_maq: 103, nombre_maq: 'Envasadora Automática Rotativa', cod_pais_procedencia: 39 },
        ],
      },
      {
        name: 'importaciones',
        description: 'Despachos de aduana e importaciones realizadas.',
        columns: [
          { name: 'nro_import', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de despacho de importación' },
          { name: 'cod_maq', type: 'INTEGER', nullable: false, references: { table: 'maquinas', column: 'cod_maq' }, description: 'FK a maquinas' },
          { name: 'fecha', type: 'DATE', nullable: false, description: 'Fecha de ingreso aduanero' },
          { name: 'cantidad', type: 'INTEGER', nullable: false, description: 'Cantidad de unidades ingresadas' },
        ],
        rows: [
          // Alemania (49, Torno 101): importación en 2025 cantidad 600 (>500)
          { nro_import: 7001, cod_maq: 101, fecha: '2025-05-14', cantidad: 600 },
          { nro_import: 7002, cod_maq: 101, fecha: '2025-10-20', cantidad: 750 },
          // Brasil (54, Inyectora 102): importación en 2025 cantidad 300
          { nro_import: 7003, cod_maq: 102, fecha: '2025-07-22', cantidad: 300 },
          // Fecha 2024-11-15 donde se importaron todas las 3 máquinas en un mismo operativo portuario
          { nro_import: 7004, cod_maq: 101, fecha: '2024-11-15', cantidad: 100 },
          { nro_import: 7005, cod_maq: 102, fecha: '2024-11-15', cantidad: 120 },
          { nro_import: 7006, cod_maq: 103, fecha: '2024-11-15', cantidad: 80 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce6_a',
        title: 'Inciso a) Países con importaciones en 2025 (operadores básicos)',
        language: 'RA',
        query: "π_{cod_pais, nombre_pais, es_del_mercosur}(σ_{fecha >= '2025-01-01' ∧ fecha <= '2025-12-31'}(importaciones ⋈ maquinas ⋈_{cod_pais_procedencia = cod_pais} paises))",
        description: 'Proyecta los estados de donde ingresó equipamiento fabril durante 2025.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce6_e_drc',
        title: 'Inciso e) DRC: Máquinas importadas en el año 2025',
        language: 'DRC',
        query: "{<nombre_maq, cod_pais> | ∃cod_m, nro_i, f, cant (maquinas(cod_m, nombre_maq, cod_pais) ∧ importaciones(nro_i, cod_m, f, cant) ∧ f >= '2025-01-01' ∧ f <= '2025-12-31')}",
        description: 'Cálculo Relacional de Dominios para el inciso e).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce6_sql_c',
        title: 'SQL: Países que en todas sus importaciones vendieron > 500',
        language: 'SQL_DML',
        query: 'SELECT p.cod_pais, p.nombre_pais FROM paises p JOIN maquinas m ON p.cod_pais = m.cod_pais_procedencia JOIN importaciones i ON m.cod_maq = i.cod_maq GROUP BY p.cod_pais, p.nombre_pais HAVING MIN(i.cantidad) > 500;',
        description: 'Condición HAVING MIN(cantidad) > 500.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 7: Relojes y Pilas
  {
    id: 'p2c_ej7_relojes',
    name: 'P2C Ej 7: Relojes y Pilas',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 7 · 3 Tablas',
    description:
      'Industria relojera: marcas prestigiosas, modelos, tipos de batería y origen de fabricación nacional (hecho_en_argentina="S") (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'pilas',
        description: 'Baterías y pilas para relojería.',
        columns: [
          { name: 'cod_pila', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código de la pila' },
          { name: 'nombre_pila', type: 'VARCHAR', nullable: false, description: 'Denominación del modelo de pila' },
          { name: 'hecho_en_argentina', type: 'VARCHAR', nullable: false, description: 'Indica si es industria argentina (S / N)' },
        ],
        rows: [
          { cod_pila: 377, nombre_pila: 'SR626SW Óxido de Plata', hecho_en_argentina: 'S' },
          { cod_pila: 2032, nombre_pila: 'CR2032 Litio 3V', hecho_en_argentina: 'N' },
          { cod_pila: 364, nombre_pila: 'SR621SW Microcelda', hecho_en_argentina: 'S' },
          { cod_pila: 2016, nombre_pila: 'CR2016 Plana Litio', hecho_en_argentina: 'N' },
        ],
      },
      {
        name: 'marcas',
        description: 'Marcas fabricantes de relojes.',
        columns: [
          { name: 'nro_marca', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de marca' },
          { name: 'nombre_marca', type: 'VARCHAR', nullable: false, description: 'Nombre de la marca' },
        ],
        rows: [
          { nro_marca: 1, nombre_marca: 'Casio' },
          { nro_marca: 2, nombre_marca: 'Seiko' },
          { nro_marca: 3, nombre_marca: 'Tissot' },
          { nro_marca: 4, nombre_marca: 'Fossil' },
        ],
      },
      {
        name: 'relojes',
        description: 'Modelos de relojes, pila compatible y marca fabricante.',
        columns: [
          { name: 'cod_reloj', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del reloj' },
          { name: 'modelo_reloj', type: 'VARCHAR', nullable: false, description: 'Nombre comercial del modelo' },
          { name: 'cod_pila', type: 'INTEGER', nullable: false, references: { table: 'pilas', column: 'cod_pila' }, description: 'FK a pilas' },
          { name: 'nro_marca', type: 'INTEGER', nullable: false, references: { table: 'marcas', column: 'nro_marca' }, description: 'FK a marcas' },
        ],
        rows: [
          // Casio usa tanto pila nacional (377) como importada (2032 y 2016)
          { cod_reloj: 10, modelo_reloj: 'G-Shock Mudmaster', cod_pila: 2032, nro_marca: 1 },
          { cod_reloj: 11, modelo_reloj: 'Casio Vintage Digital', cod_pila: 2016, nro_marca: 1 },
          { cod_reloj: 12, modelo_reloj: 'Casio Classic Cuarzo', cod_pila: 377, nro_marca: 1 },
          // Seiko ÚNICAMENTE usa pilas hechas en Argentina (377 y 364)
          { cod_reloj: 20, modelo_reloj: 'Seiko 5 Sports Cuarzo', cod_pila: 377, nro_marca: 2 },
          { cod_reloj: 21, modelo_reloj: 'Seiko Presage Slim', cod_pila: 364, nro_marca: 2 },
          // Tissot usa pila nacional (377)
          { cod_reloj: 30, modelo_reloj: 'Tissot PRX Cuarzo', cod_pila: 377, nro_marca: 3 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce7_a',
        title: "Inciso a) Relojes con pilas argentinas (hecho_en_argentina = 'S')",
        language: 'RA',
        query: "π_{cod_reloj, modelo_reloj}(σ_{hecho_en_argentina = 'S'}(relojes ⋈ pilas))",
        description: 'Proyecta los modelos que incorporan baterías producidas en el país.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce7_e_trc',
        title: 'Inciso e) TRC: Relojes con pilas hechas en Argentina',
        language: 'TRC',
        query: "{ r.cod_reloj, r.modelo_reloj | relojes(r) ∧ ∃p (pilas(p) ∧ p.cod_pila = r.cod_pila ∧ p.hecho_en_argentina = 'S') }",
        description: 'Cálculo de tuplas para el inciso a).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce7_b',
        title: 'Inciso b) Marcas que ÚNICAMENTE usen pilas argentinas',
        language: 'RA',
        query: "π_{nro_marca, nombre_marca}(marcas ⋈ relojes) - π_{nro_marca, nombre_marca}(σ_{hecho_en_argentina != 'S'}(marcas ⋈ relojes ⋈ pilas))",
        description: 'Diferencia de conjuntos para aislar marcas sin ninguna pila importada (Seiko).',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 8: Reparación de PCs
  {
    id: 'p2c_ej8_reparaciones',
    name: 'P2C Ej 8: Reparación de PCs',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 8 · 3 Tablas',
    description:
      'Servicio técnico informático: computadoras bajo mantenimiento, tipos de fallas y arreglos, costos y fechas de servicio (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'pcs',
        description: 'Equipos informáticos registrados para soporte técnico.',
        columns: [
          { name: 'nro', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número identificador de la PC' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Especificación del equipo o cliente' },
        ],
        rows: [
          { nro: 1, descripcion: 'Workstation Dell Precision i9 64GB' },
          { nro: 2, descripcion: 'Laptop Lenovo ThinkPad T14 AMD' },
          { nro: 3, descripcion: 'Servidor Torre HP ProLiant ML30' },
          { nro: 4, descripcion: 'PC Hogar Gabinete Sentey Core i3' },
        ],
      },
      {
        name: 'tipo_reparacion',
        description: 'Catálogo de procedimientos y servicios técnicos.',
        columns: [
          { name: 'cod_rep', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del tipo de reparación' },
          { name: 'nombre_rep', type: 'VARCHAR', nullable: false, description: 'Nombre de la reparación técnica' },
        ],
        rows: [
          { cod_rep: 10, nombre_rep: 'Reballing / Rework GPU' },
          { cod_rep: 20, nombre_rep: 'Cambio de Fuente de Poder Redundante' },
          { cod_rep: 30, nombre_rep: 'Mantenimiento Térmico y Pasta Térmica' },
        ],
      },
      {
        name: 'reparaciones',
        description: 'Historial de órdenes de trabajo e intervenciones técnicas.',
        columns: [
          { name: 'nro', type: 'INTEGER', nullable: false, references: { table: 'pcs', column: 'nro' }, description: 'FK a pcs' },
          { name: 'cod_rep', type: 'INTEGER', nullable: false, references: { table: 'tipo_reparacion', column: 'cod_rep' }, description: 'FK a tipo_reparacion' },
          { name: 'fecha', type: 'DATE', nullable: false, description: 'Fecha de la reparación' },
          { name: 'costo', type: 'DECIMAL', nullable: false, description: 'Costo total facturado' },
        ],
        rows: [
          // Servidor HP (3): tuvo TODAS las reparaciones (10, 20, 30) y todas costaron > $450000
          { nro: 3, cod_rep: 10, fecha: '2026-02-10', costo: 520000.0 },
          { nro: 3, cod_rep: 20, fecha: '2026-03-15', costo: 480000.0 },
          { nro: 3, cod_rep: 30, fecha: '2026-05-20', costo: 460000.0 },
          // Laptop Lenovo (2): reparada en 2026 y tuvo 2 reparaciones en la MISMA FECHA (2026-04-12)
          { nro: 2, cod_rep: 20, fecha: '2026-04-12', costo: 180000.0 },
          { nro: 2, cod_rep: 30, fecha: '2026-04-12', costo: 75000.0 },
          // PC Dell (1): reparada en 2025
          { nro: 1, cod_rep: 10, fecha: '2025-11-20', costo: 490000.0 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce8_a',
        title: 'Inciso a) PCs reparadas en el año 2026 (operadores básicos)',
        language: 'RA',
        query: "π_{nro, descripcion}(σ_{fecha >= '2026-01-01' ∧ fecha <= '2026-12-31'}(reparaciones ⋈ pcs))",
        description: 'Proyecta los equipos que ingresaron a taller técnico durante 2026.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce8_e_trc',
        title: 'Inciso e) TRC: Listado de PCs reparadas con fecha y costo',
        language: 'TRC',
        query: '{ p.descripcion, tr.nombre_rep, r.fecha, r.costo | pcs(p) ∧ tipo_reparacion(tr) ∧ reparaciones(r) ∧ r.nro = p.nro ∧ r.cod_rep = tr.cod_rep }',
        description: 'Cálculo Relacional de Tuplas para desglosar la orden de servicio.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce8_b',
        title: 'Inciso b) PCs que tuvieron TODOS los tipos de reparación',
        language: 'RA',
        query: 'π_{nro, descripcion}(pcs) - π_{nro, descripcion}((π_{nro}(pcs) × π_{cod_rep}(tipo_reparacion) - π_{nro, cod_rep}(reparaciones)) ⋈ pcs)',
        description: 'División relacional sobre las prestaciones técnicas.',
        difficulty: 'Avanzado',
      },
    ],
  },

  // Ejercicio 9: Lámparas y Automóviles
  {
    id: 'p2c_ej9_lamparas',
    name: 'P2C Ej 9: Lámparas y Automóviles',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 9 · 5 Tablas',
    description:
      'Repuestos de automoción: lámparas de óptica delantera y faros traseros, comercios minoristas, fabricantes (Osram, Philips), stock y precios (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Lampara',
        description: 'Modelos de lámparas para automotores.',
        columns: [
          { name: 'Modelo_Lampara', type: 'VARCHAR', primaryKey: true, nullable: false, description: 'Código del zócalo/modelo (H7, H4, W5W)' },
          { name: 'fabricante', type: 'VARCHAR', primaryKey: true, nullable: false, description: 'Marca fabricante (Osram, Philips, Bosch)' },
          { name: 'tipo', type: 'VARCHAR', nullable: false, description: 'Tecnología (Halógena, LED, Xenón)' },
          { name: 'potencia', type: 'INTEGER', nullable: false, description: 'Potencia en Watts' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Detalle técnico' },
        ],
        rows: [
          { Modelo_Lampara: 'H7', fabricante: 'Osram', tipo: 'Halógena', potencia: 55, descripcion: 'Lámpara frontal 12V Night Breaker' },
          { Modelo_Lampara: 'H7', fabricante: 'Philips', tipo: 'Halógena', potencia: 55, descripcion: 'Lámpara frontal 12V X-tremeVision' },
          { Modelo_Lampara: 'H4', fabricante: 'Bosch', tipo: 'Halógena', potencia: 60, descripcion: 'Lámpara bifaro' },
          { Modelo_Lampara: 'P21W', fabricante: 'Osram', tipo: 'Incandescente', potencia: 21, descripcion: 'Faro trasero señalización' },
          { Modelo_Lampara: 'P21W', fabricante: 'Philips', tipo: 'Incandescente', potencia: 21, descripcion: 'Faro trasero señalización' },
        ],
      },
      {
        name: 'Automovil',
        description: 'Vehículos con modelo y marca de fábrica.',
        columns: [
          { name: 'codigo', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código único de vehículo' },
          { name: 'marca', type: 'VARCHAR', nullable: false, description: 'Marca fabricante' },
          { name: 'Modelo_Automovil', type: 'VARCHAR', nullable: false, description: 'Modelo comercial' },
        ],
        rows: [
          { codigo: 1, marca: 'Fiat', Modelo_Automovil: 'Fiat Doblo' },
          { codigo: 2, marca: 'Fiat', Modelo_Automovil: 'Fiat Cronos' },
          { codigo: 3, marca: 'Renault', Modelo_Automovil: 'Renault Kangoo' },
        ],
      },
      {
        name: 'Lampara_Utilizada',
        description: 'Especificación de lámparas requeridas por ubicación en el auto.',
        columns: [
          { name: 'Codigo_Automovil', type: 'INTEGER', nullable: false, references: { table: 'Automovil', column: 'codigo' }, description: 'FK a Automovil' },
          { name: 'ubicacion', type: 'VARCHAR', nullable: false, description: 'Ubicación física en el coche' },
          { name: 'Modelo_Lampara', type: 'VARCHAR', nullable: false, description: 'Zócalo de lámpara requerido' },
        ],
        rows: [
          // Fiat Doblo usa H7 en su óptica delantera y P21W en faro trasero
          { Codigo_Automovil: 1, ubicacion: 'óptica delantera', Modelo_Lampara: 'H7' },
          { Codigo_Automovil: 1, ubicacion: 'faro trasero', Modelo_Lampara: 'P21W' },
          // Fiat Cronos también usa P21W en faro trasero (Fiat usa la misma lámpara en todos sus modelos en faro trasero)
          { Codigo_Automovil: 2, ubicacion: 'óptica delantera', Modelo_Lampara: 'H4' },
          { Codigo_Automovil: 2, ubicacion: 'faro trasero', Modelo_Lampara: 'P21W' },
          // Renault Kangoo
          { Codigo_Automovil: 3, ubicacion: 'óptica delantera', Modelo_Lampara: 'H4' },
          { Codigo_Automovil: 3, ubicacion: 'faro trasero', Modelo_Lampara: 'P21W' },
        ],
      },
      {
        name: 'Comercio',
        description: 'Casas de repuestos y comercios autopartistas.',
        columns: [
          { name: 'Nombre_Comercio', type: 'VARCHAR', primaryKey: true, nullable: false, description: 'Nombre comercial' },
          { name: 'localidad', type: 'VARCHAR', nullable: false, description: 'Ciudad' },
          { name: 'direccion', type: 'VARCHAR', nullable: false, description: 'Domicilio' },
          { name: 'email', type: 'VARCHAR', nullable: false, description: 'Correo electrónico' },
        ],
        rows: [
          { Nombre_Comercio: 'Vilchez', localidad: 'Río Cuarto', direccion: 'Sobremonte 1120', email: 'ventas@vilchez.com.ar' },
          { Nombre_Comercio: 'Repuestos Centro', localidad: 'Córdoba', direccion: 'Av. Colón 2400', email: 'info@repuestoscentro.com' },
        ],
      },
      {
        name: 'Vende',
        description: 'Oferta comercial de lámparas con precios y stock.',
        columns: [
          { name: 'Nombre_Comercio', type: 'VARCHAR', nullable: false, references: { table: 'Comercio', column: 'Nombre_Comercio' }, description: 'FK a Comercio' },
          { name: 'Modelo_Lampara', type: 'VARCHAR', nullable: false, description: 'FK a Lampara' },
          { name: 'fabricante', type: 'VARCHAR', nullable: false, description: 'FK a Lampara' },
          { name: 'precio', type: 'DECIMAL', nullable: false, description: 'Precio al público' },
          { name: 'stock', type: 'INTEGER', nullable: false, description: 'Unidades en góndola' },
        ],
        rows: [
          // En Vilchez: H7 Osram ($120.000) vs H7 Philips ($230.000) -> diferencia > $105.000
          { Nombre_Comercio: 'Vilchez', Modelo_Lampara: 'H7', fabricante: 'Osram', precio: 120000.0, stock: 15 },
          { Nombre_Comercio: 'Vilchez', Modelo_Lampara: 'H7', fabricante: 'Philips', precio: 230000.0, stock: 8 },
          { Nombre_Comercio: 'Vilchez', Modelo_Lampara: 'P21W', fabricante: 'Osram', precio: 15000.0, stock: 50 },
          // Repuestos Centro de Córdoba trabaja con todos los fabricantes (Osram, Philips, Bosch)
          { Nombre_Comercio: 'Repuestos Centro', Modelo_Lampara: 'H7', fabricante: 'Osram', precio: 115000.0, stock: 30 },
          { Nombre_Comercio: 'Repuestos Centro', Modelo_Lampara: 'H7', fabricante: 'Philips', precio: 225000.0, stock: 20 },
          { Nombre_Comercio: 'Repuestos Centro', Modelo_Lampara: 'H4', fabricante: 'Bosch', precio: 80000.0, stock: 25 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce9_a',
        title: 'Inciso a) Fabricantes de la lámpara en óptica delantera del Fiat Doblo',
        language: 'RA',
        query: "π_{fabricante}(σ_{Modelo_Automovil = 'Fiat Doblo' ∧ ubicacion = 'óptica delantera'}(Automovil ⋈_{codigo = Codigo_Automovil} Lampara_Utilizada ⋈ Lampara))",
        description: 'Proyecta los fabricantes de la lámpara delantera del modelo Fiat Doblo.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce9_b',
        title: 'Inciso b) Lámpara con diferencia > $105.000 en Vilchez',
        language: 'RA',
        query: "π_{Modelo_Lampara}(σ_{Nombre_Comercio = 'Vilchez' ∧ (precio1 - precio2 > 105000 ∨ precio2 - precio1 > 105000)}(ρ_{v1(Nombre_Comercio, Modelo_Lampara, f1, precio1, s1)}(Vende) ⋈ ρ_{v2(Nombre_Comercio, Modelo_Lampara, f2, precio2, s2)}(Vende)))",
        description: 'Autojoin de Vende por modelo en el comercio Vilchez comparando la brecha de precio.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 10: Servicio de Emergencias
  {
    id: 'p2c_ej10_emergencias',
    name: 'P2C Ej 10: Emergencias y Ambulancias',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 10 · 6 Tablas',
    description:
      'Sistema de emergencias prehospitalarias: afiliados, ambulancias, médicos, paramédicos, turnos (mañana, tarde, noche) y prestaciones (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Afiliado',
        description: 'Padrón de afiliados al servicio de emergencias médicas.',
        columns: [
          { name: 'cod_afiliado', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del afiliado' },
          { name: 'dni', type: 'INTEGER', nullable: false, description: 'Documento' },
          { name: 'nombreYApellido', type: 'VARCHAR', nullable: false, description: 'Nombre completo' },
          { name: 'fechaNac', type: 'DATE', nullable: false, description: 'Fecha de nacimiento' },
          { name: 'edad', type: 'INTEGER', nullable: false, description: 'Edad cumplida' },
        ],
        rows: [
          { cod_afiliado: 1, dni: 22222222, nombreYApellido: 'Alberto Rossi', fechaNac: '1972-04-10', edad: 54 },
          { cod_afiliado: 2, dni: 33333333, nombreYApellido: 'Beatriz Molina', fechaNac: '1985-09-22', edad: 41 },
          { cod_afiliado: 3, dni: 44444444, nombreYApellido: 'Camilo Sosa', fechaNac: '2001-12-05', edad: 25 },
        ],
      },
      {
        name: 'Ambulancia',
        description: 'Flota de unidades móviles de rescate.',
        columns: [
          { name: 'cod_ambulancia', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código interno de la ambulancia' },
          { name: 'patente', type: 'VARCHAR', nullable: false, description: 'Dominio vehicular' },
          { name: 'tipoDeAmbulancia', type: 'VARCHAR', nullable: false, description: 'Tipo (UTI Móvil / Traslado / Neonatal)' },
        ],
        rows: [
          { cod_ambulancia: 101, patente: 'AF 340 JK', tipoDeAmbulancia: 'UTI Adultos' },
          { cod_ambulancia: 102, patente: 'AE 890 RT', tipoDeAmbulancia: 'Traslado Simple' },
          { cod_ambulancia: 103, patente: 'AG 112 MN', tipoDeAmbulancia: 'UTI Pediátrica' },
        ],
      },
      {
        name: 'Personal',
        description: 'Plantel de profesionales y auxiliares médicos.',
        columns: [
          { name: 'cod_empleado', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Legajo de personal' },
          { name: 'dni', type: 'INTEGER', nullable: false, description: 'Documento' },
          { name: 'nombreYApellido', type: 'VARCHAR', nullable: false, description: 'Nombre y apellido' },
          { name: 'dir', type: 'VARCHAR', nullable: false, description: 'Domicilio' },
          { name: 'tel', type: 'VARCHAR', nullable: false, description: 'Teléfono' },
        ],
        rows: [
          { cod_empleado: 10, dni: 25111222, nombreYApellido: 'Dr. Julián Albarracín', dir: 'San Lorenzo 420', tel: '358-4112233' },
          { cod_empleado: 20, dni: 27333444, nombreYApellido: 'Dra. María Elena Castro', dir: 'Alberdi 890', tel: '358-4556677' },
          { cod_empleado: 30, dni: 35888999, nombreYApellido: 'Enf. Pablo Gutiérrez', dir: 'Bv. Roca 120', tel: '358-4998877' },
        ],
      },
      {
        name: 'Medico',
        description: 'Especialidades de los médicos asignados a guardias.',
        columns: [
          { name: 'cod_empleado', type: 'INTEGER', primaryKey: true, nullable: false, references: { table: 'Personal', column: 'cod_empleado' }, description: 'FK a Personal' },
          { name: 'matricula', type: 'INTEGER', nullable: false, description: 'Matrícula médica' },
          { name: 'especialidad', type: 'VARCHAR', nullable: false, description: 'Especialidad médica' },
        ],
        rows: [
          { cod_empleado: 10, matricula: 7891, especialidad: 'Emergentología y Trauma' },
          { cod_empleado: 20, matricula: 9234, especialidad: 'Cardiología' },
        ],
      },
      {
        name: 'Turno',
        description: 'Guardias horarias de servicio.',
        columns: [
          { name: 'Cod_turno', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del turno' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Franja horaria (Mañana / Tarde / Noche)' },
        ],
        rows: [
          { Cod_turno: 1, nombre: 'Mañana' },
          { Cod_turno: 2, nombre: 'Tarde' },
          { Cod_turno: 3, nombre: 'Noche' },
        ],
      },
      {
        name: 'Prestacion',
        description: 'Despachos y salidas de emergencia realizadas.',
        columns: [
          { name: 'cod_prestacion', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código único de prestación' },
          { name: 'fecha', type: 'DATE', nullable: false, description: 'Fecha del servicio' },
          { name: 'cod_afiliado', type: 'INTEGER', nullable: false, references: { table: 'Afiliado', column: 'cod_afiliado' }, description: 'FK a Afiliado' },
          { name: 'cod_ambulancia', type: 'INTEGER', nullable: false, references: { table: 'Ambulancia', column: 'cod_ambulancia' }, description: 'FK a Ambulancia' },
          { name: 'cod_turno', type: 'INTEGER', nullable: false, references: { table: 'Turno', column: 'Cod_turno' }, description: 'FK a Turno' },
          { name: 'cod_empleadoMedicoAsignado', type: 'INTEGER', nullable: false, references: { table: 'Medico', column: 'cod_empleado' }, description: 'FK a Medico' },
          { name: 'cod_empleadoParamedicoAsignado', type: 'INTEGER', nullable: false, references: { table: 'Personal', column: 'cod_empleado' }, description: 'FK a Personal' },
        ],
        rows: [
          // Ambulancia 101: utilizada el 05/07/2025 en turno mañana (1) Y turno tarde (2)
          { cod_prestacion: 5001, fecha: '2025-07-05', cod_afiliado: 2, cod_ambulancia: 101, cod_turno: 1, cod_empleadoMedicoAsignado: 10, cod_empleadoParamedicoAsignado: 30 },
          { cod_prestacion: 5002, fecha: '2025-07-05', cod_afiliado: 3, cod_ambulancia: 101, cod_turno: 2, cod_empleadoMedicoAsignado: 20, cod_empleadoParamedicoAsignado: 30 },
          // Ambulancia 102: utilizada en TODOS los turnos (1, 2, 3) el día 15/03/2025
          { cod_prestacion: 5003, fecha: '2025-03-15', cod_afiliado: 1, cod_ambulancia: 102, cod_turno: 1, cod_empleadoMedicoAsignado: 10, cod_empleadoParamedicoAsignado: 30 },
          { cod_prestacion: 5004, fecha: '2025-03-15', cod_afiliado: 2, cod_ambulancia: 102, cod_turno: 2, cod_empleadoMedicoAsignado: 10, cod_empleadoParamedicoAsignado: 30 },
          { cod_prestacion: 5005, fecha: '2025-03-15', cod_afiliado: 3, cod_ambulancia: 102, cod_turno: 3, cod_empleadoMedicoAsignado: 10, cod_empleadoParamedicoAsignado: 30 },
          // Prestación en marzo de 2026 para Camilo Sosa
          { cod_prestacion: 5006, fecha: '2026-03-12', cod_afiliado: 3, cod_ambulancia: 101, cod_turno: 1, cod_empleadoMedicoAsignado: 20, cod_empleadoParamedicoAsignado: 30 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce10_a',
        title: 'Inciso a) Ambulancias usadas el 05/07/2025 en Mañana Y Tarde',
        language: 'RA',
        query: "π_{cod_ambulancia}(σ_{fecha = '2025-07-05' ∧ nombre = 'Mañana'}(Prestacion ⋈_{cod_turno = Cod_turno} Turno)) ∩ π_{cod_ambulancia}(σ_{fecha = '2025-07-05' ∧ nombre = 'Tarde'}(Prestacion ⋈_{cod_turno = Cod_turno} Turno))",
        description: 'Intersección relacional entre los móviles operados en turno mañana y tarde.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce10_e_drc',
        title: 'Inciso e) DRC: Afiliados con prestaciones en marzo de 2026',
        language: 'DRC',
        query: "{<dni, nom> | ∃cod_af, fn, ed, cod_p, f, amb, tur, med, par (Afiliado(cod_af, dni, nom, fn, ed) ∧ Prestacion(cod_p, f, cod_af, amb, tur, med, par) ∧ f >= '2026-03-01' ∧ f <= '2026-03-31')}",
        description: 'Cálculo Relacional de Dominios para el inciso e).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce10_d',
        title: 'Inciso d) Médicos que NUNCA atendieron al afiliado DNI=22222222',
        language: 'RA',
        query: "π_{matricula, nombreYApellido}(Medico ⋈ Personal) - π_{matricula, nombreYApellido}(σ_{dni = 22222222}(Afiliado ⋈_{cod_afiliado = cod_afiliado} Prestacion ⋈_{cod_empleadoMedicoAsignado = cod_empleado} Medico ⋈ Personal))",
        description: 'Diferencia de conjuntos para descartar facultativos que asistieron al paciente indicado.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 11: Tránsito, Infracciones y Multas
  {
    id: 'p2c_ej11_transito',
    name: 'P2C Ej 11: Tránsito e Infracciones',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 11 · 5 Tablas',
    description:
      'Policía Caminera y control de tránsito: propietarios, actas de multas, código de infracciones, carnet por puntos y vehículos (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Vehiculo',
        description: 'Parque automotor fiscalizado.',
        columns: [
          { name: 'patente', type: 'VARCHAR', primaryKey: true, nullable: false, description: 'Dominio de la patente (#patente)' },
          { name: 'tipo', type: 'VARCHAR', nullable: false, description: 'Tipo (auto, camión, motocicleta)' },
          { name: 'marca', type: 'VARCHAR', nullable: false, description: 'Marca fabricante' },
          { name: 'modelo', type: 'VARCHAR', nullable: false, description: 'Modelo' },
          { name: 'anio', type: 'INTEGER', nullable: false, description: 'Año de fabricación' },
        ],
        rows: [
          { patente: 'AC 102 DF', tipo: 'auto', marca: 'Toyota', modelo: 'Corolla', anio: 2018 },
          { patente: 'AD 905 GH', tipo: 'camión', marca: 'Scania', modelo: 'R450', anio: 2019 },
          { patente: 'AE 330 JK', tipo: 'motocicleta', marca: 'Honda', modelo: 'Wave 110S', anio: 2021 },
          { patente: 'AF 880 PL', tipo: 'camión', marca: 'Mercedes-Benz', modelo: 'Actros', anio: 2022 },
        ],
      },
      {
        name: 'Persona_Transito',
        description: 'Conductores y titulares de licencia de conducir.',
        columns: [
          { name: 'dni', type: 'INTEGER', primaryKey: true, nullable: false, description: 'DNI del conductor' },
          { name: 'Nombre_y_Apellido', type: 'VARCHAR', nullable: false, description: 'Nombre completo' },
          { name: 'Fecha_Nacimiento', type: 'DATE', nullable: false, description: 'Fecha de nacimiento' },
          { name: 'direccion', type: 'VARCHAR', nullable: false, description: 'Domicilio' },
          { name: 'telefono', type: 'VARCHAR', nullable: false, description: 'Teléfono de contacto' },
          { name: 'Puntos_Carnet', type: 'INTEGER', nullable: false, description: 'Puntos restantes en la licencia' },
        ],
        rows: [
          { dni: 39500100, Nombre_y_Apellido: 'Matías Ledesma', Fecha_Nacimiento: '1996-03-14', direccion: 'Paso 340, Río Cuarto', telefono: '358-4501234', Puntos_Carnet: 16 }, // Exceso veloc. con > 10 puntos
          { dni: 45200300, Nombre_y_Apellido: 'Camila Farías', Fecha_Nacimiento: '2004-09-08', direccion: 'Belgrano 780, Río Cuarto', telefono: '358-4905678', Puntos_Carnet: 18 }, // Menor de 25 años
          { dni: 26800900, Nombre_y_Apellido: 'Gustavo Paoli', Fecha_Nacimiento: '1979-11-23', direccion: 'Cabrera 110, Río Cuarto', telefono: '358-4339900', Puntos_Carnet: 5 },
        ],
      },
      {
        name: 'Propietario',
        description: 'Vínculo dominial de titularidad del automotor.',
        columns: [
          { name: 'patente', type: 'VARCHAR', nullable: false, references: { table: 'Vehiculo', column: 'patente' }, description: 'FK a Vehiculo' },
          { name: 'dni', type: 'INTEGER', nullable: false, references: { table: 'Persona_Transito', column: 'dni' }, description: 'FK a Persona_Transito' },
        ],
        rows: [
          { patente: 'AC 102 DF', dni: 39500100 },
          { patente: 'AD 905 GH', dni: 26800900 },
          { patente: 'AE 330 JK', dni: 45200300 },
          { patente: 'AF 880 PL', dni: 26800900 },
        ],
      },
      {
        name: 'Infraccion',
        description: 'Cuadro tipificado de infracciones y unidades de multa.',
        columns: [
          { name: 'codigo', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código de infracción' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Tipificación de la infracción' },
          { name: 'valor', type: 'DECIMAL', nullable: false, description: 'Monto de la multa en pesos' },
        ],
        rows: [
          { codigo: 1, descripcion: 'Exceso de Velocidad', valor: 85000.0 }, // > 50000
          { codigo: 2, descripcion: 'Luces Bajas Apagadas en Ruta', valor: 60000.0 }, // > 50000
          { codigo: 3, descripcion: 'Conducir alcoholizados en motocicleta', valor: 250000.0 },
          { codigo: 4, descripcion: 'Falta de Matafuegos Reglamentario', valor: 35000.0 },
        ],
      },
      {
        name: 'Multa',
        description: 'Actas de constatación labradas.',
        columns: [
          { name: 'nro_multa', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de acta de multa' },
          { name: 'patente', type: 'VARCHAR', nullable: false, references: { table: 'Vehiculo', column: 'patente' }, description: 'FK a Vehiculo' },
          { name: 'Codigo_Infraccion', type: 'INTEGER', nullable: false, references: { table: 'Infraccion', column: 'codigo' }, description: 'FK a Infraccion' },
          { name: 'dni', type: 'INTEGER', nullable: false, references: { table: 'Persona_Transito', column: 'dni' }, description: 'FK a Persona_Transito' },
          { name: 'hora', type: 'VARCHAR', nullable: false, description: 'Hora de la falta' },
          { name: 'fecha', type: 'DATE', nullable: false, description: 'Fecha del acta' },
          { name: 'lugar', type: 'VARCHAR', nullable: false, description: 'Ubicación geográfica' },
        ],
        rows: [
          // Matías Ledesma: cometió Exceso de Velocidad (1) y tiene 16 puntos
          { nro_multa: 901, patente: 'AC 102 DF', Codigo_Infraccion: 1, dni: 39500100, hora: '10:15', fecha: '2026-06-05', lugar: 'RN 36 km 605' },
          // Camión AD 905 GH: en JUNIO 2026 cometió Exceso de Velocidad (1) y Luces (2) (todas las infracciones > $50000)
          { nro_multa: 902, patente: 'AD 905 GH', Codigo_Infraccion: 1, dni: 26800900, hora: '14:20', fecha: '2026-06-12', lugar: 'RN 8 km 612' },
          { nro_multa: 903, patente: 'AD 905 GH', Codigo_Infraccion: 2, dni: 26800900, hora: '18:45', fecha: '2026-06-18', lugar: 'RN 36 km 590' },
          // Gustavo sancionado más de una vez con la misma infracción (infracción 1)
          { nro_multa: 904, patente: 'AF 880 PL', Codigo_Infraccion: 1, dni: 26800900, hora: '09:00', fecha: '2026-06-25', lugar: 'RN 158 km 220' },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce11_a',
        title: 'Inciso a) Infractores por Exceso de Velocidad con > 10 puntos en carnet',
        language: 'RA',
        query: "π_{dni, Nombre_y_Apellido, Fecha_Nacimiento}(σ_{descripcion = 'Exceso de Velocidad' ∧ Puntos_Carnet > 10}(Persona_Transito ⋈ Multa ⋈_{Codigo_Infraccion = codigo} Infraccion))",
        description: 'Filtra infractores con puntaje elevado en licencia.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce11_e_trc',
        title: 'Inciso e) TRC: Camiones con infracciones en JUNIO de 2026',
        language: 'TRC',
        query: "{ v.patente, v.marca, v.modelo | Vehiculo(v) ∧ v.tipo = 'camión' ∧ ∃m (Multa(m) ∧ m.patente = v.patente ∧ m.fecha >= '2026-06-01' ∧ m.fecha <= '2026-06-30') }",
        description: 'Cálculo Relacional de Tuplas para el inciso e).',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 12: Salud, Municipios y Vacunas
  {
    id: 'p2c_ej12_salud',
    name: 'P2C Ej 12: Salud, Vacunas y Municipios',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 12 · 5 Tablas',
    description:
      'Vigilancia epidemiológica: municipios, provincias, esquema de vacunación, ciudadanos contagiados y cepas virales (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'municipios',
        description: 'Jurisdicciones municipales y provincias asociadas.',
        columns: [
          { name: 'municipio', type: 'VARCHAR', primaryKey: true, nullable: false, description: 'Nombre de la ciudad o localidad' },
          { name: 'provincia', type: 'VARCHAR', nullable: false, description: 'Provincia a la que pertenece' },
        ],
        rows: [
          { municipio: 'Río Cuarto', provincia: 'Córdoba' },
          { municipio: 'Villa María', provincia: 'Córdoba' },
          { municipio: 'Merlo', provincia: 'San Luis' },
          { municipio: 'La Toma', provincia: 'San Luis' },
        ],
      },
      {
        name: 'vacunas',
        description: 'Dosis y plataformas vacunales.',
        columns: [
          { name: 'cod_vacuna', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código de la vacuna' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Nombre del laboratorio o fármaco' },
        ],
        rows: [
          { cod_vacuna: 1, nombre: 'Sputnik V' },
          { cod_vacuna: 2, nombre: 'AstraZeneca' },
          { cod_vacuna: 3, nombre: 'Pfizer BioNTech' },
        ],
      },
      {
        name: 'personas_salud',
        description: 'Padrón de ciudadanos censados por municipio.',
        columns: [
          { name: 'dni', type: 'INTEGER', primaryKey: true, nullable: false, description: 'DNI' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Nombre del ciudadano' },
          { name: 'edad', type: 'INTEGER', nullable: false, description: 'Edad' },
          { name: 'municipio', type: 'VARCHAR', nullable: false, references: { table: 'municipios', column: 'municipio' }, description: 'FK a municipios' },
        ],
        rows: [
          { dni: 31001001, nombre: 'Lucía Giménez', edad: 34, municipio: 'Río Cuarto' },
          { dni: 32002002, nombre: 'Franco Bonetto', edad: 42, municipio: 'Río Cuarto' },
          { dni: 33003003, nombre: 'Renata Rossi', edad: 29, municipio: 'Villa María' },
          { dni: 34004004, nombre: 'Horacio Sosa', edad: 68, municipio: 'Merlo' },
          { dni: 35005005, nombre: 'Valeria Díaz', edad: 21, municipio: 'La Toma' }, // Sin contagio
        ],
      },
      {
        name: 'contagios',
        description: 'Casos confirmados de infección con identificación de cepa.',
        columns: [
          { name: 'dni', type: 'INTEGER', nullable: false, references: { table: 'personas_salud', column: 'dni' }, description: 'FK a personas_salud' },
          { name: 'cepa', type: 'VARCHAR', nullable: false, description: 'Variante genética (Omicron BA.5, Delta, JN.1)' },
        ],
        rows: [
          // En Río Cuarto hay 2 cepas distintas: Omicron y Delta
          { dni: 31001001, cepa: 'Omicron BA.5' },
          { dni: 32002002, cepa: 'Delta' },
          // En Villa María hay Omicron
          { dni: 33003003, cepa: 'Omicron BA.5' },
          // En Merlo hay JN.1
          { dni: 34004004, cepa: 'JN.1' },
          // La Toma no tiene contagiados
        ],
      },
      {
        name: 'vacunados',
        description: 'Registro individual de dosis recibidas.',
        columns: [
          { name: 'dni', type: 'INTEGER', nullable: false, references: { table: 'personas_salud', column: 'dni' }, description: 'FK a personas_salud' },
          { name: 'cod_vacuna', type: 'INTEGER', nullable: false, references: { table: 'vacunas', column: 'cod_vacuna' }, description: 'FK a vacunas' },
        ],
        rows: [
          { dni: 31001001, cod_vacuna: 3 },
          { dni: 32002002, cod_vacuna: 2 },
          { dni: 33003003, cod_vacuna: 3 },
          { dni: 34004004, cod_vacuna: 1 },
          { dni: 35005005, cod_vacuna: 3 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce12_a',
        title: 'Inciso a) Personas contagiadas con provincia correspondiente',
        language: 'RA',
        query: 'π_{dni, nombre, provincia}(contagios ⋈ personas_salud ⋈ municipios)',
        description: 'Join natural para enriquecer los casos positivos con la jurisdicción provincial.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce12_b',
        title: 'Inciso b) Municipios SIN contagiados',
        language: 'RA',
        query: 'π_{municipio}(municipios) - π_{municipio}(contagios ⋈ personas_salud)',
        description: 'Diferencia relacional para identificar localidades libres de casos (La Toma).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce12_e_drc',
        title: 'Inciso e) DRC: Personas contagiadas con provincia',
        language: 'DRC',
        query: '{<dni, nom, prov> | ∃ed, mun, cepa (personas_salud(dni, nom, ed, mun) ∧ contagios(dni, cepa) ∧ municipios(mun, prov))}',
        description: 'Cálculo Relacional de Dominios para el inciso a).',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 13: Seguridad y Delitos
  {
    id: 'p2c_ej13_delitos',
    name: 'P2C Ej 13: Seguridad y Delitos',
    category: 'Práctico 2 Compl.',
    badge: 'P2C Ej 13 · 3 Tablas',
    description:
      'Sumarios judiciales y comisarías: tipificación penal de delitos, denunciantes, damnificados y actas radicadas (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'delitos',
        description: 'Catálogo de tipificaciones penales.',
        columns: [
          { name: 'cod_delito', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del tipo de delito' },
          { name: 'nombre_delito', type: 'VARCHAR', nullable: false, description: 'Figura legal tipificada' },
        ],
        rows: [
          { cod_delito: 1, nombre_delito: 'Robo calificado' },
          { cod_delito: 2, nombre_delito: 'Estafa telefónica' },
          { cod_delito: 3, nombre_delito: 'Hurto simple' },
          { cod_delito: 4, nombre_delito: 'Daño a la propiedad' },
        ],
      },
      {
        name: 'personas_seguridad',
        description: 'Padrón de ciudadanos denunciantes y damnificados.',
        columns: [
          { name: 'dni', type: 'INTEGER', primaryKey: true, nullable: false, description: 'DNI del ciudadano' },
          { name: 'nombre_persona', type: 'VARCHAR', nullable: false, description: 'Nombre completo' },
        ],
        rows: [
          { dni: 29800100, nombre_persona: 'Mariela Funes' },
          { dni: 36700200, nombre_persona: 'Luciano Barrientos' },
          { dni: 40100300, nombre_persona: 'Florencia Domínguez' },
          { dni: 42900400, nombre_persona: 'Germán Godoy' },
        ],
      },
      {
        name: 'denuncias',
        description: 'Actas de denuncias radicadas en sedes policiales.',
        columns: [
          { name: 'fecha_denuncia', type: 'DATE', nullable: false, description: 'Fecha de la denuncia' },
          { name: 'dni', type: 'INTEGER', nullable: false, references: { table: 'personas_seguridad', column: 'dni' }, description: 'FK a personas_seguridad' },
          { name: 'cod_delito', type: 'INTEGER', nullable: false, references: { table: 'delitos', column: 'cod_delito' }, description: 'FK a delitos' },
        ],
        rows: [
          // Mariela Funes denunció en 2026 y sufrió más de un delito (Robo y Estafa)
          { fecha_denuncia: '2026-02-14', dni: 29800100, cod_delito: 1 },
          { fecha_denuncia: '2026-05-20', dni: 29800100, cod_delito: 2 },
          // Luciano Barrientos denunció en 2026
          { fecha_denuncia: '2026-04-10', dni: 36700200, cod_delito: 3 },
          // Florencia Domínguez denunció en 2025
          { fecha_denuncia: '2025-11-03', dni: 40100300, cod_delito: 1 },
          // Delito 4 (Daño a la propiedad) no tuvo denuncias en 2026
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p2ce13_a',
        title: 'Inciso a) Personas que tuvieron denuncias este año (2026)',
        language: 'RA',
        query: "π_{dni, nombre_persona}(σ_{fecha_denuncia >= '2026-01-01' ∧ fecha_denuncia <= '2026-12-31'}(denuncias ⋈ personas_seguridad))",
        description: 'Filtrado por año 2026 sobre denuncias recibidas.',
        difficulty: 'Básico',
      },
      {
        id: 'p2ce13_c',
        title: 'Inciso c) Delitos que NO tuvieron denuncias este año (2026)',
        language: 'RA',
        query: "π_{cod_delito, nombre_delito}(delitos) - π_{cod_delito, nombre_delito}(σ_{fecha_denuncia >= '2026-01-01' ∧ fecha_denuncia <= '2026-12-31'}(denuncias ⋈ delitos))",
        description: 'Diferencia relacional para tipificaciones sin denuncias registradas en 2026 (Daño a la propiedad).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p2ce13_e_trc',
        title: 'Inciso e) TRC: Personas que sufrieron delitos con detalle',
        language: 'TRC',
        query: '{ p.dni, p.nombre_persona, del.nombre_delito | personas_seguridad(p) ∧ delitos(del) ∧ ∃d (denuncias(d) ∧ d.dni = p.dni ∧ d.cod_delito = del.cod_delito) }',
        description: 'Cálculo Relacional de Tuplas para desglosar la denuncia.',
        difficulty: 'Intermedio',
      },
    ],
  },
];
