import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { initDB, getDB, saveDB, resetDataDB, restoreDBFromBuffer, registrarLog } from './db';




const app = express();
const PORT = 8081;

app.use(express.json({ limit: '15mb' }));

// ==========================================
// HELPERS
// ==========================================

function now() {
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

function updateOrdenTotals(ordenId: number) {
  const db = getDB();
  const row = db.exec(`SELECT COALESCE(SUM(cantidad * precio_unitario), 0) as subtotal FROM orden_detalles WHERE orden_id = ${ordenId}`);
  const subtotal = row.length > 0 ? Number(row[0].values[0][0]) : 0;
  const orden = db.exec(`SELECT descuento FROM ordenes_trabajo WHERE id = ${ordenId}`);
  const descuento = orden.length > 0 ? Number(orden[0].values[0][0]) : 0;
  const total = Math.max(0, Number((subtotal - descuento).toFixed(2)));
  db.run(`UPDATE ordenes_trabajo SET subtotal = ?, total = ?, updated_at = ? WHERE id = ?`, [subtotal, total, now(), ordenId]);
  saveDB();
}

function getOne(sql: string, params: any[] = []): any | null {
  const db = getDB();
  const result = db.exec(sql, params);
  if (result.length === 0 || result[0].values.length === 0) return null;
  const cols = result[0].columns;
  const vals = result[0].values[0];
  const obj: any = {};
  cols.forEach((col, i) => { obj[col] = vals[i]; });
  return obj;
}

function getAll(sql: string, params: any[] = []): any[] {
  const db = getDB();
  const result = db.exec(sql, params);
  if (result.length === 0) return [];
  const cols = result[0].columns;
  return result[0].values.map(row => {
    const obj: any = {};
    cols.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });
}

// ==========================================
// API REST ENDPOINTS (/api/v1/...)
// ==========================================

// 1. AUTENTICACIÓN
app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = getOne(`SELECT * FROM usuarios WHERE LOWER(email) = LOWER(?)`, [email || '']);

  if (!user) {
    return res.status(401).json({ error: 'Usuario no encontrado' });
  }

  registrarLog(user.id, user.nombre, 'INICIO_SESION', `Inicio de sesión exitoso como rol ${user.rol}`);

  return res.json({
    token: `jwt_mock_token_${user.id}_${Date.now()}`,
    usuario: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      avatar_url: user.avatar_url
    }
  });
});


app.get('/api/v1/auth/me', (_req, res) => {
  const user = getOne(`SELECT * FROM usuarios WHERE id = 1`);
  res.json({ usuario: user });
});

// 2. CLIENTES
app.get('/api/v1/clientes', (req, res) => {
  const { query } = req.query;
  let sql = `SELECT * FROM clientes`;
  const params: any[] = [];

  if (query) {
    const q = `%${query}%`;
    sql += ` WHERE LOWER(nombre_completo) LIKE LOWER(?) OR telefono LIKE ? OR LOWER(email) LIKE LOWER(?)`;
    params.push(q, q, q);
  }

  sql += ` ORDER BY id DESC`;
  res.json(getAll(sql, params));
});

app.post('/api/v1/clientes', (req, res) => {
  const { nombre_completo, telefono, email, direccion } = req.body;
  if (!nombre_completo || !telefono) {
    return res.status(400).json({ error: 'Nombre completo y teléfono son obligatorios.' });
  }

  const db = getDB();
  db.run(
    `INSERT INTO clientes (nombre_completo, telefono, email, direccion, created_at) VALUES (?, ?, ?, ?, ?)`,
    [nombre_completo, telefono, email || '', direccion || '', now()]
  );
  saveDB();

  const created = getOne(`SELECT * FROM clientes ORDER BY id DESC LIMIT 1`);
  registrarLog(null, 'Usuario', 'CREAR_CLIENTE', `Registro de cliente #${created.id}: ${created.nombre_completo}`);
  res.status(201).json(created);
});

app.patch('/api/v1/clientes/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDB();
  const cliente = getOne(`SELECT * FROM clientes WHERE id = ?`, [id]);
  if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

  const { nombre_completo, telefono, email, direccion } = req.body;
  const fields: string[] = [];
  const values: any[] = [];

  if (nombre_completo != null) { fields.push('nombre_completo = ?'); values.push(nombre_completo); }
  if (telefono != null) { fields.push('telefono = ?'); values.push(telefono); }
  if (email != null) { fields.push('email = ?'); values.push(email); }
  if (direccion != null) { fields.push('direccion = ?'); values.push(direccion); }

  if (fields.length > 0) {
    values.push(id);
    db.run(`UPDATE clientes SET ${fields.join(', ')} WHERE id = ?`, values);
    saveDB();
    registrarLog(null, 'Usuario', 'EDITAR_CLIENTE', `Actualización de cliente #${id}: ${nombre_completo || cliente.nombre_completo}`);
  }

  res.json(getOne(`SELECT * FROM clientes WHERE id = ?`, [id]));
});

