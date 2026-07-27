import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Package, Plus, Search, AlertTriangle, Barcode, TrendingUp, X, Edit2, Trash2, Loader2, Tag
} from "lucide-react";
import { ProductoInventario } from "../types";
import { useToast } from "./ToastProvider";

const CATEGORIAS = ["General", "Pantallas", "Baterías", "Conectores", "Placas", "Memorias", "Accesorios", "Herramientas", "Otros"];

interface InventarioViewProps {
  productos: ProductoInventario[];
  onAddProducto: (producto: Partial<ProductoInventario>) => Promise<void>;
  onUpdateStock: (id: number, newStock: number) => Promise<void>;
  onUpdateProducto: (id: number, data: Partial<ProductoInventario & { categoria?: string }>) => Promise<void>;
  onDeleteProducto: (id: number) => Promise<void>;
}

const emptyForm = { codigo_barras: "", nombre: "", descripcion: "", categoria: "General", precio_venta: "", costo_compra: "", stock: "", stock_minimo: "3" };

export const InventarioView: React.FC<InventarioViewProps> = ({
  productos, onAddProducto, onUpdateStock, onUpdateProducto, onDeleteProducto,
}) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFilter, setCategoriaFilter] = useState("Todos");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState<ProductoInventario & { categoria?: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<ProductoInventario | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = productos.filter(p => {
    const matchSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.codigo_barras && p.codigo_barras.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchCat = categoriaFilter === "Todos" || (p as any).categoria === categoriaFilter;
    return matchSearch && matchCat;
  });

  const totalInversion = productos.reduce((acc, p) => acc + (p.costo_compra * p.stock), 0);
  const totalValorVenta = productos.reduce((acc, p) => acc + (p.precio_venta * p.stock), 0);
  const lowStockCount = productos.filter(p => p.stock <= p.stock_minimo).length;

  const openAdd = () => { setForm(emptyForm); setErrorMsg(""); setIsAddOpen(true); };
  const openEdit = (p: ProductoInventario & { categoria?: string }) => {
    setEditingProducto(p);
    setForm({
      codigo_barras: p.codigo_barras || "",
      nombre: p.nombre,
      descripcion: p.descripcion || "",
      categoria: p.categoria || "General",
      precio_venta: String(p.precio_venta),
      costo_compra: String(p.costo_compra),
      stock: String(p.stock),
      stock_minimo: String(p.stock_minimo),
    });
    setErrorMsg("");
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre || !form.precio_venta || !form.costo_compra) { setErrorMsg("Nombre, precio de venta y costo son obligatorios."); return; }
    setIsSubmitting(true);
    try {
      await onAddProducto({
        codigo_barras: form.codigo_barras || `750${Date.now().toString().substring(5)}`,
        nombre: form.nombre, descripcion: form.descripcion,
        precio_venta: Number(form.precio_venta), costo_compra: Number(form.costo_compra),
        stock: Number(form.stock || 0), stock_minimo: Number(form.stock_minimo || 2),
        ...(form.categoria ? { categoria: form.categoria } : {}),
      });
      setIsAddOpen(false); setForm(emptyForm);
    } catch (err: any) { setErrorMsg(err.message); toast.error("Error", err.message); }
    finally { setIsSubmitting(false); }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProducto || !form.nombre) { setErrorMsg("El nombre es obligatorio."); return; }
    setIsSubmitting(true);
    try {
      await onUpdateProducto(editingProducto.id, {
        codigo_barras: form.codigo_barras, nombre: form.nombre, descripcion: form.descripcion,
        categoria: form.categoria,
        precio_venta: Number(form.precio_venta), costo_compra: Number(form.costo_compra),
        stock: Number(form.stock), stock_minimo: Number(form.stock_minimo),
      });
      setEditingProducto(null); setForm(emptyForm);
    } catch (err: any) { setErrorMsg(err.message); toast.error("Error", err.message); }
    finally { setIsSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsSubmitting(true);
    try {
      await onDeleteProducto(deleteConfirm.id);
      setDeleteConfirm(null);
    } catch (err: any) { toast.error("No se pudo eliminar", err.message); setDeleteConfirm(null); }
    finally { setIsSubmitting(false); }
  };

  const ProductoForm = ({ title, onSubmit, onClose }: { title: string; onSubmit: (e: React.FormEvent) => void; onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }}
        className="relative w-full max-w-lg glass-panel p-6 text-slate-100 my-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2"><Package className="w-5 h-5 text-emerald-400" />{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        {errorMsg && <div className="mb-4 p-3 rounded-lg bg-rose-500/20 text-rose-300 text-xs">{errorMsg}</div>}
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Nombre del Repuesto *</label>
            <input type="text" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="ej: Pantalla OLED Samsung S23" className="w-full px-3 py-2 text-xs glass-input" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Código de Barras</label>
              <input type="text" value={form.codigo_barras} onChange={e => setForm({...form, codigo_barras: e.target.value})} className="w-full px-3 py-2 text-xs glass-input font-mono" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Categoría</label>
              <select value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} className="w-full px-3 py-2 text-xs glass-input">
                {CATEGORIAS.map(c => <option key={c} value={c} className="bg-slate-900">{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Costo Compra ($) *</label>
              <input type="number" step="0.01" value={form.costo_compra} onChange={e => setForm({...form, costo_compra: e.target.value})} className="w-full px-3 py-2 text-xs glass-input font-mono" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Precio Venta ($) *</label>
              <input type="number" step="0.01" value={form.precio_venta} onChange={e => setForm({...form, precio_venta: e.target.value})} className="w-full px-3 py-2 text-xs glass-input font-mono font-bold text-emerald-400" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Stock Actual</label>
              <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="w-full px-3 py-2 text-xs glass-input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Stock Mínimo Alerta</label>
              <input type="number" value={form.stock_minimo} onChange={e => setForm({...form, stock_minimo: e.target.value})} className="w-full px-3 py-2 text-xs glass-input" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Descripción</label>
            <textarea rows={2} value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} className="w-full px-3 py-2 text-xs glass-input" />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-lg flex items-center gap-1.5 disabled:opacity-60">
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}Guardar
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
          <div><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Insumos</span><div className="text-xl font-bold text-white mt-0.5">{productos.length} Productos</div></div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center"><Package className="w-5 h-5" /></div>
        </div>
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-indigo-500">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Valor de Inventario</span>
            <div className="text-xl font-bold text-indigo-300 mt-0.5 font-mono">${totalValorVenta.toFixed(2)}</div>
            <span className="text-[10px] text-slate-500">Costo: ${totalInversion.toFixed(2)}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center"><TrendingUp className="w-5 h-5" /></div>
        </div>
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-amber-500">
          <div><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Alertas Stock Mínimo</span><div className="text-xl font-bold text-amber-400 mt-0.5">{lowStockCount} Críticos</div></div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center"><AlertTriangle className="w-5 h-5" /></div>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="glass-panel p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input type="text" placeholder="Buscar por código o nombre..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 text-xs glass-input" />
            </div>
            <select value={categoriaFilter} onChange={e => setCategoriaFilter(e.target.value)} className="px-3 py-2 text-xs glass-input min-w-[110px]">
              <option value="Todos">Todas</option>
              {CATEGORIAS.map(c => <option key={c} value={c} className="bg-slate-900">{c}</option>)}
            </select>
          </div>
          <button onClick={openAdd} className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition">
            <Plus className="w-4 h-4" /><span>Nuevo Repuesto</span>
          </button>
        </div>

        {/* INVENTORY TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">Código</th>
                <th className="px-4 py-3">Nombre & Descripción</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3 text-right">Costo</th>
                <th className="px-4 py-3 text-right">Precio Venta</th>
                <th className="px-4 py-3 text-center">Margen</th>
                <th className="px-4 py-3 text-center">Stock</th>
                <th className="px-4 py-3 text-center rounded-r-lg">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(prod => {
                const isLowStock = prod.stock <= prod.stock_minimo;
                const margin = prod.precio_venta > 0 ? (((prod.precio_venta - prod.costo_compra) / prod.precio_venta) * 100).toFixed(0) : "0";
                const categoria = (prod as any).categoria || "General";
                return (
                  <tr key={prod.id} className="hover:bg-white/5 transition">
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5"><Barcode className="w-3.5 h-3.5 text-indigo-400 shrink-0" /><span>{prod.codigo_barras || "N/A"}</span></div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{prod.nombre}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{prod.descripcion || "Sin descripción"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[10px] flex items-center gap-1 w-fit">
                        <Tag className="w-2.5 h-2.5" />{categoria}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-400">${prod.costo_compra.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">${prod.precio_venta.toFixed(2)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px]">+{margin}%</span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] ${isLowStock ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse" : "bg-slate-800 text-slate-200 border border-white/10"}`}>
                        {prod.stock} un.
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => onUpdateStock(prod.id, Math.max(0, prod.stock - 1))} className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center">-</button>
                        <button onClick={() => onUpdateStock(prod.id, prod.stock + 1)} className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center">+</button>
                        <button onClick={() => openEdit(prod as any)} className="w-6 h-6 rounded bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition" title="Editar">
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button onClick={() => setDeleteConfirm(prod)} className="w-6 h-6 rounded bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white flex items-center justify-center transition" title="Eliminar">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {isAddOpen && <ProductoForm title="Registrar Nuevo Repuesto" onSubmit={handleAdd} onClose={() => setIsAddOpen(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {editingProducto && <ProductoForm title={`Editar: ${editingProducto.nombre}`} onSubmit={handleEdit} onClose={() => { setEditingProducto(null); setForm(emptyForm); }} />}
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
                <h3 className="font-bold text-white text-base">¿Eliminar producto?</h3>
                <p className="text-xs text-slate-400 mt-1"><strong className="text-white">{deleteConfirm.nombre}</strong> será eliminado del inventario permanentemente.</p>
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
