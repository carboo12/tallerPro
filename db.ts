import initSqlJs, { Database } from 'sql.js';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'tallerpro.sqlite');
let db: Database;

export async function initDB(): Promise<Database> {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
    createSchema();
    seedData();
    saveDB();
  }

  return db;
}

export function getDB(): Database {
  if (!db) throw new Error('Database not initialized. Call initDB() first.');
  return db;
}

export function saveDB(): void {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function createSchema(): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      rol TEXT NOT NULL CHECK(rol IN ('ADMIN','RECEPCION','TECNICO')),
      activo INTEGER NOT NULL DEFAULT 1,
      avatar_url TEXT
    );

    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_completo TEXT NOT NULL,
      telefono TEXT NOT NULL,
      email TEXT DEFAULT '',
      direccion TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS productos_inventario (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo_barras TEXT,
      nombre TEXT NOT NULL,
      descripcion TEXT DEFAULT '',
      precio_venta REAL NOT NULL,
      costo_compra REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      stock_minimo INTEGER NOT NULL DEFAULT 2,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS servicios_catalogo (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_servicio TEXT NOT NULL,
      descripcion TEXT DEFAULT '',
      precio_base REAL
    );

    CREATE TABLE IF NOT EXISTS equipos_recepcion (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo_ticket TEXT NOT NULL,
      cliente_id INTEGER NOT NULL,
      tipo_equipo TEXT NOT NULL,
      marca TEXT NOT NULL,
      modelo TEXT NOT NULL,
      serie_imei TEXT DEFAULT '',
      motivo_ingreso TEXT NOT NULL,
      foto_url TEXT DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'RECIBIDO',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    );

    CREATE TABLE IF NOT EXISTS ordenes_trabajo (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      equipo_id INTEGER NOT NULL UNIQUE,
      tecnico_id INTEGER,
      tecnico_nombre TEXT DEFAULT 'No asignado',
      subtotal REAL NOT NULL DEFAULT 0,
      descuento REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL DEFAULT 0,
      estado_pago TEXT NOT NULL DEFAULT 'PENDIENTE',
      notas_tecnicas TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (equipo_id) REFERENCES equipos_recepcion(id)
    );

    CREATE TABLE IF NOT EXISTS orden_detalles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orden_id INTEGER NOT NULL,
      tipo_item TEXT NOT NULL CHECK(tipo_item IN ('PRODUCTO','SERVICIO')),
      producto_id INTEGER,
      servicio_id INTEGER,
      descripcion_item TEXT NOT NULL,
      cantidad INTEGER NOT NULL DEFAULT 1,
      precio_unitario REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE
    );
  `);
}

function seedData(): void {
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  // Usuarios
  db.run(`INSERT INTO usuarios (id, nombre, email, password_hash, rol, activo, avatar_url) VALUES (1, 'Sofía Castro', 'admin@taller.com', '123456', 'ADMIN', 1, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150')`);
  db.run(`INSERT INTO usuarios (id, nombre, email, password_hash, rol, activo, avatar_url) VALUES (2, 'David Morales', 'recepcion@taller.com', '123456', 'RECEPCION', 1, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150')`);
  db.run(`INSERT INTO usuarios (id, nombre, email, password_hash, rol, activo, avatar_url) VALUES (3, 'Mateo Ruiz', 'tecnico@taller.com', '123456', 'TECNICO', 1, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150')`);

  // Clientes
  db.run(`INSERT INTO clientes (id, nombre_completo, telefono, email, direccion, created_at) VALUES (1, 'Carlos Mendoza', '+52 55 1234 5678', 'carlos.mendoza@email.com', 'Av. Insurgentes Sur 452, CDMX', '2026-07-20 10:00:00')`);
  db.run(`INSERT INTO clientes (id, nombre_completo, telefono, email, direccion, created_at) VALUES (2, 'Ana Lucía Gómez', '+52 55 9876 5432', 'ana.gomez@gmail.com', 'Calle Reforma 120, Monterrey', '2026-07-21 11:30:00')`);
  db.run(`INSERT INTO clientes (id, nombre_completo, telefono, email, direccion, created_at) VALUES (3, 'Roberto Silva', '+52 33 4455 6677', 'rsilva.tech@outlook.com', 'Col. Americana 88, Guadalajara', '2026-07-22 15:10:00')`);

  // Productos
  db.run(`INSERT INTO productos_inventario (id, codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo, created_at) VALUES (1, '75010001001', 'Pantalla OLED iPhone 13 Original', 'Módulo de pantalla táctil OLED de reemplazo grado A+', 2450.00, 1400.00, 8, 3, '2026-07-15')`);
  db.run(`INSERT INTO productos_inventario (id, codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo, created_at) VALUES (2, '75010001002', 'Batería Litio Samsung S21 4000mAh', 'Repuesto de batería de alta capacidad con IC chip de protección', 850.00, 420.00, 12, 4, '2026-07-15')`);
  db.run(`INSERT INTO productos_inventario (id, codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo, created_at) VALUES (3, '75010001003', 'Pasta Térmica Noctua NT-H2 3.5g', 'Compuesto térmico de alto rendimiento para procesadores y GPUs', 380.00, 190.00, 2, 5, '2026-07-16')`);
  db.run(`INSERT INTO productos_inventario (id, codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo, created_at) VALUES (4, '75010001004', 'SSD NVMe M.2 1TB Kingston NV2', 'Unidad de estado sólido alta velocidad 3500MB/s', 1290.00, 850.00, 15, 3, '2026-07-16')`);
  db.run(`INSERT INTO productos_inventario (id, codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo, created_at) VALUES (5, '75010001005', 'Pin de Carga USB-C Universal SMT', 'Conector de puerto de carga rápida USB-C hembra', 120.00, 25.00, 45, 10, '2026-07-17')`);

  // Servicios
  db.run(`INSERT INTO servicios_catalogo (id, nombre_servicio, descripcion, precio_base) VALUES (1, 'Mantenimiento Preventivo / Limpieza Térmica', 'Soplado de polvo, cambio de pasta térmica de alto nivel y lubricación de ventiladores', 450.00)`);
  db.run(`INSERT INTO servicios_catalogo (id, nombre_servicio, descripcion, precio_base) VALUES (2, 'Diagnóstico Técnico y Evaluación Especializada', 'Inspección con multímetro, cámara térmica y prueba de osciloscopio', NULL)`);
  db.run(`INSERT INTO servicios_catalogo (id, nombre_servicio, descripcion, precio_base) VALUES (3, 'Reballing / Reparación de Cortocircuito en Placa', 'Micro-soldadura BGA y reemplazo de capacitores SMDs en tarjeta madre', NULL)`);
  db.run(`INSERT INTO servicios_catalogo (id, nombre_servicio, descripcion, precio_base) VALUES (4, 'Limpieza de Puerto de Carga y Sulfatación', 'Desoxidación con alcohol isopropílico e inspección microscópica', 300.00)`);
  db.run(`INSERT INTO servicios_catalogo (id, nombre_servicio, descripcion, precio_base) VALUES (5, 'Formateo, Reinstalación de SO y Reanimación BIOS', 'Respaldo de información, instalación limpia y drivers oficiales', 600.00)`);

  // Equipos recepcion
  db.run(`INSERT INTO equipos_recepcion (id, codigo_ticket, cliente_id, tipo_equipo, marca, modelo, serie_imei, motivo_ingreso, foto_url, estado, created_at, updated_at) VALUES (1, 'TCK-2026-0001', 1, 'Celular', 'Apple', 'iPhone 13', '354892019283741', 'Pantalla estrellada por caída. El táctil responde intermitentemente en la parte superior.', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600', 'EN_DIAGNOSTICO', '2026-07-25 09:30:00', '2026-07-25 10:15:00')`);
  db.run(`INSERT INTO equipos_recepcion (id, codigo_ticket, cliente_id, tipo_equipo, marca, modelo, serie_imei, motivo_ingreso, foto_url, estado, created_at, updated_at) VALUES (2, 'TCK-2026-0002', 2, 'Laptop', 'ASUS', 'ROG Strix G15', 'SN-98230192-AS', 'Se apaga a los 10 minutos de jugar por sobrecalentamiento. Ruido fuerte en ventilador CPU.', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600', 'RECIBIDO', '2026-07-25 11:00:00', '2026-07-25 11:00:00')`);
  db.run(`INSERT INTO equipos_recepcion (id, codigo_ticket, cliente_id, tipo_equipo, marca, modelo, serie_imei, motivo_ingreso, foto_url, estado, created_at, updated_at) VALUES (3, 'TCK-2026-0003', 3, 'Consola', 'Sony', 'PlayStation 5', 'PS5-8839201-MX', 'No da video por HDMI. El conector interno se observa flojo y con pines doblados.', 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600', 'REPARADO', '2026-07-24 16:20:00', '2026-07-25 14:00:00')`);

  // Ordenes de trabajo
  db.run(`INSERT INTO ordenes_trabajo (id, equipo_id, tecnico_id, tecnico_nombre, subtotal, descuento, total, estado_pago, notas_tecnicas, created_at, updated_at) VALUES (1, 1, 3, 'Mateo Ruiz', 2900.00, 100.00, 2800.00, 'PENDIENTE', 'Se verificó daño estructural en glass. Tarjeta madre intacta sin sulfatación. Se requiere cambio de módulo OLED y calibración True Tone.', '2026-07-25 10:15:00', '2026-07-25 12:00:00')`);
  db.run(`INSERT INTO ordenes_trabajo (id, equipo_id, tecnico_id, tecnico_nombre, subtotal, descuento, total, estado_pago, notas_tecnicas, created_at, updated_at) VALUES (2, 2, 3, 'Mateo Ruiz', 0.00, 0.00, 0.00, 'PENDIENTE', 'Pendiente desensamble e inspección microscópica.', '2026-07-25 11:05:00', '2026-07-25 11:05:00')`);
  db.run(`INSERT INTO ordenes_trabajo (id, equipo_id, tecnico_id, tecnico_nombre, subtotal, descuento, total, estado_pago, notas_tecnicas, created_at, updated_at) VALUES (3, 3, 3, 'Mateo Ruiz', 1850.00, 50.00, 1800.00, 'PAGADO', 'Reemplazo exitoso de puerto HDMI BGA 2.1 con micro-soldadura. Pruebas de estrés a 4K 120Hz superadas satisfactoriamente.', '2026-07-24 16:30:00', '2026-07-25 14:05:00')`);

  // Orden detalles
  db.run(`INSERT INTO orden_detalles (id, orden_id, tipo_item, producto_id, servicio_id, descripcion_item, cantidad, precio_unitario, subtotal) VALUES (1, 1, 'PRODUCTO', 1, NULL, 'Pantalla OLED iPhone 13 Original', 1, 2450.00, 2450.00)`);
  db.run(`INSERT INTO orden_detalles (id, orden_id, tipo_item, producto_id, servicio_id, descripcion_item, cantidad, precio_unitario, subtotal) VALUES (2, 1, 'SERVICIO', NULL, 1, 'Mantenimiento Preventivo / Limpieza Térmica', 1, 450.00, 450.00)`);
  db.run(`INSERT INTO orden_detalles (id, orden_id, tipo_item, producto_id, servicio_id, descripcion_item, cantidad, precio_unitario, subtotal) VALUES (3, 3, 'SERVICIO', NULL, 3, 'Reballing / Reemplazo Puerto HDMI PS5 (Valoración técnica)', 1, 1850.00, 1850.00)`);
}
