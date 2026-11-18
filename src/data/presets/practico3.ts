import type { DatabasePreset } from '../../types/database.ts';

export const PRACTICO3_PRESETS: DatabasePreset[] = [
  // Ejercicio 1: Facturación y Ventas
  {
    id: 'p3_ej1_facturacion',
    name: 'P3 Ej 1: Facturación y Clientes',
    category: 'Práctico 3 (SQL)',
    badge: 'P3 Ej 1 · 4 Tablas',
    description:
      'Sistema comercial de facturación: clientes, catálogo de productos con precios, cabeceras de facturas e ítems con cantidades vendidas (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Cliente_Facturacion',
        description: 'Clientes registrados en la cartera comercial.',
        columns: [
          { name: 'nro_cliente', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de cliente' },
          { name: 'apellido', type: 'VARCHAR', nullable: false, description: 'Apellido' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Nombre' },
          { name: 'direccion', type: 'VARCHAR', nullable: false, description: 'Domicilio' },
          { name: 'telefono', type: 'VARCHAR', nullable: false, description: 'Teléfono de contacto' },
        ],
        rows: [
          { nro_cliente: 1, apellido: 'Zapata', nombre: 'Gonzalo', direccion: 'San Martín 150, Río Cuarto', telefono: '358-4620101' },
          { nro_cliente: 2, apellido: 'Alberdi', nombre: 'Carla', direccion: 'Bv. Ameghino 420, Río Cuarto', telefono: '358-4780202' },
          { nro_cliente: 3, apellido: 'Méndez', nombre: 'Joaquín', direccion: 'Belgrano 890, Río Cuarto', telefono: '358-4110303' },
          { nro_cliente: 4, apellido: 'Benítez', nombre: 'Valeria', direccion: 'Sobremonte 310, Río Cuarto', telefono: '358-4990404' }, // Sin facturas asociadas
        ],
      },
      {
        name: 'Producto_Facturacion',
        description: 'Lista de precios y catálogo de mercaderías.',
        columns: [
          { name: 'cod_producto', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del producto' },
          { name: 'descripcion', type: 'VARCHAR', nullable: false, description: 'Denominación comercial' },
          { name: 'precio', type: 'DECIMAL', nullable: false, description: 'Precio unitario en pesos' },
        ],
        rows: [
          { cod_producto: 101, descripcion: 'Monitor Gamer 24 pulg IPS 165Hz', precio: 195000.0 }, // > 150000
          { cod_producto: 102, descripcion: 'Teclado Mecánico RGB Switch Red', precio: 68000.0 },  // < 150000
          { cod_producto: 103, descripcion: 'Mouse Inalámbrico Óptico 1600DPI', precio: 24500.0 }, // < 150000
          { cod_producto: 104, descripcion: 'Impresora Multifunción Wi-Fi', precio: 142000.0 },     // < 150000
          { cod_producto: 105, descripcion: 'Disco Sólido SSD NVMe 1TB Gen4', precio: 120000.0 },   // < 150000, NUNCA vendido
        ],
      },
      {
        name: 'Factura',
        description: 'Cabecera de facturas emitidas.',
        columns: [
          { name: 'nro_factura', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número de factura' },
          { name: 'nro_cliente', type: 'INTEGER', nullable: false, references: { table: 'Cliente_Facturacion', column: 'nro_cliente' }, description: 'FK a Cliente_Facturacion' },
          { name: 'fecha', type: 'DATE', nullable: false, description: 'Fecha de emisión' },
          { name: 'monto', type: 'DECIMAL', nullable: false, description: 'Total facturado en pesos' },
        ],
        rows: [
          { nro_factura: 1001, nro_cliente: 1, fecha: '2026-03-05', monto: 263000.0 },
          { nro_factura: 1002, nro_cliente: 2, fecha: '2026-03-12', monto: 97000.0 },
          { nro_factura: 1003, nro_cliente: 3, fecha: '2026-03-18', monto: 142000.0 },
          { nro_factura: 1004, nro_cliente: 1, fecha: '2026-04-02', monto: 49000.0 },
        ],
      },
      {
        name: 'ItemFactura',
        description: 'Renglones y líneas de detalle de las facturas.',
        columns: [
          { name: 'cod_producto', type: 'INTEGER', nullable: false, references: { table: 'Producto_Facturacion', column: 'cod_producto' }, description: 'FK a Producto_Facturacion' },
          { name: 'nro_factura', type: 'INTEGER', nullable: false, references: { table: 'Factura', column: 'nro_factura' }, description: 'FK a Factura' },
          { name: 'cantidad', type: 'INTEGER', nullable: false, description: 'Cantidad de unidades facturadas' },
          { name: 'precio', type: 'DECIMAL', nullable: false, description: 'Precio unitario histórico' },
        ],
        rows: [
          // Factura 1001 (Gonzalo Zapata)
          { cod_producto: 101, nro_factura: 1001, cantidad: 1, precio: 195000.0 },
          { cod_producto: 102, nro_factura: 1001, cantidad: 1, precio: 68000.0 },
          // Factura 1002 (Carla Alberdi) -> Teclado (102) con 1 unidad, Mouse (103) con 3 unidades (> 2 unidades)
          { cod_producto: 102, nro_factura: 1002, cantidad: 1, precio: 68000.0 },
          { cod_producto: 103, nro_factura: 1002, cantidad: 3, precio: 24500.0 },
          // Factura 1003 (Joaquín Méndez) -> Impresora (104) con 1 unidad
          { cod_producto: 104, nro_factura: 1003, cantidad: 1, precio: 142000.0 },
          // Factura 1004 (Gonzalo Zapata) -> Mouse (103) con 2 unidades
          { cod_producto: 103, nro_factura: 1004, cantidad: 2, precio: 24500.0 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p3e1_a',
        title: 'Inciso a) Productos con precios menores a $150.000',
        language: 'SQL_DML',
        query: 'SELECT cod_producto, descripcion, precio FROM Producto_Facturacion WHERE precio < 150000 ORDER BY precio ASC;',
        description: 'Filtra productos con precio inferior al valor de referencia solicitado.',
        difficulty: 'Básico',
      },
      {
        id: 'p3e1_b',
        title: 'Inciso b) Productos con más de 2 unidades vendidas en alguna factura',
        language: 'SQL_DML',
        query: 'SELECT DISTINCT p.cod_producto, p.descripcion FROM Producto_Facturacion p JOIN ItemFactura i ON p.cod_producto = i.cod_producto WHERE i.cantidad > 2 ORDER BY p.descripcion ASC;',
        description: 'Join con renglones de factura filtrando por cantidad vendida estrictamente mayor a 2.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p3e1_c',
        title: 'Inciso c) Clientes sin ventas (sin facturas asociadas)',
        language: 'SQL_DML',
        query: 'SELECT c.nro_cliente, c.apellido, c.nombre, c.direccion, c.telefono FROM Cliente_Facturacion c LEFT JOIN Factura f ON c.nro_cliente = f.nro_cliente WHERE f.nro_factura IS NULL ORDER BY c.apellido DESC, c.nombre DESC;',
        description: 'Identifica clientes sin compras mediante Left Join y comprobación de clave nula.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p3e1_d',
        title: 'Inciso d) Productos que NO se han vendido nunca',
        language: 'SQL_DML',
        query: 'SELECT p.cod_producto, p.descripcion, p.precio FROM Producto_Facturacion p LEFT JOIN ItemFactura i ON p.cod_producto = i.cod_producto WHERE i.nro_factura IS NULL;',
        description: 'Detecta mercaderías en catálogo sin ninguna salida registrada (Disco SSD 105).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p3e1_e',
        title: 'Inciso e) Clientes con sus ventas (incluyendo clientes sin facturas)',
        language: 'SQL_DML',
        query: 'SELECT c.nro_cliente, c.apellido, c.nombre, f.nro_factura, f.fecha, f.monto FROM Cliente_Facturacion c LEFT JOIN Factura f ON c.nro_cliente = f.nro_cliente ORDER BY c.nro_cliente, f.fecha;',
        description: 'Outer join completo de clientes hacia sus facturas.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p3e1_ra_a',
        title: 'Álgebra Relacional: Inciso a) Productos < $150.000',
        language: 'RA',
        query: 'σ_{precio < 150000}(Producto_Facturacion)',
        description: 'Equivalente formal en Álgebra Relacional del inciso a).',
        difficulty: 'Básico',
      },
      {
        id: 'p3e1_ra_d',
        title: 'Álgebra Relacional: Inciso d) Productos nunca vendidos',
        language: 'RA',
        query: 'π_{cod_producto, descripcion, precio}(Producto_Facturacion) - π_{cod_producto, descripcion, precio}(Producto_Facturacion ⋈ ItemFactura)',
        description: 'Diferencia relacional para aislar artículos no facturados.',
        difficulty: 'Intermedio',
      },
    ],
  },

  // Ejercicio 3: Alumnos y Talleres
  {
    id: 'p3_ej3_talleres',
    name: 'P3 Ej 3: Alumnos y Talleres',
    category: 'Práctico 3 (SQL)',
    badge: 'P3 Ej 3 · 3 Tablas',
    description:
      'Capacitación y formación técnica: alumnos, talleres extracurriculares con duración en horas y actas de participación (UNRC Bases de Datos 3384).',
    tables: [
      {
        name: 'Alumno_Taller',
        description: 'Padrón de estudiantes inscriptos a formación técnica.',
        columns: [
          { name: 'nro_alumno', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Número identificador del alumno' },
          { name: 'dni', type: 'INTEGER', nullable: false, description: 'Documento Nacional de Identidad' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Nombre' },
          { name: 'apellido', type: 'VARCHAR', nullable: false, description: 'Apellido' },
          { name: 'sexo', type: 'VARCHAR', nullable: false, description: 'Género (M / F / X)' },
        ],
        rows: [
          { nro_alumno: 1, dni: 43100200, nombre: 'Julieta', apellido: 'Paz', sexo: 'F' },
          { nro_alumno: 2, dni: 42350800, nombre: 'Tomás', apellido: 'Giraudo', sexo: 'M' },
          { nro_alumno: 3, dni: 44900100, nombre: 'Santiago', apellido: 'Baudracco', sexo: 'M' },
          { nro_alumno: 4, dni: 45200450, nombre: 'Milagros', apellido: 'Cano', sexo: 'F' }, // Sin talleres realizados
        ],
      },
      {
        name: 'Taller',
        description: 'Oferta de talleres formativos y su carga horaria.',
        columns: [
          { name: 'codigo_taller', type: 'INTEGER', primaryKey: true, nullable: false, description: 'Código del taller' },
          { name: 'nombre', type: 'VARCHAR', nullable: false, description: 'Nombre temático del taller' },
          { name: 'duracion', type: 'INTEGER', nullable: false, description: 'Duración total en horas reloj' },
        ],
        rows: [
          { codigo_taller: 10, nombre: 'Introducción a Docker y Contenedores', duracion: 30 },
          { codigo_taller: 20, nombre: 'Desarrollo Web Fullstack con React', duracion: 60 },
          { codigo_taller: 30, nombre: 'Bases de Datos Relacionales y SQL', duracion: 45 },
          { codigo_taller: 40, nombre: 'Computación en la Nube con Kubernetes', duracion: 50 }, // Taller sin inscriptos
        ],
      },
      {
        name: 'Realiza_Taller',
        description: 'Matriculaciones de alumnos a cada taller formativo.',
        columns: [
          { name: 'nro_alumno', type: 'INTEGER', nullable: false, references: { table: 'Alumno_Taller', column: 'nro_alumno' }, description: 'FK a Alumno_Taller' },
          { name: 'codigo_taller', type: 'INTEGER', nullable: false, references: { table: 'Taller', column: 'codigo_taller' }, description: 'FK a Taller' },
        ],
        rows: [
          { nro_alumno: 1, codigo_taller: 10 },
          { nro_alumno: 1, codigo_taller: 20 },
          { nro_alumno: 2, codigo_taller: 20 },
          { nro_alumno: 2, codigo_taller: 30 },
          { nro_alumno: 3, codigo_taller: 10 },
        ],
      },
    ],
    sampleQueries: [
      {
        id: 'p3e3_ra_sel_proj',
        title: 'Álgebra: Selección y Proyección de alumnas mujeres',
        language: 'RA',
        query: "π_{nro_alumno, nombre, apellido}(σ_{sexo = 'F'}(Alumno_Taller))",
        description: 'Selecciona alumnas de género femenino y proyecta sus datos.',
        difficulty: 'Básico',
      },
      {
        id: 'p3e3_ra_join',
        title: 'Álgebra: Alumnos que realizan talleres de duración > 40 hs',
        language: 'RA',
        query: 'π_{nombre, apellido, duracion}(σ_{duracion > 40}(Alumno_Taller ⋈ Realiza_Taller ⋈ Taller))',
        description: 'Join natural triple filtrando por duración de capacitación mayor a 40 horas.',
        difficulty: 'Intermedio',
      },
      {
        id: 'p3e3_ra_diff',
        title: 'Álgebra: Alumnos que NO realizan ningún taller (Diferencia)',
        language: 'RA',
        query: 'π_{nro_alumno, nombre, apellido}(Alumno_Taller) - π_{nro_alumno, nombre, apellido}(Alumno_Taller ⋈ Realiza_Taller)',
        description: 'Diferencia de conjuntos para detectar alumnos sin cursos (Milagros Cano).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p3e3_sql_left',
        title: 'SQL: Left Join alumnos y talleres (incluyendo sin inscripción)',
        language: 'SQL_DML',
        query: 'SELECT a.nro_alumno, a.nombre, a.apellido, t.nombre AS taller, t.duracion FROM Alumno_Taller a LEFT JOIN Realiza_Taller r ON a.nro_alumno = r.nro_alumno LEFT JOIN Taller t ON r.codigo_taller = t.codigo_taller ORDER BY a.nro_alumno;',
        description: 'Resolución SQL con Outer Join solicitada en el inciso b).',
        difficulty: 'Intermedio',
      },
      {
        id: 'p3e3_sql_talleres_sin_alumnos',
        title: 'SQL: Talleres que no tienen ningún alumno registrado',
        language: 'SQL_DML',
        query: 'SELECT t.codigo_taller, t.nombre, t.duracion FROM Taller t LEFT JOIN Realiza_Taller r ON t.codigo_taller = r.codigo_taller WHERE r.nro_alumno IS NULL;',
        description: 'Encuentra cursos vacantes (Kubernetes).',
        difficulty: 'Básico',
      },
    ],
  },
];
