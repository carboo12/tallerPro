import React, { useState } from "react";
import { motion } from "motion/react";
import { Wrench, LogIn, Eye, EyeOff, AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { Usuario } from "../types";

interface LoginViewProps {
  onLogin: (user: Usuario, token: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Por favor ingresa tu correo y contraseña.");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Credenciales incorrectas. Intenta de nuevo.");
        return;
      }
      localStorage.setItem("tp_token", data.token);
      localStorage.setItem("tp_user", JSON.stringify(data.usuario));
      onLogin(data.usuario, data.token);
    } catch {
      setError("Error de conexión con el servidor. Verifica que el servidor esté corriendo.");
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = async (emailVal: string) => {
    setEmail(emailVal);
    setPassword("123456");
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailVal, password: "123456" }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Error al iniciar sesión"); return; }
      localStorage.setItem("tp_token", data.token);
      localStorage.setItem("tp_user", JSON.stringify(data.usuario));
      onLogin(data.usuario, data.token);
    } catch {
      setError("Error de conexión.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background halos */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-900/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 20 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/40 ring-1 ring-white/20 mx-auto mb-4"
          >
            <Wrench className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            TALLER <span className="text-indigo-400">PRO</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Sistema de Servicio Técnico &amp; POS</p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl shadow-black/40">
          <h2 className="text-lg font-bold text-white mb-1">Iniciar Sesión</h2>
          <p className="text-xs text-slate-400 mb-6">Ingresa tus credenciales para acceder al sistema</p>

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-4 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center gap-2 text-rose-300 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="usuario@taller.com"
                className="w-full px-4 py-2.5 text-sm bg-slate-800/80 border border-white/10 rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 text-sm bg-slate-800/80 border border-white/10 rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition pr-11"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Verificando...</>
              ) : (
                <><LogIn className="w-4 h-4" /> Ingresar al Sistema</>
              )}
            </button>
          </form>

          {/* Quick Access */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider mb-3 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Acceso Rápido (Demo)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Admin", email: "admin@taller.com", color: "from-rose-600/20 to-pink-600/10 border-rose-500/30 text-rose-300 hover:border-rose-500/60" },
                { label: "Recepción", email: "recepcion@taller.com", color: "from-amber-600/20 to-orange-600/10 border-amber-500/30 text-amber-300 hover:border-amber-500/60" },
                { label: "Técnico", email: "tecnico@taller.com", color: "from-indigo-600/20 to-purple-600/10 border-indigo-500/30 text-indigo-300 hover:border-indigo-500/60" },
              ].map(u => (
                <button
                  key={u.email}
                  onClick={() => quickLogin(u.email)}
                  disabled={isLoading}
                  className={`py-2 px-2 rounded-lg border bg-gradient-to-br text-xs font-semibold transition ${u.color} disabled:opacity-50`}
                >
                  {u.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-600 mt-2 text-center">Contraseña: 123456</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
