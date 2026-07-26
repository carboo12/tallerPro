import React from 'react';
import {
    Smartphone,
    TrendingUp,
    DollarSign,
    Clock,
    Package,
    Layers,
    LayoutDashboard,
} from 'lucide-react';
import { EquipoRecepcion, OrdenTrabajo } from '../types';
import {
    calcularKPIs,
    distribucionPorEstado,
    topProductos,
    topServicios,
    formatMoneda,
} from '../lib/dashboardMetrics';
import {
    BarChartHorizontal,
    BarChartVertical,
} from '../lib/chartUtils';

// ============================================================
// Props
// ============================================================

interface DashboardViewProps {
    equipos: EquipoRecepcion[];
    ordenes: OrdenTrabajo[];
}

interface KpiCardProps {
    label: string;
    value: string;
    icon: React.ReactNode;
    /** Color de la barra lateral (clase Tailwind). */
    borderColor: string;
    /** Color del icono (clase Tailwind). */
    iconColor: string;
    /** Color de fondo del icono (clase Tailwind). */
    iconBg: string;
}

// ============================================================
// Sub-componentes
// ============================================================

const KpiCard: React.FC<KpiCardProps> = ({
    label,
    value,
    icon,
    borderColor,
    iconColor,
    iconBg,
}) => (
    <div
        className={`glass-panel p-4 flex items-center justify-between border-l-4 ${borderColor}`}
    >
        <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {label}
            </span>
            <div className="text-xl font-bold text-white mt-0.5 font-mono">
                {value}
            </div>
        </div>
        <div
            className={`w-10 h-10 rounded-xl ${iconBg} border border-white/10 ${iconColor} flex items-center justify-center`}
        >
            {icon}
        </div>
    </div>
);

// ============================================================
// Componente principal
// ============================================================

export const DashboardView: React.FC<DashboardViewProps> = ({
    equipos,
    ordenes,
}) => {
    const kpis = calcularKPIs(equipos, ordenes);
    const distribucion = distribucionPorEstado(equipos);
    const productos = topProductos(ordenes, 5);
    const servicios = topServicios(ordenes, 5);

    return (
        <div className="space-y-6">
            {/* Header de sección */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <LayoutDashboard className="w-5 h-5 text-indigo-400" />
                        Panel de Control
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        Resumen operativo y financiero calculado en tiempo real
                    </p>
                </div>
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-white/10 text-[10px] text-slate-400 font-mono">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Actualizado al instante
                </div>
            </div>

            {/* ============================================ */}
            {/* KPI Cards */}
            {/* ============================================ */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                    label="Total Equipos"
                    value={kpis.totalEquipos.toString()}
                    icon={<Smartphone className="w-5 h-5" />}
                    borderColor="border-l-indigo-500"
                    iconColor="text-indigo-400"
                    iconBg="bg-indigo-500/10 border-indigo-500/20"
                />
                <KpiCard
                    label="Ingresos Cobrados"
                    value={formatMoneda(kpis.ingresosTotales)}
                    icon={<TrendingUp className="w-5 h-5" />}
                    borderColor="border-l-emerald-500"
                    iconColor="text-emerald-400"
                    iconBg="bg-emerald-500/10 border-emerald-500/20"
                />
                <KpiCard
                    label="Ticket Promedio"
                    value={formatMoneda(kpis.ticketPromedio)}
                    icon={<DollarSign className="w-5 h-5" />}
                    borderColor="border-l-amber-500"
                    iconColor="text-amber-400"
                    iconBg="bg-amber-500/10 border-amber-500/20"
                />
                <KpiCard
                    label="Equipos Pendientes"
                    value={kpis.equiposPendientes.toString()}
                    icon={<Clock className="w-5 h-5" />}
                    borderColor="border-l-purple-500"
                    iconColor="text-purple-400"
                    iconBg="bg-purple-500/10 border-purple-500/20"
                />
            </div>

            {/* ============================================ */}
            {/* Distribución por estado + Top 5 Productos */}
            {/* ============================================ */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Distribución por estado */}
                <div className="glass-panel p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-sm font-semibold text-white">
                                Distribución por Estado
                            </h3>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                                Equipos en cada etapa del workflow
                            </p>
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Workflow
                        </span>
                    </div>
                    <BarChartVertical
                        data={distribucion.map(d => ({ label: d.label, value: d.cantidad }))}
                        color="bg-indigo-500"
                        emptyMessage="Aún no hay equipos registrados."
                    />
                </div>

                {/* Top 5 Productos */}
                <div className="glass-panel p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                                <Package className="w-4 h-4 text-emerald-400" />
                                Top 5 Productos
                            </h3>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                                Repuestos más vendidos por cantidad
                            </p>
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Inventario
                        </span>
                    </div>
                    <BarChartHorizontal
                        data={productos.map(p => ({
                            label: p.nombre,
                            value: p.cantidad,
                            displayValue: `${p.cantidad} uds`,
                        }))}
                        color="from-emerald-500 to-emerald-400"
                        valueTextColor="text-emerald-300"
                        emptyMessage="Aún no se han vendido productos."
                    />
                </div>
            </div>

            {/* ============================================ */}
            {/* Top 5 Servicios */}
            {/* ============================================ */}
            <div className="glass-panel p-5">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                            <Layers className="w-4 h-4 text-amber-400" />
                            Top 5 Servicios
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                            Servicios más realizados por cantidad
                        </p>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Catálogo
                    </span>
                </div>
                <BarChartHorizontal
                    data={servicios.map(s => ({
                        label: s.nombre,
                        value: s.cantidad,
                        displayValue: `${s.cantidad} serv.`,
                    }))}
                    color="from-amber-500 to-amber-400"
                    valueTextColor="text-amber-300"
                    emptyMessage="Aún no se han prestado servicios."
                />
            </div>

            {/* ============================================ */}
            {/* Nota al pie informativa */}
            {/* ============================================ */}
            <div className="text-center text-[10px] text-slate-500 pt-2">
                Métricas calculadas en cliente sobre los datos cargados · Sin filtrado por fecha
            </div>
        </div>
    );
};
