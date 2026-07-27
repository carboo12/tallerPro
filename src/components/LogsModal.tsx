import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ScrollText, Search, RefreshCw, X, Shield, Clock, User, FileText } from "lucide-react";
import { useToast } from "./ToastProvider";

interface LogItem {
  id: number;
  usuario_id: number | null;
  usuario_nombre: string;
  accion: string;
  detalle: string;
  created_at: string;
}

interface LogsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LogsModal: React.FC<LogsModalProps> = ({ isOpen, onClose }) => {
  const { toast } = useToast();
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchLogs();
    }
  }, [isOpen]);

  const fetchLogs = async (queryStr = search) => {
    setIsLoading(true);
    try {
      const url = queryStr ? `/api/v1/admin/logs?query=${encodeURIComponent(queryStr)}` : "/api/v1/admin/logs";
      const res = await fetch(url);
      const data = await res.json();
      setLogs(data);
    } catch {
      toast.error("Error", "No se pudo cargar el historial de auditoría.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs(search);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-3xl glass-panel p-6 text-slate-100 flex flex-col max-h-[85vh]"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4 shrink-0">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-indigo-400" />
            Historial de Auditoría & Logs del Sistema
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Refresh */}
        <form onSubmit={handleSearch} className="flex items-center gap-2 mb-4 shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por usuario, acción o palabra clave..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs glass-input"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Search className="w-3.5 h-3.5" />
            Buscar
          </button>
          <button
            type="button"
            onClick={() => { setSearch(""); fetchLogs(""); }}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
            title="Recargar logs"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </form>

        {/* Logs Table / List */}
        <div className="flex-1 overflow-y-auto pr-1">
          {logs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No hay registros de auditoría que coincidan con la búsqueda.
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map(log => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg bg-slate-900/70 border border-white/5 hover:border-white/10 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {log.accion}
                      </span>
                      <span className="font-semibold text-white flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        {log.usuario_nombre}
                      </span>
                    </div>
                    <p className="text-slate-300 text-[11px] leading-tight">{log.detalle}</p>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {log.created_at}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
