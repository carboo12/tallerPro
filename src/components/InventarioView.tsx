import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  AlertTriangle, 
  Barcode, 
  DollarSign, 
  Layers, 
  TrendingUp, 
  X,
  CheckCircle2
} from 'lucide-react';
import { ProductoInventario } from '../types';
import { BarcodeSVG } from '../lib/barcodeUtils';

interface InventarioViewProps {
  productos: ProductoInventario[];
  onAddProducto: (producto: Partial<ProductoInventario>) => Promise<void>;
  onUpdateStock: (id: number, newStock: number) => Promise<void>;
}

export const InventarioView: React.FC<InventarioViewProps> = ({
  productos,
  onAddProducto,
  onUpdateStock,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProducto, setNewProducto] = useState({
    codigo_barras: '',
    nombre: '',
    descripcion: '',
    precio_venta: '',
    costo_compra: '',
    stock: '',
    stock_minimo: '3'
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filtered = productos.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.codigo_barras && p.codigo_barras.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (p.descripcion && p.descripcion.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalInversion = productos.reduce((acc, p) => acc + (p.costo_compra * p.stock), 0);
  const totalValorVenta = productos.reduce((acc, p) => acc + (p.precio_venta * p.stock), 0);
  const lowStockCount = productos.filter(p => p.stock <= p.stock_minimo).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProducto.nombre || !newProducto.precio_venta || !newProducto.costo_compra) {
      setErrorMsg('Nombre, precio de venta y costo de compra son obligatorios.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await onAddProducto({
        codigo_barras: newProducto.codigo_barras || `750${Date.now().toString().substring(5)}`,
        nombre: newProducto.nombre,
        descripcion: newProducto.descripcion,
        precio_venta: Number(newProducto.precio_venta),
        costo_compra: Number(newProducto.costo_compra),
        stock: Number(newProducto.stock || 0),
        stock_minimo: Number(newProducto.stock_minimo || 2)
      });

      setIsModalOpen(false);
      setNewProducto({
        codigo_barras: '',
        nombre: '',
        descripcion: '',
        precio_venta: '',
        costo_compra: '',
        stock: '',
        stock_minimo: '3'
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al agregar producto');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Insumos / Repuestos</span>
            <div className="text-xl font-bold text-white mt-0.5">{productos.length} Productos</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-indigo-500">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Valor de Inventario</span>
            <div className="text-xl font-bold text-indigo-300 mt-0.5 font-mono">${totalValorVenta.toFixed(2)}</div>
            <span className="text-[10px] text-slate-500">Costo: ${totalInversion.toFixed(2)}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-amber-500">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Alertas de Stock Mínimo</span>
            <div className="text-xl font-bold text-amber-400 mt-0.5">{lowStockCount} Críticos</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* CONTROLS & TABLE HEADER */}
      <div className="glass-panel p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por código de barras o nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs glass-input"
            />
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Repuesto</span>
          </button>
        </div>

        {/* INVENTORY TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">Código</th>
                <th className="px-4 py-3">Nombre & Descripción</th>
                <th className="px-4 py-3 text-right">Costo Compra</th>
                <th className="px-4 py-3 text-right">Precio Venta</th>
                <th className="px-4 py-3 text-center">Margen</th>
                <th className="px-4 py-3 text-center">Stock</th>
                <th className="px-4 py-3 text-center rounded-r-lg">Ajuste Rápido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((prod) => {
                const isLowStock = prod.stock <= prod.stock_minimo;
                const margin = prod.precio_venta > 0 
                  ? (((prod.precio_venta - prod.costo_compra) / prod.precio_venta) * 100).toFixed(0) 
                  : '0';

                return (
                  <tr key={prod.id} className="hover:bg-white/5 transition">
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Barcode className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>{prod.codigo_barras || 'N/A'}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{prod.nombre}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{prod.descripcion || 'Sin descripción'}</div>
                    </td>

                    <td className="px-4 py-3 text-right font-mono text-slate-400">
                      ${prod.costo_compra.toFixed(2)}
                    </td>

                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                      ${prod.precio_venta.toFixed(2)}
                    </td>

                    <td className="px-4 py-3 text-center font-semibold text-slate-300">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px]">
                        +{margin}%
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center font-bold">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] ${
                        isLowStock
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                          : 'bg-slate-800 text-slate-200 border border-white/10'
                      }`}>
                        {prod.stock} un.
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onUpdateStock(prod.id, Math.max(0, prod.stock - 1))}
                          className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center"
                          title="Restar 1"
                        >
                          -
                        </button>
                        <button
                          onClick={() => onUpdateStock(prod.id, prod.stock + 1)}
                          className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center"
                          title="Sumar 1"
                        >
                          +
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

      {/* NEW PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg glass-panel p-6 text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-400" />
                Registrar Nuevo Repuesto / Producto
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

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nombre del Repuesto *</label>
                <input
                  type="text"
                  placeholder="ej: Módulo OLED Samsung S21"
                  value={newProducto.nombre}
                  onChange={(e) => setNewProducto({ ...newProducto, nombre: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Código de Barras (Opcional)</label>
                <input
                  type="text"
                  placeholder="ej: 75010001001"
                  value={newProducto.codigo_barras}
                  onChange={(e) => setNewProducto({ ...newProducto, codigo_barras: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Costo Compra ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="450.00"
                    value={newProducto.costo_compra}
                    onChange={(e) => setNewProducto({ ...newProducto, costo_compra: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Precio Venta ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="890.00"
                    value={newProducto.precio_venta}
                    onChange={(e) => setNewProducto({ ...newProducto, precio_venta: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input font-mono font-bold text-emerald-400"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Stock Inicial</label>
                  <input
                    type="number"
                    value={newProducto.stock}
                    onChange={(e) => setNewProducto({ ...newProducto, stock: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Stock Mínimo Alerta</label>
                  <input
                    type="number"
                    value={newProducto.stock_minimo}
                    onChange={(e) => setNewProducto({ ...newProducto, stock_minimo: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Descripción Corta</label>
                <textarea
                  rows={2}
                  placeholder="Detalles de compatibilidad, marca o proveedor..."
                  value={newProducto.descripcion}
                  onChange={(e) => setNewProducto({ ...newProducto, descripcion: e.target.value })}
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
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-lg"
                >
                  Guardar Repuesto
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
