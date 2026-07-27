import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Users, UserPlus, Search, Phone, Mail, MapPin, X, Edit2, Trash2, AlertTriangle, Loader2
} from "lucide-react";
import { Cliente, EquipoRecepcion } from "../types";
import { useToast } from "./ToastProvider";

interface ClientesViewProps {
  clientes: Cliente[];
  equipos: EquipoRecepcion[];
  onAddCliente: (cliente: Partial<Cliente>) => Promise<Cliente>;
  onUpdateCliente: (id: number, data: Partial<Cliente>) => Promise<void>;
  onDeleteCliente: (id: number) => Promise<void>;
}

const emptyForm = { nombre_completo: "", telefono: "", email: "", direccion: "" };

export const ClientesView: React.FC<ClientesViewProps> = ({
  clientes, equipos, onAddCliente, onUpdateCliente, onDeleteCliente,
}) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Cliente | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = clientes.filter(c =>
    c.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.telefono.includes(searchTerm) ||
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const openAdd = () => { setForm(emptyForm); setErrorMsg(""); setIsAddModalOpen(true); };
  const openEdit = (c: Cliente) => {
    setEditingCliente(c);
    setForm({ nombre_completo: c.nombre_completo, telefono: c.telefono, email: c.email || "", direccion: c.direccion || "" });
    setErrorMsg("");
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre_completo || !form.telefono) { setErrorMsg("Nombre y teléfono son requeridos."); return; }
    setIsSubmitting(true);
    try {
      await onAddCliente(form);
      setIsAddModalOpen(false);
      setForm(emptyForm);
    } catch (err: any) {
      setErrorMsg(err.message || "Error al agregar cliente");
      toast.error("Error", err.message);
    } finally { setIsSubmitting(false); }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCliente) return;
    if (!form.nombre_completo || !form.telefono) { setErrorMsg("Nombre y teléfono son requeridos."); return; }
    setIsSubmitting(true);
    try {
      await onUpdateCliente(editingCliente.id, form);
      setEditingCliente(null);
    } catch (err: any) {
      setErrorMsg(err.message || "Error al actualizar cliente");
      toast.error("Error", err.message);
    } finally { setIsSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsSubmitting(true);
    try {
      await onDeleteCliente(deleteConfirm.id);
      setDeleteConfirm(null);
    } catch (err: any) {
      toast.error("No se pudo eliminar", err.message);
      setDeleteConfirm(null);
    } finally { setIsSubmitting(false); }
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
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-cyan-400" />{title}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        {errorMsg && <div className="mb-4 p-3 rounded-lg bg-rose-500/20 text-rose-300 text-xs">{errorMsg}</div>}
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Nombre Completo *</label>
            <input type="text" value={form.nombre_completo} onChange={e => setForm({...form, nombre_completo: e.target.value})} className="w-full px-3 py-2 text-xs glass-input" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Teléfono / WhatsApp *</label>
            <input type="text" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} className="w-full px-3 py-2 text-xs glass-input" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Correo Electrónico</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 text-xs glass-input" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Dirección</label>
            <textarea rows={2} value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} className="w-full px-3 py-2 text-xs glass-input" />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-lg shadow-lg flex items-center gap-1.5 disabled:opacity-60">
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
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />Directorio de Clientes
          </h2>
          <p className="text-xs text-slate-400 mt-1">Gestión completa de clientes: buscar, editar y eliminar registros.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input type="text" placeholder="Buscar por nombre o teléfono..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 text-xs glass-input" />
          </div>
          <button onClick={openAdd} className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-lg shadow-cyan-600/20 transition">
            <UserPlus className="w-4 h-4" /><span>Nuevo Cliente</span>
          </button>
        </div>
      </div>

      {/* CLIENTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filtered.map(cli => {
            const clientEquipos = equipos.filter(e => e.cliente_id === cli.id);
            return (
              <motion.div
                key={cli.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-panel p-5 space-y-4 hover:border-cyan-500/30 transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-white">{cli.nombre_completo}</h3>
                    <span className="text-[10px] text-slate-500 font-mono">ID Cliente: #{cli.id}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">{clientEquipos.length} Disp.</span>
                    <button onClick={() => openEdit(cli)} className="p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded transition" title="Editar cliente">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteConfirm(cli)} className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition" title="Eliminar cliente">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-cyan-400" /><a href={`tel:${cli.telefono}`} className="hover:underline font-mono">{cli.telefono}</a></div>
                  {cli.email && <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-cyan-400" /><span className="truncate">{cli.email}</span></div>}
                  {cli.direccion && <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" /><span className="truncate text-slate-400">{cli.direccion}</span></div>}
                </div>
                {clientEquipos.length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-1">
                    <span className="text-[10px] font-semibold uppercase text-slate-500">Historial:</span>
                    <div className="flex flex-wrap gap-1">
                      {clientEquipos.map(eq => (
                        <span key={eq.id} className="text-[10px] bg-slate-900/90 text-slate-300 px-2 py-0.5 rounded border border-white/10">
                          {eq.codigo_ticket} - {eq.marca} {eq.modelo}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* ADD MODAL */}
      <AnimatePresence>
        {isAddModalOpen && <FormModal title="Registrar Nuevo Cliente" onSubmit={handleSubmitAdd} onClose={() => setIsAddModalOpen(false)} />}
      </AnimatePresence>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {editingCliente && <FormModal title={`Editar: ${editingCliente.nombre_completo}`} onSubmit={handleSubmitEdit} onClose={() => setEditingCliente(null)} />}
      </AnimatePresence>

      {/* DELETE CONFIRM */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm glass-panel p-6 text-slate-100 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">¿Eliminar cliente?</h3>
                <p className="text-xs text-slate-400 mt-1">Esta acción no se puede deshacer. El cliente <strong className="text-white">{deleteConfirm.nombre_completo}</strong> será eliminado permanentemente.</p>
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
