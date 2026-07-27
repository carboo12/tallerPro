import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import type { TabKey } from "./components/Header";
import { RecepcionModal } from "./components/RecepcionModal";
import { DiagnosticoWorkbench } from "./components/DiagnosticoWorkbench";
import { InventarioView } from "./components/InventarioView";
import { ServiciosView } from "./components/ServiciosView";
import { ClientesView } from "./components/ClientesView";
import { DashboardView } from "./components/DashboardView";
import { TicketPrintModal } from "./components/TicketPrintModal";
import { SeguimientoModal } from "./components/SeguimientoModal";
import { LoginView } from "./components/LoginView";
import { ConfiguracionModal } from "./components/ConfiguracionModal";
import { LicenciaBloqueoModal } from "./components/LicenciaBloqueoModal";
import { LogsModal } from "./components/LogsModal";
import { useToast } from "./components/ToastProvider";

import {
  RolUsuario,
  EquipoRecepcion,
  OrdenTrabajo,
  ProductoInventario,
  ServicioCatalogo,
  Cliente,
  EstadoEquipo,
  Usuario,
  PrintDataResponse,
  EstadoPago,
  LicenciaEstado,
} from "./types";

import {
  Wrench,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  Printer,
  ChevronRight,
  LayoutDashboard,
  TrendingUp,
  Smartphone,
  PlusCircle,
  Filter,
  Loader2,
} from "lucide-react";

