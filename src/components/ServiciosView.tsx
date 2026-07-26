import React, { useState } from 'react';
import { 
  Layers, 
  Plus, 
  Sparkles, 
  DollarSign, 
  CheckCircle, 
  X,
  Wrench
} from 'lucide-react';
import { ServicioCatalogo } from '../types';

interface ServiciosViewProps {
  servicios: ServicioCatalogo[];
  onAddServicio: (servicio: Partial<ServicioCatalogo>) => Promise<void>;
}

export const ServiciosView: React.FC<ServiciosViewProps> = ({
  servicios,
  onAddServicio,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isVariablePrice, setIsVariablePrice] = useState(false);
  const [nombreServicio, setNombreServicio] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precioBase, setPrecioBase] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreServicio) {
      setErrorMsg('El nombre del servicio es obligatorio.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await onAddServicio({
        nombre_servicio: nombreServicio,
        descripcion,
        precio_base: isVariablePrice ? null : Number(precioBase || 0),
        es_precio_variable: isVariablePrice
      });

      setIsModalOpen(false);
      setNombreServicio('');
      setDescripcion('');
      setPrecioBase('');
      setIsVariablePrice(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar servicio.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER & ACTION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            Catálogo de Servicios Técnicos
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Lista de mano de obra, mantenimientos y servicios con soporte para cotizaciones variables.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-lg shadow-amber-600/20 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Servicio</span>
        </button>
      </div>

      {/* SERVICES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {servicios.map((serv) => (
          <div key={serv.id} className="glass-panel p-5 flex flex-col justify-between space-y-4 hover:border-amber-500/30 transition">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  serv.precio_base === null
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1'
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}>
                  {serv.precio_base === null && <Sparkles className="w-3 h-3 text-amber-400" />}
                  {serv.precio_base === null ? 'Precio Variable' : 'Tarifa Fija'}
                </span>
                <Wrench className="w-4 h-4 text-slate-500" />
              </div>

              <h3 className="font-bold text-sm text-white">{serv.nombre_servicio}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {serv.descripcion || 'Sin descripción detallada.'}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 uppercase font-semibold">Valor Base:</span>
              <span className="font-mono text-sm font-bold text-amber-300">
                {serv.precio_base === null ? 'Sujeto a Valoración' : `$${serv.precio_base.toFixed(2)}`}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* NEW SERVICE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md glass-panel p-6 text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-400" />
                Agregar Servicio Técnico
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/20 text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nombre del Servicio *</label>
                <input
                  type="text"
                  placeholder="ej: Micro-soldadura BGA o Limpieza Isopropílica"
                  value={nombreServicio}
                  onChange={(e) => setNombreServicio(e.target.value)}
                  className="w-full px-3 py-2 text-xs glass-input"
                  required
                />
              </div>

              {/* Price mode toggle */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
                <label className="flex items-center gap-2 text-xs text-slate-200 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isVariablePrice}
                    onChange={(e) => setIsVariablePrice(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500 w-4 h-4"
                  />
                  <span>Precio Variable / Cotización por Inspección (NULL)</span>
                </label>
                <p className="text-[11px] text-slate-400 leading-tight">
                  Al marcar esta opción, el técnico deberá ingresar obligatoriamente el precio unitario acordado al momento de realizar la evaluación.
                </p>
              </div>

              {!isVariablePrice && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Precio Base Estándar ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="ej: 450.00"
                    value={precioBase}
                    onChange={(e) => setPrecioBase(e.target.value)}
                    className="w-full px-3 py-2 text-xs glass-input font-mono font-bold text-amber-300"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Descripción del Trabajo</label>
                <textarea
                  rows={3}
                  placeholder="Explique qué incluye el procedimiento..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full px-3 py-2 text-xs glass-input"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-lg"
                >
                  Guardar Servicio
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