app.delete('/api/v1/clientes/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDB();
  const cliente = getOne(`SELECT * FROM clientes WHERE id = ?`, [id]);
  if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

  // Check if has active equipos
  const equipos = getAll(`SELECT id FROM equipos_recepcion WHERE cliente_id = ?`, [id]);
  if (equipos.length > 0) {
    return res.status(400).json({ error: `No se puede eliminar: el cliente tiene ${equipos.length} equipo(s) registrado(s).` });
  }

  db.run(`DELETE FROM clientes WHERE id = ?`, [id]);
  saveDB();
  registrarLog(null, 'Usuario', 'ELIMINAR_CLIENTE', `Eliminación de cliente #${id}: ${cliente.nombre_completo}`);
  res.json({ success: true, message: 'Cliente eliminado correctamente' });
});



// 3. EQUIPOS Y RECEPCIÓN
app.get('/api/v1/equipos', (req, res) => {
  const { estado, cliente_id, search } = req.query;
  let sql = `
    SELECT e.*, c.nombre_completo as cliente_nombre, c.telefono as cliente_telefono,
           c.email as cliente_email, c.direccion as cliente_direccion
    FROM equipos_recepcion e
    LEFT JOIN clientes c ON e.cliente_id = c.id
  `;
  const conditions: string[] = [];
  const params: any[] = [];

  if (estado) {
    conditions.push(`e.estado = ?`);
    params.push(estado);
  }
  if (cliente_id) {
    conditions.push(`e.cliente_id = ?`);
    params.push(Number(cliente_id));
  }
  if (search) {
    const s = `%${search}%`;
    conditions.push(`(
      LOWER(e.codigo_ticket) LIKE LOWER(?) OR
      LOWER(e.marca) LIKE LOWER(?) OR
      LOWER(e.modelo) LIKE LOWER(?) OR
      LOWER(e.tipo_equipo) LIKE LOWER(?) OR
      LOWER(e.serie_imei) LIKE LOWER(?) OR
      LOWER(c.nombre_completo) LIKE LOWER(?)
    )`);
    params.push(s, s, s, s, s, s);
  }

  if (conditions.length > 0) {
    sql += ` WHERE ` + conditions.join(' AND ');
  }
  sql += ` ORDER BY e.id DESC`;

  const rows = getAll(sql, params);
  const result = rows.map(r => ({
    id: r.id,
    codigo_ticket: r.codigo_ticket,
    cliente_id: r.cliente_id,
    tipo_equipo: r.tipo_equipo,
    marca: r.marca,
    modelo: r.modelo,
    serie_imei: r.serie_imei,
    motivo_ingreso: r.motivo_ingreso,
    foto_url: r.foto_url,
    estado: r.estado,
    created_at: r.created_at,
    updated_at: r.updated_at,
    cliente: r.cliente_nombre ? {
      id: r.cliente_id,
      nombre_completo: r.cliente_nombre,
      telefono: r.cliente_telefono,
      email: r.cliente_email,
      direccion: r.cliente_direccion
    } : null
  }));

  res.json(result);
});

