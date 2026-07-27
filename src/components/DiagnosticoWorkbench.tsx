import React, { useState, useEffect } from "react";
import {
  Wrench, Package, Plus, Trash2, Printer, FileText, User, Sparkles,
  Layers, ChevronRight, ShieldAlert, Brain, Loader2, X, CheckCircle, Users
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  EquipoRecepcion, OrdenTrabajo, ProductoInventario, ServicioCatalogo, EstadoEquipo, EstadoPago, RolUsuario, Usuario
} from "../types";
import { useToast } from "./ToastProvider";

interface DiagnosticoWorkbenchProps {
  equipo: EquipoRecepcion | null;
  orden: OrdenTrabajo | null;
  productos: ProductoInventario[];
  servicios: ServicioCatalogo[];
  onUpdateEstadoEquipo: (equipoId: number, estado: EstadoEquipo) => Promise<void>;
  onAddItem: (ordenId: number, item: {
    tipo_item: "PRODUCTO" | "SERVICIO";
    producto_id?: number;
    servicio_id?: number;
    descripcion_item: string;
    cantidad: number;
    precio_unitario: number;
  }) => Promise<void>;
  onDeleteItem: (ordenId: number, itemId: number) => Promise<void>;
  onUpdateOrden: (ordenId: number, updates: {
    descuento?: number; estado_pago?: EstadoPago; notas_tecnicas?: string; tecnico_id?: number;
  }) => Promise<void>;
  onOpenPrintModal: (ordenId: number) => void;
  currentRol: RolUsuario;
}

