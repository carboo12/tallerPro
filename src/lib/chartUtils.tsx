import React from 'react';

/**
 * Componentes de gráficos SVG nativos (sin dependencias externas).
 * Mantienen coherencia visual con la estética dark / glass del proyecto.
 */

// ============================================================
// BarChartHorizontal
// ============================================================

export interface BarChartItem {
    label: string;       // texto a la izquierda (ej: "Pantalla LCD")
    value: number;       // valor numérico (ej: cantidad o ingresos)
    displayValue?: string; // valor ya formateado a mostrar (opcional)
}

interface BarChartHorizontalProps {
    data: BarChartItem[];
    /** Color principal de la barra (clase Tailwind). */
    color?: string;        // ej: 'from-indigo-500 to-indigo-400'
    /** Color del texto del valor (clase Tailwind). */
    valueTextColor?: string; // ej: 'text-indigo-300'
    /** Altura de cada fila en píxeles. */
    rowHeight?: number;
    /** Mensaje cuando no hay datos. */
    emptyMessage?: string;
}

/**
 * Gráfico de barras horizontal simple, una fila por item.
 * El ancho de la barra se normaliza por el valor máximo del dataset.
 */
export const BarChartHorizontal: React.FC<BarChartHorizontalProps> = ({
    data,
    color = 'from-indigo-500 to-purple-500',
    valueTextColor = 'text-indigo-300',
    rowHeight = 36,
    emptyMessage = 'Sin datos para mostrar.',
}) => {
    if (data.length === 0) {
        return (
            <div className="text-center text-xs text-slate-500 py-8">
                {emptyMessage}
            </div>
        );
    }

    const max = Math.max(...data.map(d => d.value), 1);

    return (
        <div className="space-y-2">
            {data.map((item, idx) => {
                const pct = Math.max((item.value / max) * 100, 2); // min 2% para visibilidad
                return (
                    <div
                        key={`${item.label}-${idx}`}
                        className="flex items-center gap-3"
                        style={{ minHeight: rowHeight }}
                    >
                        {/* Label */}
                        <div
                            className="text-[11px] text-slate-300 truncate text-right"
                            style={{ width: '40%', minWidth: 0 }}
                            title={item.label}
                        >
                            {item.label}
                        </div>

                        {/* Track + bar */}
                        <div className="flex-1 relative h-2.5 bg-slate-800/70 rounded-full overflow-hidden border border-white/5">
                            <div
                                className={`absolute inset-y-0 left-0 bg-gradient-to-r ${color} rounded-full transition-all duration-500`}
                                style={{ width: `${pct}%` }}
                            />
                        </div>

                        {/* Value */}
                        <div
                            className={`text-[11px] font-mono font-semibold ${valueTextColor} text-right tabular-nums`}
                            style={{ width: '90px' }}
                        >
                            {item.displayValue ?? item.value.toString()}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

// ============================================================
// BarChartVertical (para distribución por estado)
// ============================================================

interface BarChartVerticalProps {
    data: { label: string; value: number }[];
    /** Color base (clase Tailwind de fondo). */
    color?: string; // ej: 'bg-indigo-500'
    emptyMessage?: string;
}

/**
 * Gráfico de barras vertical compacto, útil para la distribución por estado.
 */
export const BarChartVertical: React.FC<BarChartVerticalProps> = ({
    data,
    color = 'bg-indigo-500',
    emptyMessage = 'Sin datos para mostrar.',
}) => {
    if (data.length === 0) {
        return (
            <div className="text-center text-xs text-slate-500 py-8">
                {emptyMessage}
            </div>
        );
    }

    const max = Math.max(...data.map(d => d.value), 1);

    return (
        <div className="flex items-end justify-between gap-2 h-40 px-2">
            {data.map((item, idx) => {
                const pct = Math.max((item.value / max) * 100, 4);
                return (
                    <div
                        key={`${item.label}-${idx}`}
                        className="flex-1 flex flex-col items-center justify-end gap-2 min-w-0"
                        title={`${item.label}: ${item.value}`}
                    >
                        <div
                            className={`text-[10px] font-bold text-white font-mono ${item.value > 0 ? '' : 'opacity-0'}`}
                        >
                            {item.value}
                        </div>
                        <div
                            className={`w-full ${color} rounded-t-md transition-all duration-700 shadow-lg shadow-indigo-900/30 border border-white/10`}
                            style={{ height: `${pct}%`, minHeight: '4px' }}
                        />
                        <div
                            className="text-[9px] text-slate-400 text-center leading-tight w-full truncate"
                            title={item.label}
                        >
                            {item.label}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
