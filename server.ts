import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// ==========================================
// IN-MEMORY DATABASE SEED DATA (PERSISTENT WHILE SERVER RUNS)
// ==========================================

let usuarios = [
  { id: 1, nombre: 'Sofía Castro', email: 'admin@taller.com', password_hash: '123456', rol: 'ADMIN', activo: true, avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { id: 2, nombre: 'David Morales', email: 'recepcion@taller.com', password_hash: '123456', rol: 'RECEPCION', activo: true, avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
  { id: 3, nombre: 'Mateo Ruiz', email: 'tecnico@taller.com', password_hash: '123456', rol: 'TECNICO', activo: true, avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
];

let clientes = [
  { id: 1, nombre_completo: 'Carlos Mendoza', telefono: '+52 55 1234 5678', email: 'carlos.mendoza@email.com', direccion: 'Av. Insurgentes Sur 452, CDMX', created_at: '2026-07-20 10:00:00' },
  { id: 2, nombre_completo: 'Ana Lucía Gómez', telefono: '+52 55 9876 5432', email: 'ana.gomez@gmail.com', direccion: 'Calle Reforma 120, Monterrey', created_at: '2026-07-21 11:30:00' },
  { id: 3, nombre_completo: 'Roberto Silva', telefono: '+52 33 4455 6677', email: 'rsilva.tech@outlook.com', direccion: 'Col. Americana 88, Guadalajara', created_at: '2026-07-22 15:10:00' },
];

let productos_inventario = [
  { id: 1, codigo_barras: '75010001001', nombre: 'Pantalla OLED iPhone 13 Original', descripcion: 'Módulo de pantalla táctil OLED de reemplazo grado A+', precio_venta: 2450.00, costo_compra: 1400.00, stock: 8, stock_minimo: 3, created_at: '2026-07-15' },
  { id: 2, codigo_barras: '75010001002', nombre: 'Batería Litio Samsung S21 4000mAh', descripcion: 'Repuesto de batería de alta capacidad con IC chip de protección', precio_venta: 850.00, costo_compra: 420.00, stock: 12, stock_minimo: 4, created_at: '2026-07-15' },
  { id: 3, codigo_barras: '75010001003', nombre: 'Pasta Térmica Noctua NT-H2 3.5g', descripcion: 'Compuesto térmico de alto rendimiento para procesadores y GPUs', precio_venta: 380.00, costo_compra: 190.00, stock: 2, stock_minimo: 5, created_at: '2026-07-16' },
  { id: 4, codigo_barras: '75010001004', nombre: 'SSD NVMe M.2 1TB Kingston NV2', descripcion: 'Unidad de estado sólido alta velocidad 3500MB/s', precio_venta: 1290.00, costo_compra: 850.00, stock: 15, stock_minimo: 3, created_at: '2026-07-16' },
  { id: 5, codigo_barras: '75010001005', nombre: 'Pin de Carga USB-C Universal SMT', descripcion: 'Conector de puerto de carga rápida USB-C hembra', precio_venta: 120.00, costo_compra: 25.00, stock: 45, stock_minimo: 10, created_at: '2026-07-17' },
];

let servicios_catalogo = [
  { id: 1, nombre_servicio: 'Mantenimiento Preventivo / Limpieza Térmica', descripcion: 'Soplado de polvo, cambio de pasta térmica de alto nivel y lubricación de ventiladores', precio_base: 450.00, es_precio_variable: false },
  { id: 2, nombre_servicio: 'Diagnóstico Técnico y Evaluación Especializada', descripcion: 'Inspección con multímetro, cámara térmica y prueba de osciloscopio', precio_base: null, es_precio_variable: true }, // Precio variable
  { id: 3, nombre_servicio: 'Reballing / Reparación de Cortocircuito en Placa', descripcion: 'Micro-soldadura BGA y reemplazo de capacitores SMDs en tarjeta madre', precio_base: null, es_precio_variable: true }, // Precio variable
  { id: 4, nombre_servicio: 'Limpieza de Puerto de Carga y Sulfatación', descripcion: 'Desoxidación con alcohol isopropílico e inspección microscópica', precio_base: 300.00, es_precio_variable: false },
  { id: 5, nombre_servicio: 'Formateo, Reinstalación de SO y Reanimación BIOS', descripcion: 'Respaldo de información, instalación limpia y drivers oficiales', precio_base: 600.00, es_precio_variable: false },
];

let equipos_recepcion = [
  {
    id: 1,
    codigo_ticket: 'TCK-2026-0001',
    cliente_id: 1,
    tipo_equipo: 'Celular',
    marca: 'Apple',
    modelo: 'iPhone 13',
    serie_imei: '354892019283741',
    motivo_ingreso: 'Pantalla estrellada por caída. El táctil responde intermitentemente en la parte superior.',
    foto_url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600',
    estado: 'EN_DIAGNOSTICO',
    created_at: '2026-07-25 09:30:00',
    updated_at: '2026-07-25 10:15:00',
  },
  {
    id: 2,
    codigo_ticket: 'TCK-2026-0002',
    cliente_id: 2,
    tipo_equipo: 'Laptop',
    marca: 'ASUS',
    modelo: 'ROG Strix G15',
    serie_imei: 'SN-98230192-AS',
    motivo_ingreso: 'Se apaga a los 10 minutos de jugar por sobrecalentamiento. Ruido fuerte en ventilador CPU.',
    foto_url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600',
    estado: 'RECIBIDO',
    created_at: '2026-07-25 11:00:00',
    updated_at: '2026-07-25 11:00:00',
  },
  {
    id: 3,
    codigo_ticket: 'TCK-2026-0003',
    cliente_id: 3,
    tipo_equipo: 'Consola',
    marca: 'Sony',
    modelo: 'PlayStation 5',
    serie_imei: 'PS5-8839201-MX',
    motivo_ingreso: 'No da video por HDMI. El conector interno se observa flojo y con pines doblados.',
    foto_url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600',
    estado: 'REPARADO',
    created_at: '2026-07-24 16:20:00',
    updated_at: '2026-07-25 14:00:00',
  },
];

let ordenes_trabajo = [
  {
    id: 1,
    equipo_id: 1,
    tecnico_id: 3,
    tecnico_nombre: 'Mateo Ruiz',
    subtotal: 2900.00,
    descuento: 100.00,
    total: 2800.00,
    estado_pago: 'PENDIENTE',
    notas_tecnicas: 'Se verificó daño estructural en glass. Tarjeta madre intacta sin sulfatación. Se requiere cambio de módulo OLED y calibración True Tone.',
    created_at: '2026-07-25 10:15:00',
    updated_at: '2026-07-25 12:00:00',
    detalles: [
      { id: 1, orden_id: 1, tipo_item: 'PRODUCTO', producto_id: 1, servicio_id: null, descripcion_item: 'Pantalla OLED iPhone 13 Original', cantidad: 1, precio_unitario: 2450.00, subtotal: 2450.00 },
      { id: 2, orden_id: 1, tipo_item: 'SERVICIO', producto_id: null, servicio_id: 1, descripcion_item: 'Mantenimiento Preventivo / Limpieza Térmica', cantidad: 1, precio_unitario: 450.00, subtotal: 450.00 },
    ]
  },
  {
    id: 2,
    equipo_id: 2,
    tecnico_id: 3,
    tecnico_nombre: 'Mateo Ruiz',
    subtotal: 0.00,
    descuento: 0.00,
    total: 0.00,
    estado_pago: 'PENDIENTE',
    notas_tecnicas: 'Pendiente desensamble e inspección microscópica.',
    created_at: '2026-07-25 11:05:00',
    updated_at: '2026-07-25 11:05:00',
    detalles: []
  },
  {
    id: 3,
    equipo_id: 3,
    tecnico_id: 3,
    tecnico_nombre: 'Mateo Ruiz',
    subtotal: 1850.00,
    descuento: 50.00,
    total: 1800.00,
    estado_pago: 'PAGADO',
    notas_tecnicas: 'Reemplazo exitoso de puerto HDMI BGA 2.1 con micro-soldadura. Pruebas de estrés a 4K 120Hz superadas satisfactoriamente.',
    created_at: '2026-07-24 16:30:00',
    updated_at: '2026-07-25 14:05:00',
    detalles: [
      { id: 3, orden_id: 3, tipo_item: 'SERVICIO', producto_id: null, servicio_id: 3, descripcion_item: 'Reballing / Reemplazo Puerto HDMI PS5 (Valoración técnica)', cantidad: 1, precio_unitario: 1850.00, subtotal: 1850.00 },
    ]
  }
];

let nextClienteId = 4;
let nextEquipoId = 4;
let nextTicketNumber = 4;
let nextProductoId = 6;
let nextServicioId = 6;
let nextOrdenId = 4;
let nextDetalleId = 4;

// Helper to recalculate order totals
function updateOrdenTotals(orden: any) {
  const subtotal = orden.detalles.reduce((acc: number, item: any) => acc + (item.cantidad * item.precio_unitario), 0);
  orden.subtotal = Number(subtotal.toFixed(2));
  orden.total = Math.max(0, Number((orden.subtotal - (orden.descuento || 0)).toFixed(2)));
}

// ==========================================
// API REST ENDPOINTS (/api/v1/...)
// ==========================================

// 1. AUTENTICACIÓN
app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = usuarios.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  
  if (!user) {
    return res.status(401).json({ error: 'Usuario no encontrado' });
  }
  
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

app.get('/api/v1/auth/me', (req, res) => {
  // Return default tech or admin
  res.json({ usuario: usuarios[0] });
});

// 2. CLIENTES
app.get('/api/v1/clientes', (req, res) => {
  const { query } = req.query;
  let result = clientes;
  if (query) {
    const q = (query as string).toLowerCase();
    result = clientes.filter(c => 
      c.nombre_completo.toLowerCase().includes(q) ||
      c.telefono.includes(q) ||
      (c.email && c.email.toLowerCase().includes(q))
    );
  }
  res.json(result);
});

app.post('/api/v1/clientes', (req, res) => {
  const { nombre_completo, telefono, email, direccion } = req.body;
  if (!nombre_completo || !telefono) {
    return res.status(400).json({ error: 'Nombre completo y teléfono son obligatorios.' });
  }

  const newCliente = {
    id: nextClienteId++,
    nombre_completo,
    telefono,
    email: email || '',
    direccion: direccion || '',
    created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
  };
  clientes.unshift(newCliente);
  res.status(201).json(newCliente);
});

// 3. EQUIPOS Y RECEPCIÓN
app.get('/api/v1/equipos', (req, res) => {
  const { estado, cliente_id, search } = req.query;
  let result = equipos_recepcion.map(e => ({
    ...e,
    cliente: clientes.find(c => c.id === e.cliente_id)
  }));

  if (estado) {
    result = result.filter(e => e.estado === estado);
  }
  if (cliente_id) {
    result = result.filter(e => e.cliente_id === Number(cliente_id));
  }
  if (search) {
    const s = (search as string).toLowerCase();
    result = result.filter(e =>
      e.codigo_ticket.toLowerCase().includes(s) ||
      e.marca.toLowerCase().includes(s) ||
      e.modelo.toLowerCase().includes(s) ||
      e.tipo_equipo.toLowerCase().includes(s) ||
      (e.serie_imei && e.serie_imei.toLowerCase().includes(s)) ||
      (e.cliente && e.cliente.nombre_completo.toLowerCase().includes(s))
    );
  }

  res.json(result);
});

app.get('/api/v1/equipos/:id', (req, res) => {
  const id = Number(req.params.id);
  const equipo = equipos_recepcion.find(e => e.id === id);
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });

  const cliente = clientes.find(c => c.id === equipo.cliente_id);
  const orden = ordenes_trabajo.find(o => o.equipo_id === equipo.id);

  res.json({
    ...equipo,
    cliente,
    orden
  });
});

app.post('/api/v1/equipos', (req, res) => {
  const { cliente_id, tipo_equipo, marca, modelo, serie_imei, motivo_ingreso, foto_url } = req.body;
  if (!cliente_id || !tipo_equipo || !marca || !modelo || !motivo_ingreso) {
    return res.status(400).json({ error: 'Faltan campos obligatorios para la recepción del equipo.' });
  }

  const ticketFormatted = `TCK-2026-${String(nextTicketNumber++).padStart(4, '0')}`;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const newEquipo = {
    id: nextEquipoId++,
    codigo_ticket: ticketFormatted,
    cliente_id: Number(cliente_id),
    tipo_equipo,
    marca,
    modelo,
    serie_imei: serie_imei || '',
    motivo_ingreso,
    foto_url: foto_url || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600',
    estado: 'RECIBIDO' as const,
    created_at: now,
    updated_at: now,
  };

  equipos_recepcion.unshift(newEquipo);

  // Auto create blank work order
  const newOrden = {
    id: nextOrdenId++,
    equipo_id: newEquipo.id,
    tecnico_id: null,
    tecnico_nombre: 'No asignado',
    subtotal: 0.00,
    descuento: 0.00,
    total: 0.00,
    estado_pago: 'PENDIENTE' as const,
    notas_tecnicas: '',
    created_at: now,
    updated_at: now,
    detalles: []
  };
  ordenes_trabajo.push(newOrden);

  res.status(201).json({
    ...newEquipo,
    cliente: clientes.find(c => c.id === newEquipo.cliente_id),
    orden_id: newOrden.id
  });
});

app.patch('/api/v1/equipos/:id/estado', (req, res) => {
  const id = Number(req.params.id);
  const { estado } = req.body;
  const equipo = equipos_recepcion.find(e => e.id === id);
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });

  equipo.estado = estado;
  equipo.updated_at = new Date().toISOString().replace('T', ' ').substring(0, 19);

  res.json(equipo);
});