app.get('/api/v1/equipos/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = getOne(`
    SELECT e.*, c.nombre_completo as cliente_nombre, c.telefono as cliente_telefono,
           c.email as cliente_email, c.direccion as cliente_direccion
    FROM equipos_recepcion e
    LEFT JOIN clientes c ON e.cliente_id = c.id
    WHERE e.id = ?
  `, [id]);

  if (!row) return res.status(404).json({ error: 'Equipo no encontrado' });

  const orden = getOne(`SELECT * FROM ordenes_trabajo WHERE equipo_id = ?`, [id]);

  // Attach detalles to orden
  if (orden) {
    orden.detalles = getAll(`SELECT * FROM orden_detalles WHERE orden_id = ?`, [orden.id]);
  }

  res.json({
    id: row.id,
    codigo_ticket: row.codigo_ticket,
    cliente_id: row.cliente_id,
    tipo_equipo: row.tipo_equipo,
    marca: row.marca,
    modelo: row.modelo,
    serie_imei: row.serie_imei,
    motivo_ingreso: row.motivo_ingreso,
    foto_url: row.foto_url,
    estado: row.estado,
    created_at: row.created_at,
    updated_at: row.updated_at,
    cliente: row.cliente_nombre ? {
      id: row.cliente_id,
      nombre_completo: row.cliente_nombre,
      telefono: row.cliente_telefono,
      email: row.cliente_email,
      direccion: row.cliente_direccion
    } : null,
    orden
  });
});

app.post('/api/v1/equipos', (req, res) => {
  const { cliente_id, tipo_equipo, marca, modelo, serie_imei, motivo_ingreso, foto_url } = req.body;
  if (!cliente_id || !tipo_equipo || !marca || !modelo || !motivo_ingreso) {
    return res.status(400).json({ error: 'Faltan campos obligatorios para la recepción del equipo.' });
  }

  const db = getDB();
  const ticketCount = getOne(`SELECT COUNT(*) as cnt FROM equipos_recepcion`);
  const nextNum = (ticketCount?.cnt || 0) + 1;
  const ticketFormatted = `TCK-2026-${String(nextNum).padStart(4, '0')}`;
  const ts = now();

  db.run(
    `INSERT INTO equipos_recepcion (codigo_ticket, cliente_id, tipo_equipo, marca, modelo, serie_imei, motivo_ingreso, foto_url, estado, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'RECIBIDO', ?, ?)`,
    [ticketFormatted, Number(cliente_id), tipo_equipo, marca, modelo, serie_imei || '', motivo_ingreso, foto_url || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600', ts, ts]
  );
  saveDB();

  const newEquipo = getOne(`SELECT * FROM equipos_recepcion ORDER BY id DESC LIMIT 1`);
  const cliente = getOne(`SELECT * FROM clientes WHERE id = ?`, [newEquipo.cliente_id]);

  // Auto create blank work order
  db.run(
    `INSERT INTO ordenes_trabajo (equipo_id, tecnico_id, tecnico_nombre, subtotal, descuento, total, estado_pago, notas_tecnicas, created_at, updated_at)
     VALUES (?, NULL, 'No asignado', 0, 0, 0, 'PENDIENTE', '', ?, ?)`,
    [newEquipo.id, ts, ts]
  );
  saveDB();

  const orden = getOne(`SELECT * FROM ordenes_trabajo ORDER BY id DESC LIMIT 1`);

  res.status(201).json({
    ...newEquipo,
    cliente,
    orden_id: orden?.id
  });
});

app.patch('/api/v1/equipos/:id/estado', (req, res) => {
  const id = Number(req.params.id);
  const { estado } = req.body;
  const db = getDB();

  const equipo = getOne(`SELECT * FROM equipos_recepcion WHERE id = ?`, [id]);
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });

  db.run(`UPDATE equipos_recepcion SET estado = ?, updated_at = ? WHERE id = ?`, [estado, now(), id]);
  saveDB();

  res.json(getOne(`SELECT * FROM equipos_recepcion WHERE id = ?`, [id]));
});

// 4. INVENTARIO DE PRODUCTOS / REPUESTOS
app.get('/api/v1/productos', (_req, res) => {
  res.json(getAll(`SELECT * FROM productos_inventario ORDER BY id DESC`));
});

app.post('/api/v1/productos', (req, res) => {
  const { codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo } = req.body;
  if (!nombre || precio_venta == null || costo_compra == null) {
    return res.status(400).json({ error: 'Nombre, precio de venta y costo son requeridos.' });
  }

  const db = getDB();
  const barCode = codigo_barras || `750${Date.now().toString().substring(5)}`;
  db.run(
    `INSERT INTO productos_inventario (codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [barCode, nombre, descripcion || '', Number(precio_venta), Number(costo_compra), Number(stock || 0), Number(stock_minimo || 2), new Date().toISOString().substring(0, 10)]
  );
  saveDB();

  res.status(201).json(getOne(`SELECT * FROM productos_inventario ORDER BY id DESC LIMIT 1`));
});

app.patch('/api/v1/productos/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDB();
  const prod = getOne(`SELECT * FROM productos_inventario WHERE id = ?`, [id]);
  if (!prod) return res.status(404).json({ error: 'Producto no encontrado' });

  const updates = req.body;
  const fields: string[] = [];
  const values: any[] = [];

  for (const [key, val] of Object.entries(updates)) {
    if (['nombre', 'descripcion', 'codigo_barras', 'categoria'].includes(key)) {
      fields.push(`${key} = ?`);
      values.push(val);
    } else if (['precio_venta', 'costo_compra', 'stock', 'stock_minimo'].includes(key)) {
      fields.push(`${key} = ?`);
      values.push(Number(val));
    }
  }

  if (fields.length > 0) {
    values.push(id);
    db.run(`UPDATE productos_inventario SET ${fields.join(', ')} WHERE id = ?`, values);
    saveDB();
  }

  res.json(getOne(`SELECT * FROM productos_inventario WHERE id = ?`, [id]));
});

