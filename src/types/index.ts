export type RolUsuario = 'ADMIN' | 'RECEPCION' | 'TECNICO';

export type EstadoEquipo = 'RECIBIDO' | 'EN_DIAGNOSTICO' | 'ESPERA_APROBACION' | 'REPARADO' | 'ENTREGADO' | 'CANCELADO';

export type EstadoPago = 'PENDIENTE' | 'PAGADO' | 'CREDITO';

export type TipoItem = 'PRODUCTO' | 'SERVICIO';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  avatar_url?: string;
}

export interface Cliente {
  id: number;
  nombre_completo: string;
  telefono: string;
  email?: string;
  direccion?: string;
  created_at?: string;
}

export interface EquipoRecepcion {
  id: number;
  codigo_ticket: string; // ej: TCK-2026-0001
  cliente_id: number;
  cliente?: Cliente;
  tipo_equipo: string; // ej: Celular, Laptop, Consola, Vehículo, TV
  marca: string;
  modelo: string;
  serie_imei?: string;
  motivo_ingreso: string;
  foto_url?: string;
  estado: EstadoEquipo;
  created_at: string;
  updated_at: string;
}

export interface ProductoInventario {
  id: number;
  codigo_barras?: string;
  nombre: string;
  descripcion?: string;
  categoria?: string;
  precio_venta: number;
  costo_compra: number;
  stock: number;
  stock_minimo: number;
  created_at?: string;
}

export interface ServicioCatalogo {
  id: number;
  nombre_servicio: string;
  descripcion?: string;
  precio_base: number | null; // NULL indica precio variable sujeto a valoración técnica
  es_precio_variable: boolean;
}

export interface OrdenDetalle {
  id: number;
  orden_id: number;
  tipo_item: TipoItem;
  producto_id?: number | null;
  servicio_id?: number | null;
  descripcion_item: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface OrdenTrabajo {
  id: number;
  equipo_id: number;
  equipo?: EquipoRecepcion;
  tecnico_id?: number | null;
  tecnico_nombre?: string;
  subtotal: number;
  descuento: number;
  total: number;
  estado_pago: EstadoPago;
  notas_tecnicas?: string;
  detalles: OrdenDetalle[];
  created_at: string;
  updated_at: string;
}

export interface PrintDataResponse {
  orden: OrdenTrabajo;
  equipo: EquipoRecepcion;
  cliente: Cliente;
  taller: {
    nombre: string;
    direccion: string;
    telefono: string;
    email: string;
    rfc_nit: string;
  };
}

export interface Licencia {
  id: number;
  llave_licencia: string;
  cliente_licencia: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  activa: number;
}

export interface LicenciaEstado {
  valida: boolean;
  licencia?: Licencia;
  estaVencida?: boolean;
  diasRestantes?: number;
}

export interface ConfiguracionTaller {
  id: number;
  nombre_taller: string;
  direccion: string;
  telefono: string;
  email: string;
  rfc_nit: string;
  mensaje_pie: string;
  logo_url: string;
}

// ============================
// Dashboard / Reportes (Métricas calculadas en cliente)
// ============================

export interface DashboardKPIs {
  totalEquipos: number;
  ingresosTotales: number;       // suma de ordenes con estado_pago === 'PAGADO'
  ticketPromedio: number;        // promedio de total de ordenes PAGADAS (0 si no hay)
  equiposPendientes: number;     // equipos cuyo estado NO es ENTREGADO ni CANCELADO
}

export interface ItemRanking {
  nombre: string;                // descripcion_item
  cantidad: number;              // suma de cantidad vendida
  ingresos: number;              // suma de subtotal generado
}


