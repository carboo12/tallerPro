import React from 'react';
import {
  Wrench,
  Package,
  FileText,
  Users,
  Search,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  HardDrive,
  QrCode,
  LayoutDashboard,
  Layers,
  Smartphone,
  LogOut,
  Settings,
  ScrollText
} from 'lucide-react';
import { RolUsuario, Usuario } from '../types';

export type TabKey =
  | 'dashboard'
  | 'equipos'
  | 'diagnostico'
  | 'inventario'
  | 'servicios'
  | 'clientes';

interface HeaderProps {
  currentRol: RolUsuario;
  onRolChange: (rol: RolUsuario) => void;
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  onOpenRecepcion: () => void;
  onOpenSeguimiento: () => void;
  currentUser: Usuario;
  onLogout?: () => void;
  onOpenConfiguracion?: () => void;
  onOpenLogs?: () => void;
}



export const Header: React.FC<HeaderProps> = ({
  currentRol,
  onRolChange,
  activeTab,
  onTabChange,
  onOpenRecepcion,
  onOpenSeguimiento,
  currentUser,
  onLogout,
  onOpenConfiguracion,
  onOpenLogs,
}) => {


  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0f19]/80 backdrop-blur-xl">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-white tracking-tight">TALLER <span className="text-indigo-400">PRO</span></h1>
              <span className="text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                v2026.1
              </span>
            </div>
            <p className="text-xs text-slate-400">Sistema de Servicio Técnico & POS</p>
          </div>
        </div>

        {/* Global Action Buttons & Role Selector */}
        <div className="flex items-center gap-3">
          {/* Track Ticket Public Button */}
          <button
            onClick={onOpenSeguimiento}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-white/10 transition"
          >
            <QrCode className="w-3.5 h-3.5 text-indigo-400" />
            <span>Consulta Cliente</span>
          </button>

          {/* New Ticket Intake Button */}
          <button
            onClick={onOpenRecepcion}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 transition transform active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Nueva Recepción</span>
            <span className="sm:hidden">Ingreso</span>
          </button>

          {/* Role Switcher Pill */}
          <div className="flex items-center bg-slate-900/90 border border-white/10 rounded-lg p-1">
            <button
              onClick={() => onRolChange('RECEPCION')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition flex items-center gap-1.5 ${currentRol === 'RECEPCION'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
                }`}
              title="Modo Recepción"
            >
              <UserCheck className="w-3 h-3" />
              <span className="hidden md:inline">Recepción</span>
            </button>
            <button
              onClick={() => onRolChange('TECNICO')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition flex items-center gap-1.5 ${currentRol === 'TECNICO'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
                }`}
              title="Modo Técnico"
            >
              <Wrench className="w-3 h-3" />
              <span className="hidden md:inline">Técnico</span>
            </button>
            <button
              onClick={() => onRolChange('ADMIN')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition flex items-center gap-1.5 ${currentRol === 'ADMIN'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
                }`}
              title="Modo Administrador"
            >
              <ShieldCheck className="w-3 h-3" />
              <span className="hidden md:inline">Admin</span>
            </button>
          </div>

          {/* User Avatar + Logout */}
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-white/10">
            <img
              src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={currentUser.nombre}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/40"
            />
            <div className="text-left text-xs leading-tight">
              <div className="font-semibold text-slate-200">{currentUser.nombre}</div>
              <div className="text-[10px] text-indigo-400 font-mono">{currentRol}</div>
            </div>
            {onOpenLogs && currentRol === 'ADMIN' && (
              <button
                onClick={onOpenLogs}
                title="Logs de Auditoría"
                className="ml-1 p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-white/10 rounded-lg transition"
              >
                <ScrollText className="w-4 h-4" />
              </button>
            )}
            {onOpenConfiguracion && (
              <button
                onClick={onOpenConfiguracion}
                title="Configuración y Licencia"
                className="p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-white/10 rounded-lg transition"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
            {onLogout && (
              <button
                onClick={onLogout}
                title="Cerrar Sesión"
                className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>


        </div>

      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center overflow-x-auto no-scrollbar border-t border-white/5 py-1">
        <nav className="flex space-x-1 sm:space-x-2 py-1">
          <button
            onClick={() => onTabChange('dashboard')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${activeTab === 'dashboard'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
          >
            <LayoutDashboard className="w-4 h-4 text-indigo-400" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => onTabChange('equipos')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${activeTab === 'equipos'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
          >
            <Smartphone className="w-4 h-4 text-indigo-400" />
            <span>Recepción & Tickets</span>
          </button>

          <button
            onClick={() => onTabChange('diagnostico')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${activeTab === 'diagnostico'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
          >
            <Wrench className="w-4 h-4 text-purple-400" />
            <span>Diagnóstico & Cotizaciones</span>
          </button>

          <button
            onClick={() => onTabChange('inventario')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${activeTab === 'inventario'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
          >
            <Package className="w-4 h-4 text-emerald-400" />
            <span>Inventario Repuestos</span>
          </button>

          <button
            onClick={() => onTabChange('servicios')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${activeTab === 'servicios'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Catálogo Servicios</span>
          </button>

          <button
            onClick={() => onTabChange('clientes')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${activeTab === 'clientes'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
          >
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Clientes</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