app.delete('/api/v1/productos/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDB();
  const prod = getOne(`SELECT * FROM productos_inventario WHERE id = ?`, [id]);
  if (!prod) return res.status(404).json({ error: 'Producto no encontrado' });

  db.run(`DELETE FROM productos_inventario WHERE id = ?`, [id]);
  saveDB();
  res.json({ success: true, message: 'Producto eliminado correctamente' });
});



// 5. CATÁLOGO DE SERVICIOS
app.get('/api/v1/servicios', (_req, res) => {
  const rows = getAll(`SELECT * FROM servicios_catalogo ORDER BY id DESC`);
  const formatted = rows.map(s => ({
    ...s,
    es_precio_variable: s.precio_base === null
  }));
  res.json(formatted);
});

app.post('/api/v1/servicios', (req, res) => {
  const { nombre_servicio, descripcion, precio_base } = req.body;
  if (!nombre_servicio) {
    return res.status(400).json({ error: 'Nombre del servicio es obligatorio.' });
  }

  const parsedPrecio = precio_base === null || precio_base === '' || isNaN(Number(precio_base)) ? null : Number(precio_base);
  const db = getDB();
  db.run(
    `INSERT INTO servicios_catalogo (nombre_servicio, descripcion, precio_base) VALUES (?, ?, ?)`,
    [nombre_servicio, descripcion || '', parsedPrecio]
  );
  saveDB();

  res.status(201).json(getOne(`SELECT * FROM servicios_catalogo ORDER BY id DESC LIMIT 1`));
});

app.patch('/api/v1/servicios/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDB();
  const serv = getOne(`SELECT * FROM servicios_catalogo WHERE id = ?`, [id]);
  if (!serv) return res.status(404).json({ error: 'Servicio no encontrado' });

  const { nombre_servicio, descripcion, precio_base } = req.body;
  const fields: string[] = [];
  const values: any[] = [];

  if (nombre_servicio != null) { fields.push('nombre_servicio = ?'); values.push(nombre_servicio); }
  if (descripcion != null) { fields.push('descripcion = ?'); values.push(descripcion); }
  if (precio_base !== undefined) {
    const p = precio_base === null || precio_base === '' || isNaN(Number(precio_base)) ? null : Number(precio_base);
    fields.push('precio_base = ?'); values.push(p);
  }

  if (fields.length > 0) {
    values.push(id);
    db.run(`UPDATE servicios_catalogo SET ${fields.join(', ')} WHERE id = ?`, values);
    saveDB();
  }

  const updated = getOne(`SELECT * FROM servicios_catalogo WHERE id = ?`, [id]);
  res.json({ ...updated, es_precio_variable: updated.precio_base === null });
});

app.delete('/api/v1/servicios/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDB();
  const serv = getOne(`SELECT * FROM servicios_catalogo WHERE id = ?`, [id]);
  if (!serv) return res.status(404).json({ error: 'Servicio no encontrado' });

  db.run(`DELETE FROM servicios_catalogo WHERE id = ?`, [id]);
  saveDB();
  res.json({ success: true, message: 'Servicio eliminado correctamente' });
});



// 6. ÓRDENES DE TRABAJO
app.get('/api/v1/ordenes', (_req, res) => {
  const rows = getAll(`
    SELECT o.*,
           e.codigo_ticket, e.tipo_equipo, e.marca, e.modelo, e.serie_imei,
           e.foto_url, e.estado as equipo_estado, e.cliente_id,
           c.nombre_completo as cliente_nombre, c.telefono as cliente_telefono,
           c.email as cliente_email, c.direccion as cliente_direccion
    FROM ordenes_trabajo o
    LEFT JOIN equipos_recepcion e ON o.equipo_id = e.id
    LEFT JOIN clientes c ON e.cliente_id = c.id
    ORDER BY o.id DESC
  `);

  const result = rows.map(r => {
    const detalles = getAll(`SELECT * FROM orden_detalles WHERE orden_id = ?`, [r.id]);
    return {
      id: r.id,
      equipo_id: r.equipo_id,
      tecnico_id: r.tecnico_id,
      tecnico_nombre: r.tecnico_nombre,
      subtotal: r.subtotal,
      descuento: r.descuento,
      total: r.total,
      estado_pago: r.estado_pago,
      notas_tecnicas: r.notas_tecnicas,
      created_at: r.created_at,
      updated_at: r.updated_at,
      detalles,
      equipo: r.codigo_ticket ? {
        id: r.equipo_id,
        codigo_ticket: r.codigo_ticket,
        cliente_id: r.cliente_id,
        tipo_equipo: r.tipo_equipo,
        marca: r.marca,
        modelo: r.modelo,
        serie_imei: r.serie_imei,
        foto_url: r.foto_url,
        estado: r.equipo_estado,
        cliente: r.cliente_nombre ? {
          id: r.cliente_id,
          nombre_completo: r.cliente_nombre,
          telefono: r.cliente_telefono,
          email: r.cliente_email,
          direccion: r.cliente_direccion
        } : null
      } : null
    };
  });

  res.json(result);
});