// 4. INVENTARIO DE PRODUCTOS / REPUESTOS
app.get('/api/v1/productos', (req, res) => {
  res.json(productos_inventario);
});

app.post('/api/v1/productos', (req, res) => {
  const { codigo_barras, nombre, descripcion, precio_venta, costo_compra, stock, stock_minimo } = req.body;
  if (!nombre || precio_venta == null || costo_compra == null) {
    return res.status(400).json({ error: 'Nombre, precio de venta y costo son requeridos.' });
  }

  const newProd = {
    id: nextProductoId++,
    codigo_barras: codigo_barras || `750${Date.now().toString().substring(5)}`,
    nombre,
    descripcion: descripcion || '',
    precio_venta: Number(precio_venta),
    costo_compra: Number(costo_compra),
    stock: Number(stock || 0),
    stock_minimo: Number(stock_minimo || 2),
    created_at: new Date().toISOString().substring(0, 10)
  };

  productos_inventario.unshift(newProd);
  res.status(201).json(newProd);
});

app.patch('/api/v1/productos/:id', (req, res) => {
  const id = Number(req.params.id);
  const prod = productos_inventario.find(p => p.id === id);
  if (!prod) return res.status(404).json({ error: 'Producto no encontrado' });

  Object.assign(prod, req.body);
  res.json(prod);
});

