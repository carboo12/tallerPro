import React, { useState, useEffect } from 'react';
import {
  Header
} from './components/Header';
import type { TabKey } from './components/Header';
import {
  RecepcionModal
} from './components/RecepcionModal';
import {
  DiagnosticoWorkbench
} from './components/DiagnosticoWorkbench';
import {
  InventarioView
} from './components/InventarioView';
import {
  ServiciosView
} from './components/ServiciosView';
import {
  ClientesView
} from './components/ClientesView';
import {
  DashboardView
} from './components/DashboardView';
import {
  TicketPrintModal
} from './components/TicketPrintModal';
import {
  SeguimientoModal
} from './components/SeguimientoModal';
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
  EstadoPago
} from './types';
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
  Filter
} from 'lucide-react';

export default function App() {
  const [currentRol, setCurrentRol] = useState<RolUsuario>('TECNICO');
  const [currentUser, setCurrentUser] = useState<Usuario>({
    id: 3,
    nombre: 'Mateo Ruiz',
    email: 'tecnico@taller.com',
    rol: 'TECNICO',
    activo: true,
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
  });

  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  // Server Data States
  const [equipos, setEquipos] = useState<EquipoRecepcion[]>([]);
  const [ordenes, setOrdenes] = useState<OrdenTrabajo[]>([]);
  const [productos, setProductos] = useState<ProductoInventario[]>([]);
  const [servicios, setServicios] = useState<ServicioCatalogo[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);

  // Selected state for active diagnostic ticket
  const [selectedEquipoId, setSelectedEquipoId] = useState<number | null>(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [isRecepcionOpen, setIsRecepcionOpen] = useState(false);
  const [isSeguimientoOpen, setIsSeguimientoOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printData, setPrintData] = useState<PrintDataResponse | null>(null);

  // Load initial data from API
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [resEq, resOrd, resProd, resServ, resCli] = await Promise.all([
        fetch('/api/v1/equipos').then(r => r.json()),
        fetch('/api/v1/ordenes').then(r => r.json()),
        fetch('/api/v1/productos').then(r => r.json()),
        fetch('/api/v1/servicios').then(r => r.json()),
        fetch('/api/v1/clientes').then(r => r.json())
      ]);

      setEquipos(resEq);
      setOrdenes(resOrd);
      setProductos(resProd);
      setServicios(resServ);
      setClientes(resCli);
      if (resEq.length > 0 && !selectedEquipoId) {
        setSelectedEquipoId(resEq[0].id);
      }
    } catch (err) {
      console.error('Error fetching data from API:', err);
    }
  };

  // Role Handler
  const handleRolChange = (newRol: RolUsuario) => {
    setCurrentRol(newRol);
    if (newRol === 'ADMIN') {
      setCurrentUser({
        id: 1,
        nombre: 'Sofía Castro',
        email: 'admin@taller.com',
        rol: 'ADMIN',
        activo: true,
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
      });
    } else if (newRol === 'RECEPCION') {
      setCurrentUser({
        id: 2,
        nombre: 'David Morales',
        email: 'recepcion@taller.com',
        rol: 'RECEPCION',
        activo: true,
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
      });
    } else {
      setCurrentUser({
        id: 3,
        nombre: 'Mateo Ruiz',
        email: 'tecnico@taller.com',
        rol: 'TECNICO',
        activo: true,
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
      });
    }
  };

  // API Mutators
  const handleAddCliente = async (clienteData: Partial<Cliente>): Promise<Cliente> => {
    const res = await fetch('/api/v1/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clienteData)
    });
    if (!res.ok) throw new Error('Error al registrar cliente');
    const created = await res.json();
    setClientes(prev => [created, ...prev]);
    return created;
  };

  const handleCreateEquipments = async (data: {
    cliente_id: number;
    tipo_equipo: string;
    marca: string;
    modelo: string;
    serie_imei: string;
    motivo_ingreso: string;
    foto_url: string;
  }) => {
    const res = await fetch('/api/v1/equipos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Error al ingresar equipo');
    const created = await res.json();
    setEquipos(prev => [created, ...prev]);

    // Refetch orders
    const ordRes = await fetch('/api/v1/ordenes').then(r => r.json());
    setOrdenes(ordRes);

    setSelectedEquipoId(created.id);
    setActiveTab('diagnostico');
  };

  const handleUpdateEstadoEquipo = async (equipoId: number, estado: EstadoEquipo) => {
    const res = await fetch(`/api/v1/equipos/${equipoId}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado })
    });
    if (!res.ok) throw new Error('Error al actualizar estado');
    const updated = await res.json();
    setEquipos(prev => prev.map(e => e.id === equipoId ? { ...e, estado: updated.estado } : e));
  };

  const handleAddOrderItem = async (ordenId: number, item: {
    tipo_item: 'PRODUCTO' | 'SERVICIO';
    producto_id?: number;
    servicio_id?: number;
    descripcion_item: string;
    cantidad: number;
    precio_unitario: number;
  }) => {
    const res = await fetch(`/api/v1/ordenes/${ordenId}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Error al agregar ítem a la orden');
    }
    const updatedOrden = await res.json();
    setOrdenes(prev => prev.map(o => o.id === ordenId ? updatedOrden : o));

    // Refresh products if product was deducted
    if (item.tipo_item === 'PRODUCTO') {
      const prods = await fetch('/api/v1/productos').then(r => r.json());
      setProductos(prods);
    }
  };

  const handleDeleteOrderItem = async (ordenId: number, itemId: number) => {
    const res = await fetch(`/api/v1/ordenes/${ordenId}/items/${itemId}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Error al eliminar ítem');
    const updatedOrden = await res.json();
    setOrdenes(prev => prev.map(o => o.id === ordenId ? updatedOrden : o));

    // Refresh products
    const prods = await fetch('/api/v1/productos').then(r => r.json());
    setProductos(prods);
  };

  const handleUpdateOrden = async (ordenId: number, updates: {
    descuento?: number;
    estado_pago?: EstadoPago;
    notas_tecnicas?: string;
  }) => {
    const res = await fetch(`/api/v1/ordenes/${ordenId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error('Error al actualizar orden');
    const updatedOrden = await res.json();
    setOrdenes(prev => prev.map(o => o.id === ordenId ? updatedOrden : o));
  };

  const handleAddProducto = async (productoData: Partial<ProductoInventario>) => {
    const res = await fetch('/api/v1/productos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productoData)
    });
    if (!res.ok) throw new Error('Error al crear producto');
    const created = await res.json();
    setProductos(prev => [created, ...prev]);
  };

  const handleUpdateStock = async (id: number, newStock: number) => {
    const res = await fetch(`/api/v1/productos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock: newStock })
    });
    if (!res.ok) throw new Error('Error al actualizar stock');
    const updated = await res.json();
    setProductos(prev => prev.map(p => p.id === id ? updated : p));
  };

  const handleAddServicio = async (servicioData: Partial<ServicioCatalogo>) => {
    const res = await fetch('/api/v1/servicios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(servicioData)
    });
    if (!res.ok) throw new Error('Error al crear servicio');
    const created = await res.json();
    setServicios(prev => [created, ...prev]);
  };

  const handleOpenPrintModal = async (ordenId: number) => {
    try {
      const data = await fetch(`/api/v1/ordenes/${ordenId}/print`).then(r => r.json());
      setPrintData(data);
      setIsPrintOpen(true);
    } catch (err) {
      console.error('Error loading print data:', err);
    }
  };

  const handleAprobarCotizacion = async (equipoId: number) => {
    await handleUpdateEstadoEquipo(equipoId, 'EN_DIAGNOSTICO');
    alert('Cotización aprobada por cliente. Equipo en proceso de intervención.');
    setIsSeguimientoOpen(false);
  };

  // Active selected ticket logic
  const selectedEquipo = equipos.find(e => e.id === selectedEquipoId) || null;
  const selectedOrden = ordenes.find(o => o.equipo_id === selectedEquipoId) || null;

  // Filtered Equipos List
  const filteredEquipos = equipos.filter(e => {
    const matchesStatus = statusFilter === 'TODOS' || e.estado === statusFilter;
    const q = searchQuery.toLowerCase();
    const clienteName = e.cliente?.nombre_completo.toLowerCase() || '';
    const matchesSearch =
      e.codigo_ticket.toLowerCase().includes(q) ||
      e.marca.toLowerCase().includes(q) ||
      e.modelo.toLowerCase().includes(q) ||
      e.tipo_equipo.toLowerCase().includes(q) ||
      clienteName.includes(q);

    return matchesStatus && matchesSearch;
  });

  // Calculate Metrics
  const totalEquiposCount = equipos.length;
  const enDiagnosticoCount = equipos.filter(e => e.estado === 'EN_DIAGNOSTICO').length;
  const listosCount = equipos.filter(e => e.estado === 'REPARADO').length;
  const totalFacturadoSum = ordenes.reduce((acc, o) => acc + (o.estado_pago === 'PAGADO' ? o.total : 0), 0);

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
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* ============================================================== */}
        {/* TAB 0: DASHBOARD / REPORTES */}
        {/* ============================================================== */}
        {activeTab === 'dashboard' && (
          <DashboardView
            equipos={equipos}
            ordenes={ordenes}
          />
        )}

        {/* ============================================================== */}
        {/* TAB 1: RECEPCIÓN & TICKETS (EQUIPOS DASHBOARD) */}
        {/* ============================================================== */}
        {activeTab === 'equipos' && (
          <div className="space-y-6">

            {/* WORKSHOP METRICS SUMMARY BANNER */}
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

                {/* Search Bar */}
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Buscar ticket, cliente, modelo, IMEI..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs glass-input"
                  />
                </div>

                {/* Status Pill Filters */}
                <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto no-scrollbar py-1">
                  {['TODOS', 'RECIBIDO', 'EN_DIAGNOSTICO', 'ESPERA_APROBACION', 'REPARADO', 'ENTREGADO'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${statusFilter === st
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-slate-900/60 text-slate-400 hover:text-white border border-white/5'
                        }`}
                    >
                      {st === 'TODOS' ? 'Todos' : st.replace('_', ' ')}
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
                  filteredEquipos.map((eq) => {
                    const isSelected = selectedEquipoId === eq.id;
                    const ord = ordenes.find(o => o.equipo_id === eq.id);

                    return (
                      <div
                        key={eq.id}
                        className={`glass-panel p-5 space-y-4 transition glass-panel-hover flex flex-col justify-between ${isSelected ? 'border-indigo-500 shadow-indigo-500/20' : ''
                          }`}
                      >
                        <div className="space-y-3">

                          {/* Ticket Header */}
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded border border-indigo-500/30">
                              {eq.codigo_ticket}
                            </span>

                            <select
                              value={eq.estado}
                              onChange={(e) => handleUpdateEstadoEquipo(eq.id, e.target.value as EstadoEquipo)}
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

                          {/* Device Info */}
                          <div className="flex items-start gap-3">
                            <img
                              src={eq.foto_url || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600'}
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

                          {/* Falla Reportada */}
                          <p className="text-xs text-slate-400 line-clamp-2 bg-slate-900/60 p-2.5 rounded border border-white/5 italic">
                            "{eq.motivo_ingreso}"
                          </p>
                        </div>

                        {/* Card Actions */}
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-400">
                            ${ord ? ord.total.toFixed(2) : '0.00'}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedEquipoId(eq.id);
                                if (ord) handleOpenPrintModal(ord.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-indigo-300 bg-white/5 hover:bg-white/10 rounded transition"
                              title="Imprimir Comprobante"
                            >
                              <Printer className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => {
                                setSelectedEquipoId(eq.id);
                                setActiveTab('diagnostico');
                              }}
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

        {/* ============================================================== */}
        {/* TAB 2: DIAGNÓSTICO & COTIZACIONES WORKBENCH */}
        {/* ============================================================== */}
        {activeTab === 'diagnostico' && (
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

        {/* ============================================================== */}
        {/* TAB 3: INVENTARIO DE REPUESTOS */}
        {/* ============================================================== */}
        {activeTab === 'inventario' && (
          <InventarioView
            productos={productos}
            onAddProducto={handleAddProducto}
            onUpdateStock={handleUpdateStock}
          />
        )}

        {/* ============================================================== */}
        {/* TAB 4: CATÁLOGO DE SERVICIOS */}
        {/* ============================================================== */}
        {activeTab === 'servicios' && (
          <ServiciosView
            servicios={servicios}
            onAddServicio={handleAddServicio}
          />
        )}

        {/* ============================================================== */}
        {/* TAB 5: DIRECTORIO DE CLIENTES */}
        {/* ============================================================== */}
        {activeTab === 'clientes' && (
          <ClientesView
            clientes={clientes}
            equipos={equipos}
            onAddCliente={handleAddCliente}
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

    </div>
  );
}