app.get('/api/v1/ordenes/equipo/:equipo_id', (req, res) => {
  const equipo_id = Number(req.params.equipo_id);
  let orden = getOne(`SELECT * FROM ordenes_trabajo WHERE equipo_id = ?`, [equipo_id]);

  if (!orden) {
    const ts = now();
    const db = getDB();
    db.run(
      `INSERT INTO ordenes_trabajo (equipo_id, tecnico_id, tecnico_nombre, subtotal, descuento, total, estado_pago, notas_tecnicas, created_at, updated_at)
       VALUES (?, NULL, 'No asignado', 0, 0, 0, 'PENDIENTE', '', ?, ?)`,
      [equipo_id, ts, ts]
    );
    saveDB();
    orden = getOne(`SELECT * FROM ordenes_trabajo WHERE equipo_id = ?`, [equipo_id]);
  }

  orden.detalles = getAll(`SELECT * FROM orden_detalles WHERE orden_id = ?`, [orden.id]);

  const equipo = getOne(`
    SELECT e.*, c.nombre_completo as cliente_nombre, c.telefono as cliente_telefono,
           c.email as cliente_email, c.direccion as cliente_direccion
    FROM equipos_recepcion e
    LEFT JOIN clientes c ON e.cliente_id = c.id
    WHERE e.id = ?
  `, [equipo_id]);

  res.json({
    ...orden,
    equipo: equipo ? {
      id: equipo.id,
      codigo_ticket: equipo.codigo_ticket,
      cliente_id: equipo.cliente_id,
      tipo_equipo: equipo.tipo_equipo,
      marca: equipo.marca,
      modelo: equipo.modelo,
      serie_imei: equipo.serie_imei,
      motivo_ingreso: equipo.motivo_ingreso,
      foto_url: equipo.foto_url,
      estado: equipo.estado,
      created_at: equipo.created_at,
      updated_at: equipo.updated_at,
      cliente: equipo.cliente_nombre ? {
        id: equipo.cliente_id,
        nombre_completo: equipo.cliente_nombre,
        telefono: equipo.cliente_telefono,
        email: equipo.cliente_email,
        direccion: equipo.cliente_direccion
      } : null
    } : null
  });
});

