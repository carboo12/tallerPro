import React, { useState } from "react";
import { motion } from "motion/react";
import { ShieldAlert, Key, RefreshCw, Lock } from "lucide-react";
import { LicenciaEstado } from "../types";
import { useToast } from "./ToastProvider";

interface LicenciaBloqueoModalProps {
  licenciaEstado: LicenciaEstado | null;
  onLicenciaActivada: () => void;
}

export const LicenciaBloqueoModal: React.FC<LicenciaBloqueoModalProps> = ({
  licenciaEstado,
  onLicenciaActivada,
}) => {
  const { toast } = useToast();
  const [nuevaLlave, setNuevaLlave] = useState("");
  const [clienteNombre, setClienteNombre] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!licenciaEstado || licenciaEstado.valida) return null;

  const handleActivar = async (e: React.FormEvent) => {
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
        body: JSON.stringify({ llave_licencia: nuevaLlave, cliente_licencia: clienteNombre }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo renovar la licencia.");
      toast.success("Licencia Activada", "La aplicación ha sido desbloqueada.");
      onLicenciaActivada();
    } catch (err: any) {
      toast.error("Error", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-slate-900 border border-rose-500/40 rounded-2xl p-6 text-slate-100 shadow-2xl space-y-6 text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">Licencia Anual Vencida o Invalida</h2>
          <p className="text-xs text-slate-400 mt-2">
            El periodo de suscripción anual de TallerPro ha expirado. Por favor, introduzca una llave de renovación válida para continuar utilizando la aplicación.
          </p>
        </div>

        <form onSubmit={handleActivar} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Nombre o Razón Social</label>
            <input
              type="text"
              placeholder="ej: Taller Pro Central"
              value={clienteNombre}
              onChange={e => setClienteNombre(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Llave de Licencia Anual</label>
            <input
              type="text"
              placeholder="TLR-PRO-2026-ANNUAL-XXXX"
              value={nuevaLlave}
              onChange={e => setNuevaLlave(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input font-mono uppercase"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-lg transition"
          >
            <RefreshCw className="w-4 h-4" />
            Activar Licencia y Desbloquear
          </button>
        </form>
      </motion.div>
    </div>
  );
};