export default function App() {
  const { toast } = useToast();

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!(localStorage.getItem("tp_token") && localStorage.getItem("tp_user"));
  });
  const [currentUser, setCurrentUser] = useState<Usuario>(() => {
    try {
      const saved = localStorage.getItem("tp_user");
      return saved ? JSON.parse(saved) : { id: 3, nombre: "Guest", email: "", rol: "TECNICO", activo: true };
    } catch {
      return { id: 3, nombre: "Guest", email: "", rol: "TECNICO", activo: true };
    }
  });
  const [currentRol, setCurrentRol] = useState<RolUsuario>(() => {
    try {
      const saved = localStorage.getItem("tp_user");
      return saved ? JSON.parse(saved).rol : "TECNICO";
    } catch { return "TECNICO"; }
  });

  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [isLoading, setIsLoading] = useState(false);

  // Server Data States
  const [equipos, setEquipos] = useState<EquipoRecepcion[]>([]);
  const [ordenes, setOrdenes] = useState<OrdenTrabajo[]>([]);
  const [productos, setProductos] = useState<ProductoInventario[]>([]);
  const [servicios, setServicios] = useState<ServicioCatalogo[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);

  const [selectedEquipoId, setSelectedEquipoId] = useState<number | null>(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("TODOS");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Modals
  const [isRecepcionOpen, setIsRecepcionOpen] = useState(false);
  const [isSeguimientoOpen, setIsSeguimientoOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isConfiguracionOpen, setIsConfiguracionOpen] = useState(false);
  const [isLogsOpen, setIsLogsOpen] = useState(false);
  const [printData, setPrintData] = useState<PrintDataResponse | null>(null);
  const [licenciaEstado, setLicenciaEstado] = useState<LicenciaEstado | null>(null);


  // Load initial data
  useEffect(() => {
    if (isAuthenticated) {
      fetchInitialData();
      fetchLicencia();
    }
  }, [isAuthenticated]);

  const fetchLicencia = async () => {
    try {
      const res = await fetch("/api/v1/licencia");
      const data = await res.json();
      setLicenciaEstado(data);
    } catch {
      console.error("Error al consultar estado de licencia");
    }
  };

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [resEq, resOrd, resProd, resServ, resCli] = await Promise.all([
        fetch("/api/v1/equipos").then(r => r.json()),
        fetch("/api/v1/ordenes").then(r => r.json()),
        fetch("/api/v1/productos").then(r => r.json()),
        fetch("/api/v1/servicios").then(r => r.json()),
        fetch("/api/v1/clientes").then(r => r.json()),
      ]);
      setEquipos(resEq);
      setOrdenes(resOrd);
      setProductos(resProd);
      setServicios(resServ);
      setClientes(resCli);
      if (resEq.length > 0 && !selectedEquipoId) setSelectedEquipoId(resEq[0].id);
    } catch (err) {
      toast.error("Error de conexión", "No se pudieron cargar los datos del servidor.");
    } finally {
      setIsLoading(false);
    }

  };

  const handleLogin = (user: Usuario, _token: string) => {
    setCurrentUser(user);
    setCurrentRol(user.rol);
    setIsAuthenticated(true);
    toast.success(`Bienvenido, ${user.nombre}`, `Sesión iniciada como ${user.rol}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("tp_token");
    localStorage.removeItem("tp_user");
    setIsAuthenticated(false);
    setEquipos([]); setOrdenes([]); setProductos([]); setServicios([]); setClientes([]);
    toast.info("Sesión cerrada", "Has salido del sistema correctamente.");
  };

  const handleRolChange = (newRol: RolUsuario) => {
    setCurrentRol(newRol);
    const userMap: Record<RolUsuario, Usuario> = {
      ADMIN: { id: 1, nombre: "Sofía Castro", email: "admin@taller.com", rol: "ADMIN", activo: true, avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" },
      RECEPCION: { id: 2, nombre: "David Morales", email: "recepcion@taller.com", rol: "RECEPCION", activo: true, avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
      TECNICO: { id: 3, nombre: "Mateo Ruiz", email: "tecnico@taller.com", rol: "TECNICO", activo: true, avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" },
    };
    setCurrentUser(userMap[newRol]);
  };

  // ========================
  // CLIENTES HANDLERS
  // ========================
  const handleAddCliente = async (clienteData: Partial<Cliente>): Promise<Cliente> => {
    const res = await fetch("/api/v1/clientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clienteData),
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Error al registrar cliente"); }
    const created = await res.json();
    setClientes(prev => [created, ...prev]);
    toast.success("Cliente registrado", `${created.nombre_completo} agregado correctamente.`);
    return created;
  };

  const handleUpdateCliente = async (id: number, data: Partial<Cliente>): Promise<void> => {
    const res = await fetch(`/api/v1/clientes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Error al actualizar cliente"); }
    const updated = await res.json();
    setClientes(prev => prev.map(c => c.id === id ? updated : c));
    toast.success("Cliente actualizado", "Los datos del cliente fueron guardados.");
  };

  const handleDeleteCliente = async (id: number): Promise<void> => {
    const res = await fetch(`/api/v1/clientes/${id}`, { method: "DELETE" });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || "No se pudo eliminar el cliente"); }
    setClientes(prev => prev.filter(c => c.id !== id));
    toast.success("Cliente eliminado", "El cliente fue removido del directorio.");
  };

  // ========================
  // EQUIPOS HANDLERS
  // ========================
  const handleCreateEquipments = async (data: {
    cliente_id: number; tipo_equipo: string; marca: string; modelo: string;
    serie_imei: string; motivo_ingreso: string; foto_url: string;
  }) => {
    const res = await fetch("/api/v1/equipos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al ingresar equipo");
    const created = await res.json();
    setEquipos(prev => [created, ...prev]);
    const ordRes = await fetch("/api/v1/ordenes").then(r => r.json());
    setOrdenes(ordRes);
    setSelectedEquipoId(created.id);
    setActiveTab("diagnostico");
    toast.success("Equipo recibido", `Ticket ${created.codigo_ticket} generado correctamente.`);
  };

  const handleUpdateEstadoEquipo = async (equipoId: number, estado: EstadoEquipo) => {
    const res = await fetch(`/api/v1/equipos/${equipoId}/estado`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    if (!res.ok) throw new Error("Error al actualizar estado");
    const updated = await res.json();
    setEquipos(prev => prev.map(e => e.id === equipoId ? { ...e, estado: updated.estado } : e));
    toast.info("Estado actualizado", `Equipo ahora en estado: ${estado.replace(/_/g, " ")}`);
  };

  // ========================
  // ÓRDENES HANDLERS
  // ========================
  const handleAddOrderItem = async (ordenId: number, item: {
    tipo_item: "PRODUCTO" | "SERVICIO"; producto_id?: number; servicio_id?: number;
    descripcion_item: string; cantidad: number; precio_unitario: number;
  }) => {
    const res = await fetch(`/api/v1/ordenes/${ordenId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Error al agregar ítem"); }
    const updatedOrden = await res.json();
    setOrdenes(prev => prev.map(o => o.id === ordenId ? updatedOrden : o));
    if (item.tipo_item === "PRODUCTO") {
      const prods = await fetch("/api/v1/productos").then(r => r.json());
      setProductos(prods);
    }
    toast.success("Ítem agregado", `${item.descripcion_item} incluido en la cotización.`);
  };

  const handleDeleteOrderItem = async (ordenId: number, itemId: number) => {
    const res = await fetch(`/api/v1/ordenes/${ordenId}/items/${itemId}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar ítem");
    const updatedOrden = await res.json();
    setOrdenes(prev => prev.map(o => o.id === ordenId ? updatedOrden : o));
    const prods = await fetch("/api/v1/productos").then(r => r.json());
    setProductos(prods);
    toast.warning("Ítem eliminado", "El ítem fue removido de la cotización.");
  };

  const handleUpdateOrden = async (ordenId: number, updates: {
    descuento?: number; estado_pago?: EstadoPago; notas_tecnicas?: string; tecnico_id?: number;
  }) => {
    const res = await fetch(`/api/v1/ordenes/${ordenId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error("Error al actualizar orden");
    const updatedOrden = await res.json();
    setOrdenes(prev => prev.map(o => o.id === ordenId ? updatedOrden : o));
    toast.success("Orden actualizada", "Los cambios fueron guardados correctamente.");
  };

  // ========================
  // PRODUCTOS HANDLERS
  // ========================
  const handleAddProducto = async (productoData: Partial<ProductoInventario>) => {
    const res = await fetch("/api/v1/productos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productoData),
    });
    if (!res.ok) throw new Error("Error al crear producto");
    const created = await res.json();
    setProductos(prev => [created, ...prev]);
    toast.success("Producto agregado", `${created.nombre} registrado en inventario.`);
  };

  const handleUpdateProducto = async (id: number, data: Partial<ProductoInventario & { categoria?: string }>) => {
    const res = await fetch(`/api/v1/productos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al actualizar producto");
    const updated = await res.json();
    setProductos(prev => prev.map(p => p.id === id ? updated : p));
    toast.success("Producto actualizado", "Los datos del producto fueron guardados.");
  };

  const handleUpdateStock = async (id: number, newStock: number) => {
    const res = await fetch(`/api/v1/productos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: newStock }),
    });
    if (!res.ok) throw new Error("Error al actualizar stock");
    const updated = await res.json();
    setProductos(prev => prev.map(p => p.id === id ? updated : p));
  };

  const handleDeleteProducto = async (id: number) => {
    const res = await fetch(`/api/v1/productos/${id}`, { method: "DELETE" });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Error al eliminar producto"); }
    setProductos(prev => prev.filter(p => p.id !== id));
    toast.success("Producto eliminado", "El producto fue removido del inventario.");
  };

  // ========================
  // SERVICIOS HANDLERS
  // ========================
  const handleAddServicio = async (servicioData: Partial<ServicioCatalogo>) => {
    const res = await fetch("/api/v1/servicios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(servicioData),
    });
    if (!res.ok) throw new Error("Error al crear servicio");
    const created = await res.json();
    setServicios(prev => [created, ...prev]);
    toast.success("Servicio creado", `${created.nombre_servicio} agregado al catálogo.`);
  };

  const handleUpdateServicio = async (id: number, data: Partial<ServicioCatalogo>) => {
    const res = await fetch(`/api/v1/servicios/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al actualizar servicio");
    const updated = await res.json();
    setServicios(prev => prev.map(s => s.id === id ? updated : s));
    toast.success("Servicio actualizado", "Los datos del servicio fueron guardados.");
  };

  const handleDeleteServicio = async (id: number) => {
    const res = await fetch(`/api/v1/servicios/${id}`, { method: "DELETE" });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Error al eliminar servicio"); }
    setServicios(prev => prev.filter(s => s.id !== id));
    toast.success("Servicio eliminado", "El servicio fue removido del catálogo.");
  };

  const handleOpenPrintModal = async (ordenId: number) => {
    try {
      const data = await fetch(`/api/v1/ordenes/${ordenId}/print`).then(r => r.json());
      setPrintData(data);
      setIsPrintOpen(true);
    } catch {
      toast.error("Error", "No se pudo cargar la vista de impresión.");
    }
  };

  const handleAprobarCotizacion = async (equipoId: number) => {
    await handleUpdateEstadoEquipo(equipoId, "EN_DIAGNOSTICO");
    toast.success("Cotización aprobada", "Equipo en proceso de intervención técnica.");
    setIsSeguimientoOpen(false);
  };

  // Derived state
  const selectedEquipo = equipos.find(e => e.id === selectedEquipoId) || null;
  const selectedOrden = ordenes.find(o => o.equipo_id === selectedEquipoId) || null;

  const filteredEquipos = equipos.filter(e => {
    const matchesStatus = statusFilter === "TODOS" || e.estado === statusFilter;
    const q = searchQuery.toLowerCase();
    const clienteName = e.cliente?.nombre_completo.toLowerCase() || "";
    const matchesSearch =
      e.codigo_ticket.toLowerCase().includes(q) ||
      e.marca.toLowerCase().includes(q) ||
      e.modelo.toLowerCase().includes(q) ||
      e.tipo_equipo.toLowerCase().includes(q) ||
      clienteName.includes(q);
    return matchesStatus && matchesSearch;
  });

  const totalEquiposCount = equipos.length;
  const enDiagnosticoCount = equipos.filter(e => e.estado === "EN_DIAGNOSTICO").length;
  const listosCount = equipos.filter(e => e.estado === "REPARADO").length;
  const totalFacturadoSum = ordenes.reduce((acc, o) => acc + (o.estado_pago === "PAGADO" ? o.total : 0), 0);

  // Show Login if not authenticated
  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  // Show loading spinner during initial fetch
  if (isLoading && equipos.length === 0) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center flex-col gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
          <Wrench className="w-8 h-8 text-white" />
        </div>
        <div className="flex items-center gap-2 text-slate-300 text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          Cargando datos del sistema...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans relative">
      {/* Background Ambient Glow Halos */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Navigation Header */}
      <Header
        currentRol={currentRol}
        onRolChange={handleRolChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenRecepcion={() => setIsRecepcionOpen(true)}
        onOpenSeguimiento={() => setIsSeguimientoOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenConfiguracion={() => setIsConfiguracionOpen(true)}
        onOpenLogs={() => setIsLogsOpen(true)}
      />


      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* TAB 0: DASHBOARD */}
        {activeTab === "dashboard" && (
          <DashboardView equipos={equipos} ordenes={ordenes} />
        )}

        {/* TAB 1: RECEPCIÓN & TICKETS */}
        {activeTab === "equipos" && (
          <div className="space-y-6">
            {/* METRICS SUMMARY BANNER */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-indigo-500">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Recibidos</span>
                  <div className="text-xl font-bold text-white mt-0.5">{totalEquiposCount} Equipos</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
              </div>
              <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-purple-500">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">En Diagnóstico</span>
                  <div className="text-xl font-bold text-purple-300 mt-0.5">{enDiagnosticoCount} Activos</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                  <Wrench className="w-5 h-5" />
                </div>
              </div>
              <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Listos p/ Entrega</span>
                  <div className="text-xl font-bold text-emerald-400 mt-0.5">{listosCount} Reparados</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>
              <div className="glass-panel p-4 flex items-center justify-between border-l-4 border-l-amber-500">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Cobrado (Pagado)</span>
                  <div className="text-xl font-bold text-amber-300 font-mono mt-0.5">${totalFacturadoSum.toFixed(2)}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* CONTROLS & STATUS FILTER */}
            <div className="glass-panel p-5 space-y-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Buscar ticket, cliente, modelo, IMEI..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs glass-input"
                  />
                </div>
                <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto no-scrollbar py-1">
                  {["TODOS", "RECIBIDO", "EN_DIAGNOSTICO", "ESPERA_APROBACION", "REPARADO", "ENTREGADO"].map(st => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${statusFilter === st
                        ? "bg-indigo-600 text-white shadow-md"
                        : "bg-slate-900/60 text-slate-400 hover:text-white border border-white/5"
                      }`}
                    >
                      {st === "TODOS" ? "Todos" : st.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>

              {/* TICKETS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {filteredEquipos.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-slate-500 text-xs">
                    No se encontraron tickets con los criterios seleccionados.
                  </div>
                ) : (
                  filteredEquipos.map(eq => {
                    const isSelected = selectedEquipoId === eq.id;
                    const ord = ordenes.find(o => o.equipo_id === eq.id);
                    return (
                      <div
                        key={eq.id}
                        className={`glass-panel p-5 space-y-4 transition glass-panel-hover flex flex-col justify-between ${isSelected ? "border-indigo-500 shadow-indigo-500/20" : ""}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded border border-indigo-500/30">
                              {eq.codigo_ticket}
                            </span>
                            <select
                              value={eq.estado}
                              onChange={e => handleUpdateEstadoEquipo(eq.id, e.target.value as EstadoEquipo)}
                              className="text-[10px] font-bold px-2 py-1 rounded bg-slate-900 border border-white/10 text-indigo-300"
                            >
                              <option value="RECIBIDO">📥 RECIBIDO</option>
                              <option value="EN_DIAGNOSTICO">🔬 DIAGNÓSTICO</option>
                              <option value="ESPERA_APROBACION">⏳ APROBACIÓN</option>
                              <option value="REPARADO">✅ REPARADO</option>
                              <option value="ENTREGADO">🎉 ENTREGADO</option>
                              <option value="CANCELADO">🚫 CANCELADO</option>
                            </select>
                          </div>
                          <div className="flex items-start gap-3">
                            <img
                              src={eq.foto_url || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600"}
                              alt={eq.modelo}
                              className="w-12 h-12 rounded-lg object-cover border border-white/10 shrink-0 bg-slate-900"
                            />
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase">{eq.tipo_equipo}</span>
                              <h3 className="font-bold text-sm text-white leading-tight">{eq.marca} {eq.modelo}</h3>
                              <p className="text-xs text-slate-300 mt-1">
                                Cliente: <strong className="text-indigo-300">{eq.cliente?.nombre_completo}</strong>
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2 bg-slate-900/60 p-2.5 rounded border border-white/5 italic">
                            "{eq.motivo_ingreso}"
                          </p>
                        </div>
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-400">
                            ${ord ? ord.total.toFixed(2) : "0.00"}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => { setSelectedEquipoId(eq.id); if (ord) handleOpenPrintModal(ord.id); }}
                              className="p-1.5 text-slate-400 hover:text-indigo-300 bg-white/5 hover:bg-white/10 rounded transition"
                              title="Imprimir Comprobante"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => { setSelectedEquipoId(eq.id); setActiveTab("diagnostico"); }}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold flex items-center gap-1 transition"
                            >
                              <span>Atender</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DIAGNÓSTICO */}
        {activeTab === "diagnostico" && (
          <DiagnosticoWorkbench
            equipo={selectedEquipo}
            orden={selectedOrden}
            productos={productos}
            servicios={servicios}
            onUpdateEstadoEquipo={handleUpdateEstadoEquipo}
            onAddItem={handleAddOrderItem}
            onDeleteItem={handleDeleteOrderItem}
            onUpdateOrden={handleUpdateOrden}
            onOpenPrintModal={handleOpenPrintModal}
            currentRol={currentRol}
          />
        )}

        {/* TAB 3: INVENTARIO */}
        {activeTab === "inventario" && (
          <InventarioView
            productos={productos}
            onAddProducto={handleAddProducto}
            onUpdateStock={handleUpdateStock}
            onUpdateProducto={handleUpdateProducto}
            onDeleteProducto={handleDeleteProducto}
          />
        )}

        {/* TAB 4: SERVICIOS */}
        {activeTab === "servicios" && (
          <ServiciosView
            servicios={servicios}
            onAddServicio={handleAddServicio}
            onUpdateServicio={handleUpdateServicio}
            onDeleteServicio={handleDeleteServicio}
          />
        )}

        {/* TAB 5: CLIENTES */}
        {activeTab === "clientes" && (
          <ClientesView
            clientes={clientes}
            equipos={equipos}
            onAddCliente={handleAddCliente}
            onUpdateCliente={handleUpdateCliente}
            onDeleteCliente={handleDeleteCliente}
          />
        )}
      </main>

      {/* Global Modals */}
      <RecepcionModal
        isOpen={isRecepcionOpen}
        onClose={() => setIsRecepcionOpen(false)}
        clientes={clientes}
        onAddCliente={handleAddCliente}
        onSubmitEquipments={handleCreateEquipments}
      />
      <TicketPrintModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        printData={printData}
      />
      <SeguimientoModal
        isOpen={isSeguimientoOpen}
        onClose={() => setIsSeguimientoOpen(false)}
        equipos={equipos}
        ordenes={ordenes}
        clientes={clientes}
        onAprobarCotizacion={handleAprobarCotizacion}
      />
      <ConfiguracionModal
        isOpen={isConfiguracionOpen}
        onClose={() => setIsConfiguracionOpen(false)}
        licenciaEstado={licenciaEstado}
        onLicenciaActualizada={fetchLicencia}
        onDataResetOrRestored={fetchInitialData}
      />
      <LogsModal
        isOpen={isLogsOpen}
        onClose={() => setIsLogsOpen(false)}
      />
      <LicenciaBloqueoModal
        licenciaEstado={licenciaEstado}
        onLicenciaActivada={fetchLicencia}
      />
    </div>

  );
}