// Agregar item a orden
app.post('/api/v1/ordenes/:orden_id/items', (req, res) => {
  const orden_id = Number(req.params.orden_id);
  const { tipo_item, producto_id, servicio_id, descripcion_item, cantidad, precio_unitario } = req.body;

  const orden = getOne(`SELECT * FROM ordenes_trabajo WHERE id = ?`, [orden_id]);
  if (!orden) return res.status(404).json({ error: 'Órden de trabajo no encontrada' });

  const db = getDB();
  const qty = Number(cantidad || 1);
  let unitPrice = Number(precio_unitario);
  let itemDescription = descripcion_item;

  if (tipo_item === 'PRODUCTO') {
    const prod = getOne(`SELECT * FROM productos_inventario WHERE id = ?`, [Number(producto_id)]);
    if (!prod) return res.status(400).json({ error: 'Producto no existe en inventario.' });

    if (prod.stock < qty) {
      return res.status(400).json({ error: `Stock insuficiente. Disponible: ${prod.stock} unidades.` });
    }

    db.run(`UPDATE productos_inventario SET stock = stock - ? WHERE id = ?`, [qty, prod.id]);
    if (!unitPrice) unitPrice = prod.precio_venta;
    if (!itemDescription) itemDescription = prod.nombre;

  } else if (tipo_item === 'SERVICIO') {
    const serv = getOne(`SELECT * FROM servicios_catalogo WHERE id = ?`, [Number(servicio_id)]);
    if (serv) {
      if (serv.precio_base === null && (unitPrice == null || isNaN(unitPrice) || unitPrice <= 0)) {
        return res.status(400).json({ error: 'Para servicios con precio variable, debe ingresar un precio unitario definitivo acordado.' });
      }
      if (serv.precio_base !== null && (!unitPrice || unitPrice <= 0)) {
        unitPrice = serv.precio_base;
      }
      if (!itemDescription) itemDescription = serv.nombre_servicio;
    }
  }

  const subtotal = qty * unitPrice;
  db.run(
    `INSERT INTO orden_detalles (orden_id, tipo_item, producto_id, servicio_id, descripcion_item, cantidad, precio_unitario, subtotal)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [orden_id, tipo_item, producto_id ? Number(producto_id) : null, servicio_id ? Number(servicio_id) : null, itemDescription || 'Item de servicio/repuesto', qty, unitPrice, subtotal]
  );
  saveDB();

  updateOrdenTotals(orden_id);
  const updatedOrden = getOne(`SELECT * FROM ordenes_trabajo WHERE id = ?`, [orden_id]);
  updatedOrden.detalles = getAll(`SELECT * FROM orden_detalles WHERE orden_id = ?`, [orden_id]);

  res.status(201).json(updatedOrden);
});

// Eliminar item de orden
app.delete('/api/v1/ordenes/:orden_id/items/:item_id', (req, res) => {
  const orden_id = Number(req.params.orden_id);
  const item_id = Number(req.params.item_id);
  const db = getDB();

  const orden = getOne(`SELECT * FROM ordenes_trabajo WHERE id = ?`, [orden_id]);
  if (!orden) return res.status(404).json({ error: 'Órden no encontrada' });

  const item = getOne(`SELECT * FROM orden_detalles WHERE id = ? AND orden_id = ?`, [item_id, orden_id]);
  if (!item) return res.status(404).json({ error: 'Item no encontrado' });

  if (item.tipo_item === 'PRODUCTO' && item.producto_id) {
    db.run(`UPDATE productos_inventario SET stock = stock + ? WHERE id = ?`, [item.cantidad, item.producto_id]);
  }

  db.run(`DELETE FROM orden_detalles WHERE id = ?`, [item_id]);
  saveDB();

  updateOrdenTotals(orden_id);
  const updatedOrden = getOne(`SELECT * FROM ordenes_trabajo WHERE id = ?`, [orden_id]);
  updatedOrden.detalles = getAll(`SELECT * FROM orden_detalles WHERE orden_id = ?`, [orden_id]);

  res.json(updatedOrden);
});

// Actualizar orden
app.patch('/api/v1/ordenes/:orden_id', (req, res) => {
  const orden_id = Number(req.params.orden_id);
  const db = getDB();

  const orden = getOne(`SELECT * FROM ordenes_trabajo WHERE id = ?`, [orden_id]);
  if (!orden) return res.status(404).json({ error: 'Órden no encontrada' });

  const { descuento, estado_pago, notas_tecnicas, tecnico_id } = req.body;
  const fields: string[] = [];
  const values: any[] = [];

  if (descuento != null) { fields.push('descuento = ?'); values.push(Number(descuento)); }
  if (estado_pago != null) { fields.push('estado_pago = ?'); values.push(estado_pago); }
  if (notas_tecnicas != null) { fields.push('notas_tecnicas = ?'); values.push(notas_tecnicas); }
  if (tecnico_id != null) {
    fields.push('tecnico_id = ?');
    values.push(Number(tecnico_id));
    const u = getOne(`SELECT nombre FROM usuarios WHERE id = ?`, [Number(tecnico_id)]);
    if (u) { fields.push('tecnico_nombre = ?'); values.push(u.nombre); }
  }

  if (fields.length > 0) {
    fields.push('updated_at = ?');
    values.push(now());
    values.push(orden_id);
    db.run(`UPDATE ordenes_trabajo SET ${fields.join(', ')} WHERE id = ?`, values);
    saveDB();
  }

  updateOrdenTotals(orden_id);
  const updatedOrden = getOne(`SELECT * FROM ordenes_trabajo WHERE id = ?`, [orden_id]);
  updatedOrden.detalles = getAll(`SELECT * FROM orden_detalles WHERE orden_id = ?`, [orden_id]);

  res.json(updatedOrden);
});

// 7. PRINT / FACTURA PREVIEW DATA
app.get('/api/v1/ordenes/:id/print', (req, res) => {
  const orden_id = Number(req.params.id);
  const orden = getOne(`SELECT * FROM ordenes_trabajo WHERE id = ?`, [orden_id]);
  if (!orden) return res.status(404).json({ error: 'Órden no encontrada' });
  orden.detalles = getAll(`SELECT * FROM orden_detalles WHERE orden_id = ?`, [orden_id]);

  const equipo = getOne(`SELECT * FROM equipos_recepcion WHERE id = ?`, [orden.equipo_id]);
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });

  const cliente = getOne(`SELECT * FROM clientes WHERE id = ?`, [equipo.cliente_id]);
  const tallerConfig = getOne(`SELECT * FROM configuracion_taller WHERE id = 1`) || {
    nombre_taller: 'TALLER PRO - SERVICIO TÉCNICO',
    direccion: 'Av. Tecnológico #1020, Col. Centro, CDMX',
    telefono: '+52 55 5000 8800',
    email: 'soporte@tallerpro.com',
    rfc_nit: 'TPR-260725-HK9',
    mensaje_pie: 'Gracias por su preferencia.',
    logo_url: ''
  };

  res.json({
    orden,
    equipo,
    cliente,
    taller: {
      nombre: tallerConfig.nombre_taller,
      direccion: tallerConfig.direccion,
      telefono: tallerConfig.telefono,
      email: tallerConfig.email,
      rfc_nit: tallerConfig.rfc_nit,
      mensaje_pie: tallerConfig.mensaje_pie,
      logo_url: tallerConfig.logo_url
    }
  });
});

// 7.B LICENCIAS
app.get('/api/v1/licencia', (_req, res) => {
  const licencia = getOne(`SELECT * FROM licencias ORDER BY id DESC LIMIT 1`);
  if (!licencia) {
    return res.json({ valida: false, mensaje: 'No hay licencia registrada' });
  }

  const hoy = new Date().toISOString().substring(0, 10);
  const estaVencida = licencia.fecha_vencimiento < hoy;
  const diasRestantes = Math.ceil((new Date(licencia.fecha_vencimiento).getTime() - new Date(hoy).getTime()) / (1000 * 3600 * 24));

  res.json({
    valida: licencia.activa === 1 && !estaVencida,
    licencia,
    estaVencida,
    diasRestantes: Math.max(0, diasRestantes)
  });
});

app.post('/api/v1/licencia/activar', (req, res) => {
  const { llave_licencia, cliente_licencia } = req.body;
  if (!llave_licencia) {
    return res.status(400).json({ error: 'La llave de licencia es obligatoria.' });
  }

  const hoy = new Date();
  const fechaEmision = hoy.toISOString().substring(0, 10);
  const fechaVencimiento = new Date(hoy.setFullYear(hoy.getFullYear() + 1)).toISOString().substring(0, 10);

  const db = getDB();
  db.run(
    `INSERT INTO licencias (llave_licencia, cliente_licencia, fecha_emision, fecha_vencimiento, activa)
     VALUES (?, ?, ?, ?, 1)`,
    [llave_licencia, cliente_licencia || 'Cliente TallerPro', fechaEmision, fechaVencimiento]
  );
  saveDB();

  const nueva = getOne(`SELECT * FROM licencias ORDER BY id DESC LIMIT 1`);
  res.json({ success: true, mensaje: 'Licencia activada por 1 año.', licencia: nueva });
});

// 7.C CONFIGURACIÓN DEL TALLER
app.get('/api/v1/configuracion', (_req, res) => {
  let config = getOne(`SELECT * FROM configuracion_taller WHERE id = 1`);
  if (!config) {
    const db = getDB();
    db.run(
      `INSERT INTO configuracion_taller (id, nombre_taller, direccion, telefono, email, rfc_nit, mensaje_pie, logo_url)
       VALUES (1, 'TALLER PRO - SERVICIO TÉCNICO', 'Av. Tecnológico #1020, Col. Centro, CDMX', '+52 55 5000 8800', 'soporte@tallerpro.com', 'TPR-260725-HK9', 'Garantía de 30 días en reparación.', '')`
    );
    saveDB();
    config = getOne(`SELECT * FROM configuracion_taller WHERE id = 1`);
  }
  res.json(config);
});

app.patch('/api/v1/configuracion', (req, res) => {
  const { nombre_taller, direccion, telefono, email, rfc_nit, mensaje_pie, logo_url } = req.body;
  const db = getDB();

  db.run(
    `UPDATE configuracion_taller
     SET nombre_taller = ?, direccion = ?, telefono = ?, email = ?, rfc_nit = ?, mensaje_pie = ?, logo_url = ?
     WHERE id = 1`,
    [nombre_taller || '', direccion || '', telefono || '', email || '', rfc_nit || '', mensaje_pie || '', logo_url || '']
  );
  saveDB();

  res.json(getOne(`SELECT * FROM configuracion_taller WHERE id = 1`));
});


// 8. USUARIOS (para asignación de técnico)
app.get('/api/v1/usuarios', (_req, res) => {
  const users = getAll(`SELECT id, nombre, email, rol, activo, avatar_url FROM usuarios WHERE activo = 1 ORDER BY rol, nombre`);
  res.json(users);
});

// 9. GEMINI AI – Asistente de Diagnóstico Técnico
app.post('/api/v1/gemini/diagnostico', async (req, res) => {
  const { falla_reportada, notas_tecnicas, tipo_equipo, marca, modelo } = req.body;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'API key de Gemini no configurada. Agrega GEMINI_API_KEY en el archivo .env' });
  }

  try {
    const prompt = `Eres un técnico experto en reparación de dispositivos electrónicos. Analiza la siguiente falla y proporciona un diagnóstico técnico detallado y pasos de solución.

Dispositivo: ${tipo_equipo} ${marca} ${modelo}
Falla reportada por el cliente: ${falla_reportada}
Notas técnicas del técnico: ${notas_tecnicas || 'Ninguna por el momento'}

Proporciona:
1. Posibles causas (de la más a la menos probable)
2. Diagnóstico técnico estimado
3. Procedimiento de reparación recomendado paso a paso
4. Repuestos y herramientas necesarios
5. Estimado de dificultad (Baja / Media / Alta / Especialista)

Responde en español, de forma clara y profesional.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1500 }
      })
    });

    if (!response.ok) {
      const errData = await response.json() as any;
      return res.status(502).json({ error: `Error de Gemini API: ${errData?.error?.message || response.statusText}` });
    }

    const data = await response.json() as any;
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No se pudo generar respuesta.';
    res.json({ diagnostico: text });

  } catch (err: any) {
    res.status(500).json({ error: `Error al consultar Gemini: ${err.message}` });
  }
});