export const DiagnosticoWorkbench: React.FC<DiagnosticoWorkbenchProps> = ({
  equipo, orden, productos, servicios,
  onUpdateEstadoEquipo, onAddItem, onDeleteItem, onUpdateOrden, onOpenPrintModal, currentRol,
}) => {
  const { toast } = useToast();
  const [selectedTipoItem, setSelectedTipoItem] = useState<"SERVICIO" | "PRODUCTO">("SERVICIO");
  const [selectedServicioId, setSelectedServicioId] = useState<number | "">("");
  const [selectedProductoId, setSelectedProductoId] = useState<number | "">("");
  const [customPrecio, setCustomPrecio] = useState<string>("");
  const [cantidad, setCantidad] = useState<number>(1);
  const [notasTecnicas, setNotasTecnicas] = useState<string>(orden?.notas_tecnicas || "");
  const [descuento, setDescuento] = useState<number>(orden?.descuento || 0);
  const [ivaPercent, setIvaPercent] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Técnico assignment
  const [tecnicos, setTecnicos] = useState<Usuario[]>([]);
  const [selectedTecnicoId, setSelectedTecnicoId] = useState<number | "">(orden?.tecnico_id || "");

  // Gemini AI
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiDiagnostico, setAIDiagnostico] = useState("");
  const [aiError, setAIError] = useState("");

  useEffect(() => {
    if (orden) {
      setNotasTecnicas(orden.notas_tecnicas || "");
      setDescuento(orden.descuento || 0);
      setSelectedTecnicoId(orden.tecnico_id || "");
    }
  }, [orden]);

  useEffect(() => {
    fetch("/api/v1/usuarios").then(r => r.json()).then((data: Usuario[]) => {
      setTecnicos(data.filter(u => u.rol === "TECNICO" || u.rol === "ADMIN"));
    }).catch(() => {});
  }, []);

  if (!equipo || !orden) {
    return (
      <div className="glass-panel p-12 text-center text-slate-400 flex flex-col items-center justify-center my-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
          <Wrench className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-white">Seleccione un Ticket de Trabajo</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md">Elija un equipo desde la lista de recepción para comenzar el diagnóstico y cotización.</p>
      </div>
    );
  }

  const selectedServicio = servicios.find(s => s.id === Number(selectedServicioId));
  const selectedProducto = productos.find(p => p.id === Number(selectedProductoId));

  const handleServicioSelect = (id: number) => {
    setSelectedServicioId(id);
    const serv = servicios.find(s => s.id === id);
    if (serv) {
      if (serv.precio_base === null) { setCustomPrecio(""); }
      else { setCustomPrecio(String(serv.precio_base)); }
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (selectedTipoItem === "SERVICIO") {
      if (!selectedServicioId) { setErrorMsg("Seleccione un servicio del catálogo."); return; }
      if (selectedServicio?.precio_base === null && (!customPrecio || Number(customPrecio) <= 0)) {
        setErrorMsg("Este servicio tiene precio variable. Ingrese la cotización fijada."); return;
      }
      try {
        setIsSubmitting(true);
        await onAddItem(orden.id, {
          tipo_item: "SERVICIO",
          servicio_id: Number(selectedServicioId),
          descripcion_item: selectedServicio ? `${selectedServicio.nombre_servicio}${selectedServicio.precio_base === null ? " (Cotización técnica)" : ""}` : "Servicio",
          cantidad: Number(cantidad),
          precio_unitario: Number(customPrecio || selectedServicio?.precio_base || 0),
        });
        setSelectedServicioId(""); setCustomPrecio("");
      } catch (err: any) { setErrorMsg(err.message || "Error al agregar servicio."); }
      finally { setIsSubmitting(false); }
    } else {
      if (!selectedProductoId) { setErrorMsg("Seleccione un producto del inventario."); return; }
      if (selectedProducto && selectedProducto.stock < cantidad) {
        setErrorMsg(`Stock insuficiente. Disponible: ${selectedProducto.stock} unidades.`); return;
      }
      try {
        setIsSubmitting(true);
        await onAddItem(orden.id, {
          tipo_item: "PRODUCTO",
          producto_id: Number(selectedProductoId),
          descripcion_item: selectedProducto?.nombre || "Producto",
          cantidad: Number(cantidad),
          precio_unitario: selectedProducto?.precio_venta || 0,
        });
        setSelectedProductoId(""); setCantidad(1);
      } catch (err: any) { setErrorMsg(err.message || "Error al agregar repuesto."); }
      finally { setIsSubmitting(false); }
    }
  };

  const handleSaveNotas = async () => {
    try {
      await onUpdateOrden(orden.id, { notas_tecnicas: notasTecnicas, descuento: Number(descuento) });
    } catch (err: any) { setErrorMsg(err.message || "Error al guardar notas"); }
  };

  const handleAssignTecnico = async (tecnicoId: number | "") => {
    setSelectedTecnicoId(tecnicoId);
    if (tecnicoId === "") return;
    try {
      await onUpdateOrden(orden.id, { tecnico_id: Number(tecnicoId) });
    } catch (err: any) { toast.error("Error", err.message); }
  };

  const handlePaymentStatus = async (status: EstadoPago) => {
    try { await onUpdateOrden(orden.id, { estado_pago: status }); }
    catch (err: any) { setErrorMsg(err.message || "Error al cambiar estado de pago"); }
  };

  const handleGeminiDiagnostico = async () => {
    setIsAIOpen(true);
    setIsAILoading(true);
    setAIError("");
    setAIDiagnostico("");
    try {
      const res = await fetch("/api/v1/gemini/diagnostico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          falla_reportada: equipo.motivo_ingreso,
          notas_tecnicas: notasTecnicas,
          tipo_equipo: equipo.tipo_equipo,
          marca: equipo.marca,
          modelo: equipo.modelo,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setAIError(data.error || "Error al consultar Gemini"); return; }
      setAIDiagnostico(data.diagnostico);
    } catch (err: any) {
      setAIError(`Error de conexión: ${err.message}`);
    } finally {
      setIsAILoading(false);
    }
  };

  // Financial summary with IVA
  const subtotalConDescuento = Math.max(0, orden.subtotal - descuento);
  const ivaAmount = subtotalConDescuento * (ivaPercent / 100);
  const totalFinal = subtotalConDescuento + ivaAmount;

  return (
    <div className="space-y-6">
      {/* TICKET HEADER CARD */}
      <div className="glass-panel p-6 border-l-4 border-l-indigo-500 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-slate-900">
            <img src={equipo.foto_url || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600"} alt={equipo.modelo} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">{equipo.codigo_ticket}</span>
              <span className="text-xs font-semibold text-slate-300 bg-slate-800 px-2.5 py-1 rounded-md border border-white/10">{equipo.tipo_equipo}</span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">{equipo.marca} {equipo.modelo}</h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-indigo-400" />Cliente: <strong className="text-slate-200">{equipo.cliente?.nombre_completo}</strong> ({equipo.cliente?.telefono})</span>
              {equipo.serie_imei && <span className="font-mono text-slate-400">IMEI/SN: {equipo.serie_imei}</span>}
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
          <div className="text-left lg:text-right">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">Fase de Reparación</label>
            <select value={equipo.estado} onChange={e => onUpdateEstadoEquipo(equipo.id, e.target.value as EstadoEquipo)}
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 border border-indigo-500/40 text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="RECIBIDO">📥 RECIBIDO EN TALLER</option>
              <option value="EN_DIAGNOSTICO">🔬 EN DIAGNÓSTICO</option>
              <option value="ESPERA_APROBACION">⏳ ESPERA APROBACIÓN</option>
              <option value="REPARADO">✅ REPARADO / LISTO</option>
              <option value="ENTREGADO">🎉 ENTREGADO A CLIENTE</option>
              <option value="CANCELADO">🚫 CANCELADO</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleGeminiDiagnostico}
              className="px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition"
              title="Asistente AI Gemini"
            >
              <Brain className="w-4 h-4" /><span>IA Diagnóstico</span>
            </button>
            <button onClick={() => onOpenPrintModal(orden.id)}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition"
            >
              <Printer className="w-4 h-4" /><span>Imprimir</span>
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" /><span>{errorMsg}</span>
        </div>
      )}

      {/* TWO COLUMN WORKBENCH GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT 2 COLS */}
        <div className="lg:col-span-2 space-y-6">

          {/* ADD ITEM FORM */}
          <div className="glass-panel p-5">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white flex items-center gap-2"><Plus className="w-4 h-4 text-indigo-400" />Agregar Servicio o Repuesto</h3>
              <div className="flex bg-slate-900 p-1 rounded-lg border border-white/10">
                {(["SERVICIO", "PRODUCTO"] as const).map(t => (
                  <button key={t} type="button" onClick={() => setSelectedTipoItem(t)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition ${selectedTipoItem === t ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}
                  >
                    {t === "SERVICIO" ? "Servicios" : "Repuestos"}
                  </button>
                ))}
              </div>
            </div>
            <form onSubmit={handleAddItem} className="space-y-4">
              {selectedTipoItem === "SERVICIO" ? (
                <div className="space-y-3">
                  <label className="block text-xs font-medium text-slate-300">Seleccionar Servicio Técnico</label>
                  <select value={selectedServicioId} onChange={e => handleServicioSelect(Number(e.target.value))} className="w-full px-3 py-2 text-xs glass-input">
                    <option value="">-- Escoger del Catálogo --</option>
                    {servicios.map(s => (
                      <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                        {s.nombre_servicio} {s.precio_base === null ? "⚡ (Variable)" : `($${s.precio_base.toFixed(2)})`}
                      </option>
                    ))}
                  </select>
                  {selectedServicio?.precio_base === null && (
                    <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-500/30 space-y-2">
                      <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                        <Sparkles className="w-4 h-4 text-amber-400" /><span>Servicio Sujeto a Valoración</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-amber-200 font-bold">$</span>
                        <input type="number" step="0.01" placeholder="Monto definitivo acordado *" value={customPrecio}
                          onChange={e => setCustomPrecio(e.target.value)}
                          className="px-3 py-2 text-xs glass-input font-bold text-amber-300 w-full" required />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-xs font-medium text-slate-300">Repuesto en Inventario</label>
                    <select value={selectedProductoId} onChange={e => setSelectedProductoId(Number(e.target.value))} className="w-full px-3 py-2 text-xs glass-input">
                      <option value="">-- Buscar Repuesto --</option>
                      {productos.map(p => (
                        <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                          {p.nombre} — ${p.precio_venta.toFixed(2)} (Stock: {p.stock})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-300">Cantidad</label>
                    <input type="number" min="1" value={cantidad} onChange={e => setCantidad(Number(e.target.value))} className="w-full px-3 py-2 text-xs glass-input" />
                  </div>
                </div>
              )}
              <div className="flex justify-end pt-2">
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md transition disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  <span>Agregar a la Orden</span>
                </button>
              </div>
            </form>
          </div>

          {/* ITEMS TABLE */}
          <div className="glass-panel p-5">
            <h3 className="text-sm font-bold text-white mb-4 pb-2 border-b border-white/10 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />Desglose de Cotización
            </h3>
            {orden.detalles.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">No hay ítems registrados aún.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase text-[10px]">
                    <tr>
                      <th className="px-3 py-2 rounded-l-lg">Tipo</th>
                      <th className="px-3 py-2">Descripción</th>
                      <th className="px-3 py-2 text-center">Cant</th>
                      <th className="px-3 py-2 text-right">P. Unit</th>
                      <th className="px-3 py-2 text-right">Subtotal</th>
                      <th className="px-3 py-2 text-center rounded-r-lg">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {orden.detalles.map(item => (
                      <tr key={item.id} className="hover:bg-white/5 transition">
                        <td className="px-3 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.tipo_item === "PRODUCTO" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"}`}>
                            {item.tipo_item}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-medium text-white">{item.descripcion_item}</td>
                        <td className="px-3 py-3 text-center">{item.cantidad}</td>
                        <td className="px-3 py-3 text-right font-mono">${item.precio_unitario.toFixed(2)}</td>
                        <td className="px-3 py-3 text-right font-mono font-bold text-indigo-300">${(item.cantidad * item.precio_unitario).toFixed(2)}</td>
                        <td className="px-3 py-3 text-center">
                          <button onClick={() => onDeleteItem(orden.id, item.id)} className="p-1.5 text-slate-400 hover:text-rose-400 transition rounded hover:bg-rose-500/10" title="Eliminar">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COL */}
        <div className="space-y-6">

          {/* TECNICO ASSIGNMENT */}
          <div className="glass-panel p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />Asignación de Técnico
            </h3>
            <div>
              <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1.5">Técnico Responsable</label>
              <select
                value={selectedTecnicoId}
                onChange={e => handleAssignTecnico(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full px-3 py-2 text-xs glass-input"
              >
                <option value="">-- Sin asignar --</option>
                {tecnicos.map(t => (
                  <option key={t.id} value={t.id} className="bg-slate-900">{t.nombre} ({t.rol})</option>
                ))}
              </select>
              {orden.tecnico_nombre && orden.tecnico_nombre !== "No asignado" && (
                <p className="text-[10px] text-indigo-300 mt-1 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />Asignado: {orden.tecnico_nombre}
                </p>
              )}
            </div>
          </div>

          {/* TOTALS & PAYMENT */}
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-white/10 flex items-center justify-between">
              <span>Resumen Financiero</span>
              <span className={`px-2 py-0.5 text-[10px] rounded font-bold uppercase ${orden.estado_pago === "PAGADO" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : orden.estado_pago === "CREDITO" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-rose-500/20 text-rose-300 border border-rose-500/30"}`}>
                {orden.estado_pago}
              </span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal Ítems:</span><span className="font-mono text-slate-200">${orden.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Descuento:</span>
                <div className="flex items-center gap-1">
                  <span className="text-slate-500">$</span>
                  <input type="number" min="0" step="0.01" value={descuento} onChange={e => setDescuento(Number(e.target.value))} className="w-20 px-2 py-1 text-xs glass-input font-mono text-right" />
                </div>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>IVA (%):</span>
                <div className="flex items-center gap-1">
                  <input type="number" min="0" max="30" step="1" value={ivaPercent} onChange={e => setIvaPercent(Number(e.target.value))} className="w-16 px-2 py-1 text-xs glass-input font-mono text-right" />
                  <span className="text-slate-500 text-[11px]">%</span>
                </div>
              </div>
              {ivaPercent > 0 && (
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>IVA ({ivaPercent}%):</span><span className="font-mono text-amber-300">+${ivaAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-white/10 flex justify-between items-center text-base font-bold text-white">
                <span>Total Final:</span>
                <span className="font-mono text-emerald-400 text-lg">${totalFinal.toFixed(2)}</span>
              </div>
            </div>
            <div className="pt-2">
              <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1.5">Estado de Pago</label>
              <div className="grid grid-cols-3 gap-1">
                {(["PENDIENTE", "PAGADO", "CREDITO"] as EstadoPago[]).map(pState => (
                  <button key={pState} onClick={() => handlePaymentStatus(pState)}
                    className={`py-1.5 rounded text-[10px] font-bold transition ${orden.estado_pago === pState ? "bg-indigo-600 text-white" : "bg-slate-900/80 text-slate-400 hover:text-white"}`}
                  >
                    {pState}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* TECHNICAL NOTES */}
          <div className="glass-panel p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Wrench className="w-4 h-4 text-indigo-400" />Notas Técnicas</h3>
            <div className="text-xs text-slate-400 bg-slate-900/60 p-3 rounded-lg border border-white/5 space-y-1">
              <span className="font-semibold text-slate-300 block">Falla reportada por cliente:</span>
              <p className="italic text-slate-300">{equipo.motivo_ingreso}</p>
            </div>
            <textarea rows={5} placeholder="Diagnóstico técnico, pruebas realizadas, observaciones..." value={notasTecnicas} onChange={e => setNotasTecnicas(e.target.value)} className="w-full px-3 py-2 text-xs glass-input" />
            <button onClick={handleSaveNotas} className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-semibold rounded-lg border border-indigo-500/30 transition flex items-center justify-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5" />Guardar Notas y Descuento
            </button>
          </div>
        </div>
      </div>

      {/* GEMINI AI PANEL */}
      <AnimatePresence>
        {isAIOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="w-full max-w-2xl glass-panel p-6 text-slate-100 max-h-[80vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4 shrink-0">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-400" />
                  Asistente IA – Diagnóstico Técnico
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">Gemini AI</span>
                </h3>
                <button onClick={() => setIsAIOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3">
                <div className="p-3 rounded-lg bg-slate-900/80 border border-white/10 text-xs space-y-1">
                  <span className="text-slate-500 uppercase font-semibold text-[10px]">Analizando:</span>
                  <p className="text-slate-200">{equipo.tipo_equipo} {equipo.marca} {equipo.modelo}</p>
                  <p className="text-slate-400 italic">"{equipo.motivo_ingreso}"</p>
                </div>
                {isAILoading && (
                  <div className="flex items-center gap-3 p-4 text-purple-300 text-sm">
                    <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                    <span>Consultando Gemini AI... Por favor espera.</span>
                  </div>
                )}
                {aiError && (
                  <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                    <ShieldAlert className="w-4 h-4 inline mr-1" />{aiError}
                  </div>
                )}
                {aiDiagnostico && (
                  <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {aiDiagnostico}
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-white/10 shrink-0 mt-4">
                <button onClick={() => setIsAIOpen(false)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg">Cerrar</button>
                {!isAILoading && <button onClick={handleGeminiDiagnostico} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5" />Re-consultar IA
                </button>}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