// 5. CATÁLOGO DE SERVICIOS
app.get('/api/v1/servicios', (req, res) => {
  const formatted = servicios_catalogo.map(s => ({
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

  const newServ = {
    id: nextServicioId++,
    nombre_servicio,
    descripcion: descripcion || '',
    precio_base: parsedPrecio,
    es_precio_variable: parsedPrecio === null
  };

  servicios_catalogo.unshift(newServ);
  res.status(201).json(newServ);
});

// 6. ÓRDENES DE TRABAJO
app.get('/api/v1/ordenes', (req, res) => {
  const result = ordenes_trabajo.map(o => {
    const equipo = equipos_recepcion.find(e => e.id === o.equipo_id);
    const cliente = equipo ? clientes.find(c => c.id === equipo.cliente_id) : null;
    return {
      ...o,
      equipo: equipo ? { ...equipo, cliente } : null
    };
  });
  res.json(result);
});

app.get('/api/v1/ordenes/equipo/:equipo_id', (req, res) => {
  const equipo_id = Number(req.params.equipo_id);
  let orden = ordenes_trabajo.find(o => o.equipo_id === equipo_id);

  if (!orden) {
    // Create work order
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    orden = {
      id: nextOrdenId++,
      equipo_id,
      tecnico_id: null,
      tecnico_nombre: 'No asignado',
      subtotal: 0.00,
      descuento: 0.00,
      total: 0.00,
      estado_pago: 'PENDIENTE',
      notas_tecnicas: '',
      created_at: now,
      updated_at: now,
      detalles: []
    };
    ordenes_trabajo.push(orden);
  }

  const equipo = equipos_recepcion.find(e => e.id === equipo_id);
  const cliente = equipo ? clientes.find(c => c.id === equipo.cliente_id) : null;

  res.json({
    ...orden,
    equipo: equipo ? { ...equipo, cliente } : null
  });
});

// Agregar item a orden (Validando stock de productos o precio de servicio variable)
app.post('/api/v1/ordenes/:orden_id/items', (req, res) => {
  const orden_id = Number(req.params.orden_id);
  const { tipo_item, producto_id, servicio_id, descripcion_item, cantidad, precio_unitario } = req.body;

  const orden = ordenes_trabajo.find(o => o.id === orden_id);
  if (!orden) return res.status(404).json({ error: 'Órden de trabajo no encontrada' });

  const qty = Number(cantidad || 1);
  let unitPrice = Number(precio_unitario);
  let itemDescription = descripcion_item;

  if (tipo_item === 'PRODUCTO') {
    const prod = productos_inventario.find(p => p.id === Number(producto_id));
    if (!prod) return res.status(400).json({ error: 'Producto no existe en inventario.' });

    if (prod.stock < qty) {
      return res.status(400).json({ error: `Stock insuficiente. Disponible: ${prod.stock} unidades.` });
    }

    // Deduct stock
    prod.stock -= qty;
    if (!unitPrice) unitPrice = prod.precio_venta;
    if (!itemDescription) itemDescription = prod.nombre;

  } else if (tipo_item === 'SERVICIO') {
    const serv = servicios_catalogo.find(s => s.id === Number(servicio_id));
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

  const newDetalle = {
    id: nextDetalleId++,
    orden_id,
    tipo_item,
    producto_id: producto_id ? Number(producto_id) : null,
    servicio_id: servicio_id ? Number(servicio_id) : null,
    descripcion_item: itemDescription || 'Item de servicio/repuesto',
    cantidad: qty,
    precio_unitario: unitPrice,
    subtotal: qty * unitPrice
  };

  orden.detalles.push(newDetalle);
  updateOrdenTotals(orden);
  orden.updated_at = new Date().toISOString().replace('T', ' ').substring(0, 19);

  res.status(201).json(orden);
});

// Eliminar item de orden (devuelve stock si era producto)
app.delete('/api/v1/ordenes/:orden_id/items/:item_id', (req, res) => {
  const orden_id = Number(req.params.orden_id);
  const item_id = Number(req.params.item_id);

  const orden = ordenes_trabajo.find(o => o.id === orden_id);
  if (!orden) return res.status(404).json({ error: 'Órden no encontrada' });

  const idx = orden.detalles.findIndex(d => d.id === item_id);
  if (idx === -1) return res.status(404).json({ error: 'Item no encontrado' });

  const item = orden.detalles[idx];

  // Restore inventory if item was product
  if (item.tipo_item === 'PRODUCTO' && item.producto_id) {
    const prod = productos_inventario.find(p => p.id === item.producto_id);
    if (prod) {
      prod.stock += item.cantidad;
    }
  }

  orden.detalles.splice(idx, 1);
  updateOrdenTotals(orden);
  orden.updated_at = new Date().toISOString().replace('T', ' ').substring(0, 19);

  res.json(orden);
});

// Actualizar orden (descuento, estado_pago, notas_tecnicas, tecnico_id)
app.patch('/api/v1/ordenes/:orden_id', (req, res) => {
  const orden_id = Number(req.params.orden_id);
  const orden = ordenes_trabajo.find(o => o.id === orden_id);
  if (!orden) return res.status(404).json({ error: 'Órden no encontrada' });

  const { descuento, estado_pago, notas_tecnicas, tecnico_id } = req.body;

  if (descuento != null) orden.descuento = Number(descuento);
  if (estado_pago != null) orden.estado_pago = estado_pago;
  if (notas_tecnicas != null) orden.notas_tecnicas = notas_tecnicas;
  if (tecnico_id != null) {
    orden.tecnico_id = Number(tecnico_id);
    const u = usuarios.find(usr => usr.id === orden.tecnico_id);
    if (u) orden.tecnico_nombre = u.nombre;
  }

  updateOrdenTotals(orden);
  orden.updated_at = new Date().toISOString().replace('T', ' ').substring(0, 19);

  res.json(orden);
});

// 7. PRINT / FACTURA PREVIEW DATA
app.get('/api/v1/ordenes/:id/print', (req, res) => {
  const orden_id = Number(req.params.id);
  const orden = ordenes_trabajo.find(o => o.id === orden_id);
  if (!orden) return res.status(404).json({ error: 'Órden no encontrada' });

  const equipo = equipos_recepcion.find(e => e.id === orden.equipo_id);
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });

  const cliente = clientes.find(c => c.id === equipo.cliente_id);

  res.json({
    orden,
    equipo,
    cliente,
    taller: {
      nombre: 'TALLER PRO - SERVICIO TÉCNICO',
      direccion: 'Av. Tecnológico #1020, Col. Centro, CDMX',
      telefono: '+52 55 5000 8800',
      email: 'soporte@tallerpro.com',
      rfc_nit: 'TPR-260725-HK9'
    }
  });
});

// ==========================================
// VITE MIDDLEWARE & STATIC SERVER
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Taller Pro] Server running on http://localhost:${PORT}`);
  });
}

startServer();