// 10. ADMINISTRACIÓN DE BASE DE DATOS (LIMPIEZA, BACKUP Y RESTAURACIÓN)
app.post('/api/v1/admin/db/reset', (_req, res) => {
  try {
    resetDataDB();
    registrarLog(1, 'Administrador', 'MANTENIMIENTO_BD', 'Vaciado completo de registros operacionales de la base de datos.');
    res.json({ success: true, mensaje: 'Base de datos limpiada correctamente. La estructura y los usuarios permanecen intactos.' });
  } catch (err: any) {
    res.status(500).json({ error: `Error al limpiar base de datos: ${err.message}` });
  }
});

app.get('/api/v1/admin/db/backup', (_req, res) => {
  try {
    const dbPath = path.join(process.cwd(), 'tallerpro.sqlite');
    if (!fs.existsSync(dbPath)) {
      return res.status(404).json({ error: 'Archivo de base de datos no encontrado.' });
    }
    registrarLog(1, 'Administrador', 'RESPALDO_BD', 'Descarga de copia de seguridad SQLite.');
    const fecha = new Date().toISOString().substring(0, 10);
    res.download(dbPath, `tallerpro_backup_${fecha}.sqlite`);
  } catch (err: any) {
    res.status(500).json({ error: `Error al generar respaldo: ${err.message}` });
  }
});

