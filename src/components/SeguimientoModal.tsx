import React, { useState } from 'react';
import { 
  Search, 
  X, 
  CheckCircle2, 
  Clock, 
  Wrench, 
  ShieldCheck, 
  Smartphone, 
  DollarSign, 
  AlertCircle,
  FileText,
  QrCode
} from 'lucide-react';
import { EquipoRecepcion, OrdenTrabajo, Cliente } from '../types';

interface SeguimientoModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipos: EquipoRecepcion[];
  ordenes: OrdenTrabajo[];
  clientes: Cliente[];
  onAprobarCotizacion?: (equipoId: number) => void;
}

export const SeguimientoModal: React.FC<SeguimientoModalProps> = ({
  isOpen,
  onClose,
  equipos,
  ordenes,
  clientes,
  onAprobarCotizacion,
}) => {
  const [ticketSearch, setTicketSearch] = useState('');
  const [foundEquipo, setFoundEquipo] = useState<EquipoRecepcion | null>(null);
  const [foundOrden, setFoundOrden] = useState<OrdenTrabajo | null>(null);
  const [searched, setSearched] = useState(false);

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSearch.trim()) return;

    const query = ticketSearch.trim().toUpperCase();
    const eq = equipos.find(e => e.codigo_ticket.toUpperCase() === query);
    if (eq) {
      setFoundEquipo(eq);
      const ord = ordenes.find(o => o.equipo_id === eq.id) || null;
      setFoundOrden(ord);
    } else {
      setFoundEquipo(null);
      setFoundOrden(null);
    }
    setSearched(true);
  };

  const getStepStatus = (stepName: string, currentStatus: string) => {
    const stepsOrder = ['RECIBIDO', 'EN_DIAGNOSTICO', 'ESPERA_APROBACION', 'REPARADO', 'ENTREGADO'];
    const currentIdx = stepsOrder.indexOf(currentStatus);
    const stepIdx = stepsOrder.indexOf(stepName);

    if (currentStatus === 'CANCELADO') return 'CANCELADO';
    if (stepIdx < currentIdx) return 'COMPLETED';
    if (stepIdx === currentIdx) return 'ACTIVE';
    return 'PENDING';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl glass-panel p-6 my-8 text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Seguimiento de Reparación en Línea</h2>
              <p className="text-xs text-slate-400">Consulte el estado actual de su dispositivo en tiempo real</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg bg-white/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="my-6 space-y-2">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Ingrese su Código de Ticket
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-indigo-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="ej: TCK-2026-0001"
                value={ticketSearch}
                onChange={(e) => setTicketSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs glass-input font-mono uppercase font-bold text-indigo-300"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/30 transition"
            >
              Consultar
            </button>
          </div>
        </form>

        {/* SEARCH RESULT */}
        {searched && !foundEquipo && (
          <div className="p-6 text-center rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 space-y-2">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <h4 className="text-sm font-bold">Ticket no encontrado</h4>
            <p className="text-xs text-slate-400">Verifique el número ingresado en su comprobante o solicite asistencia en recepción.</p>
          </div>
        )}

        {foundEquipo && (
          <div className="space-y-6">
            
            {/* Device Info Header */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/30">
                    {foundEquipo.codigo_ticket}
                  </span>
                  <span className="text-xs text-slate-300 font-semibold">{foundEquipo.tipo_equipo}</span>
                </div>
                <h3 className="text-base font-bold text-white mt-1">
                  {foundEquipo.marca} {foundEquipo.modelo}
                </h3>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Fase Actual</span>
                <span className="text-xs font-bold text-emerald-400 uppercase bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30">
                  {foundEquipo.estado.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* TIMELINE PROGRESSION */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4">Línea de Tiempo del Mantenimiento</h4>
              
              <div className="space-y-3">
                {[
                  { key: 'RECIBIDO', title: '1. Recepción Registrada', desc: 'Equipo ingresado y fotografiado en sistema' },
                  { key: 'EN_DIAGNOSTICO', title: '2. En Diagnóstico Técnico', desc: 'Pruebas de tarjeta, multímetro y desensamble' },
                  { key: 'ESPERA_APROBACION', title: '3. Cotización & Aprobación', desc: 'Evaluación enviada para autorización de cliente' },
                  { key: 'REPARADO', title: '4. Reparado / Listo para Entrega', desc: 'Intervención finalizada y pruebas de calidad ok' },
                  { key: 'ENTREGADO', title: '5. Entregado al Cliente', desc: 'Servicio concluido satisfactoriamente' },
                ].map((step, idx) => {
                  const status = getStepStatus(step.key, foundEquipo.estado);
                  return (
                    <div key={step.key} className="flex items-start gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                        status === 'COMPLETED'
                          ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-500/40'
                          : status === 'ACTIVE'
                          ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/30 animate-pulse'
                          : 'bg-slate-800 text-slate-500 border border-white/10'
                      }`}>
                        {status === 'COMPLETED' ? '✓' : idx + 1}
                      </div>
                      <div className="flex-1">
                        <div className={`text-xs font-bold ${status === 'ACTIVE' ? 'text-indigo-300' : status === 'COMPLETED' ? 'text-emerald-300' : 'text-slate-400'}`}>
                          {step.title}
                        </div>
                        <div className="text-[11px] text-slate-500">{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* QUOTE & TECHNICAL NOTES SUMMARY */}
            {foundOrden && (
              <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-3">
                <h4 className="text-xs font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Dictamen Técnico & Presupuesto
                </h4>

                {foundOrden.notas_tecnicas && (
                  <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded border border-white/5 italic">
                    "{foundOrden.notas_tecnicas}"
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                  <span className="text-slate-400 font-medium">Monto Total Estimado:</span>
                  <span className="font-mono text-base font-bold text-emerald-400">${foundOrden.total.toFixed(2)}</span>
                </div>

                {foundEquipo.estado === 'ESPERA_APROBACION' && onAprobarCotizacion && (
                  <div className="pt-2">
                    <button
                      onClick={() => onAprobarCotizacion(foundEquipo.id)}
                      className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg text-xs font-bold shadow-lg flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Aprobar Cotización y Proceder con la Reparación</span>
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
