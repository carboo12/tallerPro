import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Settings, Key, ShieldCheck, AlertTriangle, Building, Save, X, RefreshCw,
  Database, Download, Upload, Trash2, CheckCircle2, Loader2
} from "lucide-react";
import { ConfiguracionTaller, LicenciaEstado } from "../types";
import { useToast } from "./ToastProvider";

interface ConfiguracionModalProps {
  isOpen: boolean;
  onClose: () => void;
  licenciaEstado: LicenciaEstado | null;
  onLicenciaActualizada: () => void;
  onDataResetOrRestored?: () => void;
}

export const ConfiguracionModal: React.FC<ConfiguracionModalProps> = ({
  isOpen,
  onClose,
  licenciaEstado,
  onLicenciaActualizada,
  onDataResetOrRestored,
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"taller" | "licencia" | "bd">("taller");
  const [config, setConfig] = useState<ConfiguracionTaller>({
    id: 1,
    nombre_taller: "",
    direccion: "",
    telefono: "",
    email: "",
    rfc_nit: "",
    mensaje_pie: "",
    logo_url: "",
  });
  const [nuevaLlave, setNuevaLlave] = useState("");
  const [nombreClienteLic, setNombreClienteLic] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchConfig();
    }
  }, [isOpen]);

  const fetchConfig = async () => {
    try {
      const res = await fetch("/api/v1/configuracion");
      const data = await res.json();
      setConfig(data);
    } catch {
      toast.error("Error", "No se pudo cargar la configuración del taller.");
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("/api/v1/configuracion", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error("Error al guardar datos del taller.");
      toast.success("Configuración guardada", "Los datos del taller y del ticket han sido actualizados.");
    } catch (err: any) {
      toast.error("Error", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivarLicencia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaLlave) {
      toast.warning("Atención", "Ingrese la llave de licencia.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch("/api/v1/licencia/activar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ llave_licencia: nuevaLlave, cliente_licencia: nombreClienteLic }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo activar la licencia.");
      toast.success("Licencia Activada", "Su licencia ha sido renovada exitosamente por 1 año.");
      setNuevaLlave("");
      setNombreClienteLic("");
      onLicenciaActualizada();
    } catch (err: any) {
      toast.error("Error de Licencia", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadBackup = () => {
    window.open("/api/v1/admin/db/backup", "_blank");
    toast.info("Descargando Respaldo", "El archivo de respaldo SQLite se está generando...");
  };

  const handleRestoreFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setIsLoading(true);
        const base64Data = (reader.result as string).split(",")[1];
        const res = await fetch("/api/v1/admin/db/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ base64Data }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "No se pudo restaurar la base de datos.");

        toast.success("Restauración Completada", "La base de datos se ha restaurado correctamente.");
        if (onDataResetOrRestored) onDataResetOrRestored();
        window.location.reload();
      } catch (err: any) {
        toast.error("Error al restaurar", err.message);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetDatabase = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/v1/admin/db/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo limpiar la base de datos.");

      toast.success("Base de datos limpia", "Se han eliminado todos los registros de prueba.");
      setIsResetConfirmOpen(false);
      if (onDataResetOrRestored) onDataResetOrRestored();
      window.location.reload();
    } catch (err: any) {
      toast.error("Error al limpiar BD", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-2xl glass-panel p-6 text-slate-100 flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4 shrink-0">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-400" />
            Configuración & Licencia del Sistema
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-white/10 mb-5 shrink-0 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("taller")}
            className={`px-4 py-2 text-xs font-semibold border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === "taller"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Building className="w-4 h-4" />
            Tickets / Datos Taller
          </button>
          <button
            onClick={() => setActiveTab("licencia")}
            className={`px-4 py-2 text-xs font-semibold border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === "licencia"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Key className="w-4 h-4" />
            Licencia Anual
          </button>
          <button
            onClick={() => setActiveTab("bd")}
            className={`px-4 py-2 text-xs font-semibold border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === "bd"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Database className="w-4 h-4" />
            Mantenimiento de BD
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {activeTab === "taller" && (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nombre Comercial del Taller *</label>
                <input
                  type="text"
                  value={config.nombre_taller}
                  onChange={e => setConfig({ ...config, nombre_taller: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Teléfono Móvil / Fijo</label>
                  <input
                    type="text"
                    value={config.telefono}
                    onChange={e => setConfig({ ...config, telefono: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">RFC / NIT / Registro Fiscal</label>
                  <input
                    type="text"
                    value={config.rfc_nit}
                    onChange={e => setConfig({ ...config, rfc_nit: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Correo de Contacto</label>
                <input
                  type="email"
                  value={config.email}
                  onChange={e => setConfig({ ...config, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Dirección del Establecimiento</label>
                <textarea
                  rows={2}
                  value={config.direccion}
                  onChange={e => setConfig({ ...config, direccion: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Mensaje o Términos al Pie del Ticket</label>
                <textarea
                  rows={3}
                  placeholder="ej: Garantía de 30 días en refacciones aplicadas..."
                  value={config.mensaje_pie}
                  onChange={e => setConfig({ ...config, mensaje_pie: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                />
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-lg transition"
                >
                  <Save className="w-4 h-4" />
                  Guardar Cambios
                </button>
              </div>
            </form>
          )}

          {activeTab === "licencia" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Estado Actual</span>
                  {licenciaEstado?.valida ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4" />
                      Licencia Activa
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4" />
                      Licencia Invalida / Vencida
                    </span>
                  )}
                </div>

                {licenciaEstado?.licencia && (
                  <div className="space-y-1 text-xs text-slate-300 pt-2 border-t border-white/5">
                    <div><strong className="text-slate-400">Cliente registrado:</strong> {licenciaEstado.licencia.cliente_licencia}</div>
                    <div><strong className="text-slate-400">Llave:</strong> <span className="font-mono text-indigo-300">{licenciaEstado.licencia.llave_licencia}</span></div>
                    <div><strong className="text-slate-400">Vencimiento:</strong> {licenciaEstado.licencia.fecha_vencimiento} ({licenciaEstado.diasRestantes} días restantes)</div>
                  </div>
                )}
              </div>

              <form onSubmit={handleActivarLicencia} className="p-4 rounded-xl bg-slate-900/40 border border-white/10 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-indigo-400" />
                  Activar o Renovar Licencia Anual
                </h4>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Nombre o Razón Social</label>
                  <input
                    type="text"
                    placeholder="ej: Taller Pro Central"
                    value={nombreClienteLic}
                    onChange={e => setNombreClienteLic(e.target.value)}
                    className="w-full px-3 py-2 text-xs glass-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Llave de Licencia (Serial Key)</label>
                  <input
                    type="text"
                    placeholder="ej: TLR-PRO-2026-ANNUAL-XXXX"
                    value={nuevaLlave}
                    onChange={e => setNuevaLlave(e.target.value)}
                    className="w-full px-3 py-2 text-xs glass-input font-mono uppercase"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-lg transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  Activar / Renovar Licencia Anual
                </button>
              </form>
            </div>
          )}

          {activeTab === "bd" && (
            <div className="space-y-6">
              {/* Opciones de Backup & Restore */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/80 border border-indigo-500/30 space-y-3 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Download className="w-4 h-4 text-indigo-400" />
                      Exportar Respaldo (Backup)
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Descarga una copia completa de la base de datos SQLite con todos tus datos actuales.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadBackup}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-4 h-4" />
                    Descargar Copia de Seguridad
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/80 border border-purple-500/30 space-y-3 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Upload className="w-4 h-4 text-purple-400" />
                      Restaurar Base de Datos
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Subir un archivo de respaldo SQLite (`.sqlite`) para reemplazar los datos actuales.
                    </p>
                  </div>
                  <label className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition text-center">
                    <Upload className="w-4 h-4" />
                    <span>Seleccionar Archivo de Respaldo</span>
                    <input
                      type="file"
                      accept=".sqlite,.db"
                      onChange={handleRestoreFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Zona de Peligro: Limpiar BD */}
              <div className="p-5 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 shrink-0 mt-0.5">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-rose-300">Vaciar / Limpiar Base de Datos</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Elimina todos los clientes, tickets, repuestos, servicios y órdenes de trabajo registradas. Los usuarios y licencias se mantendrán intactos para empezar en limpio.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setIsResetConfirmOpen(true)}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    Vaciar / Dejar Base de Datos Limpia
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Modal de Confirmación de Limpieza */}
      <AnimatePresence>
        {isResetConfirmOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md glass-panel p-6 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">¿Estás absolutamente seguro?</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Se vaciarán permanentemente todos los clientes, repuestos y órdenes registradas. Se recomienda descargar un respaldo antes de continuar.
                </p>
              </div>
              <div className="flex gap-2 justify-center pt-2">
                <button
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleResetDatabase}
                  disabled={isLoading}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  Confirmar Limpieza Total
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