app.post('/api/v1/admin/db/restore', async (req, res) => {
  try {
    const { base64Data } = req.body;
    if (!base64Data) {
      return res.status(400).json({ error: 'No se enviaron datos válidos para restaurar.' });
    }
    const buffer = Buffer.from(base64Data, 'base64');
    await restoreDBFromBuffer(buffer);
    registrarLog(1, 'Administrador', 'RESTAURACION_BD', 'Restauración completa de base de datos desde archivo subido.');
    res.json({ success: true, mensaje: 'Base de datos restaurada con éxito.' });
  } catch (err: any) {
    res.status(500).json({ error: `Error al restaurar base de datos: ${err.message}` });
  }
});

// 11. LOGS DE AUDITORÍA
app.get('/api/v1/admin/logs', (req, res) => {
  const { query } = req.query;
  let sql = `SELECT * FROM logs_auditoria`;
  const params: any[] = [];

  if (query) {
    const q = `%${query}%`;
    sql += ` WHERE LOWER(usuario_nombre) LIKE LOWER(?) OR LOWER(accion) LIKE LOWER(?) OR LOWER(detalle) LIKE LOWER(?)`;
    params.push(q, q, q);
  }

  sql += ` ORDER BY id DESC LIMIT 200`;
  res.json(getAll(sql, params));
});



// ==========================================
// VITE MIDDLEWARE & STATIC SERVER
// ==========================================


async function startServer() {
  await initDB();
  console.log('[Taller Pro] SQLite database initialized.');

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Taller Pro] Server running on http://localhost:${PORT}`);
  });
}

startServer();
