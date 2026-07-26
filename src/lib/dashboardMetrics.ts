import {
    EquipoRecepcion,
    OrdenTrabajo,
    EstadoEquipo,
    DashboardKPIs,
    ItemRanking,
} from '../types';

/**
 * Funciones puras para calcular métricas del Dashboard.
 * No tienen estado ni dependencias de React — son fáciles de testear.
 */

// ============================================================
// KPIs principales
// ============================================================

/**
 * Calcula los 4 KPIs principales del taller.
 *
 * - totalEquipos: cantidad total de equipos recibidos.
 * - ingresosTotales: suma de `total` de órdenes PAGADAS.
 * - ticketPromedio: promedio de `total` de órdenes PAGADAS (0 si no hay).
 * - equiposPendientes: equipos cuyo estado NO es ENTREGADO ni CANCELADO
 *   (se considera que aún están en el taller / workflow activo).
 */
export function calcularKPIs(
    equipos: EquipoRecepcion[],
    ordenes: OrdenTrabajo[]
): DashboardKPIs {
    const ordenesPagadas = ordenes.filter(o => o.estado_pago === 'PAGADO');

    const ingresosTotales = ordenesPagadas.reduce(
        (acc, o) => acc + (o.total || 0),
        0
    );

    const ticketPromedio =
        ordenesPagadas.length > 0 ? ingresosTotales / ordenesPagadas.length : 0;

    const equiposPendientes = equipos.filter(
        e => e.estado !== 'ENTREGADO' && e.estado !== 'CANCELADO'
    ).length;

    return {
        totalEquipos: equipos.length,
        ingresosTotales,
        ticketPromedio,
        equiposPendientes,
    };
}

// ============================================================
// Distribución por estado
// ============================================================

const ESTADOS_LABELS: EstadoEquipo[] = [
    'RECIBIDO',
    'EN_DIAGNOSTICO',
    'ESPERA_APROBACION',
    'REPARADO',
    'ENTREGADO',
    'CANCELADO',
];

const ESTADOS_NOMBRES_AMIGOS: Record<EstadoEquipo, string> = {
    RECIBIDO: 'Recibido',
    EN_DIAGNOSTICO: 'En Diagnóstico',
    ESPERA_APROBACION: 'Espera Aprobación',
    REPARADO: 'Reparado',
    ENTREGADO: 'Entregado',
    CANCELADO: 'Cancelado',
};

export interface EstadoConteo {
    estado: EstadoEquipo;
    label: string;
    cantidad: number;
}

/**
 * Devuelve el conteo de equipos por cada estado del workflow,
 * siempre incluyendo los 6 estados (incluso con 0) para una gráfica estable.
 */
export function distribucionPorEstado(
    equipos: EquipoRecepcion[]
): EstadoConteo[] {
    const counts: Partial<Record<EstadoEquipo, number>> = {};
    for (const e of equipos) {
        counts[e.estado] = (counts[e.estado] ?? 0) + 1;
    }

    return ESTADOS_LABELS.map(estado => ({
        estado,
        label: ESTADOS_NOMBRES_AMIGOS[estado],
        cantidad: counts[estado] ?? 0,
    }));
}

// ============================================================
// Top items (productos / servicios)
// ============================================================

/**
 * Agrupa los `detalles` de las órdenes y devuelve los `n` más vendidos
 * según el filtro de tipo (PRODUCTO o SERVICIO),
 * ordenados por cantidad descendente y tomando `descripcion_item` como nombre.
 */
export function topItems(
    ordenes: OrdenTrabajo[],
    tipo: 'PRODUCTO' | 'SERVICIO',
    n = 5
): ItemRanking[] {
    const acumulado = new Map<string, ItemRanking>();

    for (const orden of ordenes) {
        if (!orden.detalles) continue;
        for (const det of orden.detalles) {
            if (det.tipo_item !== tipo) continue;

            const nombre = det.descripcion_item || 'Sin nombre';
            const existing = acumulado.get(nombre);

            if (existing) {
                existing.cantidad += det.cantidad;
                existing.ingresos += det.subtotal;
            } else {
                acumulado.set(nombre, {
                    nombre,
                    cantidad: det.cantidad,
                    ingresos: det.subtotal,
                });
            }
        }
    }

    return Array.from(acumulado.values())
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, n);
}

/** Wrapper semántico para productos. */
export const topProductos = (
    ordenes: OrdenTrabajo[],
    n = 5
): ItemRanking[] => topItems(ordenes, 'PRODUCTO', n);

/** Wrapper semántico para servicios. */
export const topServicios = (
    ordenes: OrdenTrabajo[],
    n = 5
): ItemRanking[] => topItems(ordenes, 'SERVICIO', n);

// ============================================================
// Utilidades de formato
// ============================================================

export function formatMoneda(valor: number): string {
    return valor.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}
