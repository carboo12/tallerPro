import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Layers, Plus, Sparkles, X, Wrench, Edit2, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { ServicioCatalogo } from "../types";
import { useToast } from "./ToastProvider";

interface ServiciosViewProps {
  servicios: ServicioCatalogo[];
  onAddServicio: (servicio: Partial<ServicioCatalogo>) => Promise<void>;
  onUpdateServicio: (id: number, data: Partial<ServicioCatalogo>) => Promise<void>;
  onDeleteServicio: (id: number) => Promise<void>;
}

export const ServiciosView: React.FC<ServiciosViewProps> = ({
  servicios, onAddServicio, onUpdateServicio, onDeleteServicio,
}) => {
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingServicio, setEditingServicio] = useState<ServicioCatalogo | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<ServicioCatalogo | null>(null);

  // Form state
  const [nombreServicio, setNombreServicio] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precioBase, setPrecioBase] = useState("");
  const [isVariablePrice, setIsVariablePrice] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => { setNombreServicio(""); setDescripcion(""); setPrecioBase(""); setIsVariablePrice(false); setErrorMsg(""); };

  const openAdd = () => { resetForm(); setIsAddOpen(true); };
  const openEdit = (s: ServicioCatalogo) => {
    setEditingServicio(s);
    setNombreServicio(s.nombre_servicio);
    setDescripcion(s.descripcion || "");
    setIsVariablePrice(s.precio_base === null);
    setPrecioBase(s.precio_base !== null ? String(s.precio_base) : "");
    setErrorMsg("");
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreServicio) { setErrorMsg("El nombre del servicio es obligatorio."); return; }
    setIsSubmitting(true);
    try {
      await onAddServicio({
        nombre_servicio: nombreServicio,
        descripcion,
        precio_base: isVariablePrice ? null : Number(precioBase || 0),
        es_precio_variable: isVariablePrice,
      });
      setIsAddOpen(false); resetForm();
    } catch (err: any) { setErrorMsg(err.message); toast.error("Error", err.message); }
    finally { setIsSubmitting(false); }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingServicio || !nombreServicio) { setErrorMsg("El nombre es obligatorio."); return; }
    setIsSubmitting(true);
    try {
      await onUpdateServicio(editingServicio.id, {
        nombre_servicio: nombreServicio,
        descripcion,
        precio_base: isVariablePrice ? null : Number(precioBase || 0),
      });
      setEditingServicio(null); resetForm();
    } catch (err: any) { setErrorMsg(err.message); toast.error("Error", err.message); }
    finally { setIsSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsSubmitting(true);
    try {
      await onDeleteServicio(deleteConfirm.id);
      setDeleteConfirm(null);
    } catch (err: any) { toast.error("Error al eliminar", err.message); setDeleteConfirm(null); }
    finally { setIsSubmitting(false); }
  };

  const FormModal = ({ title, onSubmit, onClose }: { title: string; onSubmit: (e: React.FormEvent) => void; onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md glass-panel p-6 text-slate-100"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2"><Layers className="w-5 h-5 text-amber-400" />{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        {errorMsg && <div className="mb-4 p-3 rounded-lg bg-rose-500/20 text-rose-300 text-xs">{errorMsg}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Nombre del Servicio *</label>
            <input type="text" value={nombreServicio} onChange={e => setNombreServicio(e.target.value)} className="w-full px-3 py-2 text-xs glass-input" required />
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
            <label className="flex items-center gap-2 text-xs text-slate-200 font-semibold cursor-pointer">
              <input type="checkbox" checked={isVariablePrice} onChange={e => setIsVariablePrice(e.target.checked)} className="rounded border-slate-700 bg-slate-800 text-amber-500 w-4 h-4" />
              <span>Precio Variable / Cotización por Inspección</span>
            </label>
            <p className="text-[11px] text-slate-400">Al activar, el técnico ingresa el precio al momento de la evaluación.</p>
          </div>
          {!isVariablePrice && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Precio Base ($)</label>
              <input type="number" step="0.01" placeholder="450.00" value={precioBase} onChange={e => setPrecioBase(e.target.value)} className="w-full px-3 py-2 text-xs glass-input font-mono font-bold text-amber-300" />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Descripción</label>
            <textarea rows={3} value={descripcion} onChange={e => setDescripcion(e.target.value)} className="w-full px-3 py-2 text-xs glass-input" />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-lg flex items-center gap-1.5 disabled:opacity-60">
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}Guardar
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2"><Layers className="w-5 h-5 text-amber-400" />Catálogo de Servicios Técnicos</h2>
          <p className="text-xs text-slate-400 mt-1">Lista de mano de obra, mantenimientos y servicios. Ahora con edición completa.</p>
        </div>
        <button onClick={openAdd} className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-lg shadow-amber-600/20 transition">
          <Plus className="w-4 h-4" /><span>Nuevo Servicio</span>
        </button>
      </div>

      {/* SERVICES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {servicios.map(serv => (
            <motion.div key={serv.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="glass-panel p-5 flex flex-col justify-between space-y-4 hover:border-amber-500/30 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    serv.precio_base === null ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1" : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  }`}>
                    {serv.precio_base === null && <Sparkles className="w-3 h-3 text-amber-400" />}
                    {serv.precio_base === null ? "Precio Variable" : "Tarifa Fija"}
                  </span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(serv)} className="p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded transition" title="Editar">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteConfirm(serv)} className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition" title="Eliminar">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-sm text-white">{serv.nombre_servicio}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{serv.descripcion || "Sin descripción detallada."}</p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 uppercase font-semibold">Valor Base:</span>
                <span className="font-mono text-sm font-bold text-amber-300">
                  {serv.precio_base === null ? "Sujeto a Valoración" : `$${serv.precio_base.toFixed(2)}`}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {isAddOpen && <FormModal title="Agregar Servicio Técnico" onSubmit={handleAdd} onClose={() => setIsAddOpen(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {editingServicio && <FormModal title={`Editar: ${editingServicio.nombre_servicio}`} onSubmit={handleEdit} onClose={() => { setEditingServicio(null); resetForm(); }} />}
      </AnimatePresence>

      {/* DELETE CONFIRM */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm glass-panel p-6 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">¿Eliminar servicio?</h3>
                <p className="text-xs text-slate-400 mt-1"><strong className="text-white">{deleteConfirm.nombre_servicio}</strong> será eliminado del catálogo permanentemente.</p>
              </div>
              <div className="flex gap-2 justify-center pt-2">
                <button onClick={() => setDeleteConfirm(null)} className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg">Cancelar</button>
                <button onClick={handleDelete} disabled={isSubmitting} className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-60">
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}Eliminar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
