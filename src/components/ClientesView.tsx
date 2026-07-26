import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  Smartphone, 
  X
} from 'lucide-react';
import { Cliente, EquipoRecepcion } from '../types';

interface ClientesViewProps {
  clientes: Cliente[];
  equipos: EquipoRecepcion[];
  onAddCliente: (cliente: Partial<Cliente>) => Promise<Cliente>;
}

export const ClientesView: React.FC<ClientesViewProps> = ({
  clientes,
  equipos,
  onAddCliente,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCliente, setNewCliente] = useState({
    nombre_completo: '',
    telefono: '',
    email: '',
    direccion: ''
  });
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = clientes.filter(c =>
    c.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.telefono.includes(searchTerm) ||
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCliente.nombre_completo || !newCliente.telefono) {
      setErrorMsg('Nombre completo y teléfono son requeridos.');
      return;
    }

    try {
      await onAddCliente(newCliente);
      setIsModalOpen(false);
      setNewCliente({ nombre_completo: '', telefono: '', email: '', direccion: '' });
      setErrorMsg('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al agregar cliente');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER & ACTION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-5">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            Directorio de Clientes
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gestión de historial y datos de contacto de clientes registrados
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar cliente por nombre o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs glass-input"
            />
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-lg shadow-cyan-600/20 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nuevo Cliente</span>
          </button>
        </div>
      </div>

      {/* CLIENTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((cli) => {
          const clientEquipos = equipos.filter(e => e.cliente_id === cli.id);

          return (
            <div key={cli.id} className="glass-panel p-5 space-y-4 hover:border-cyan-500/30 transition">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-sm text-white">{cli.nombre_completo}</h3>
                  <span className="text-[10px] text-slate-500 font-mono">ID Cliente: #{cli.id}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                  {clientEquipos.length} Dispositivo(s)
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-cyan-400" />
                  <a href={`tel:${cli.telefono}`} className="hover:underline font-mono">{cli.telefono}</a>
                </div>

                {cli.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="truncate">{cli.email}</span>
                  </div>
                )}

                {cli.direccion && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate text-slate-400">{cli.direccion}</span>
                  </div>
                )}
              </div>

              {/* History tags */}
              {clientEquipos.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-1">
                  <span className="text-[10px] font-semibold uppercase text-slate-500">Historial de Equipos:</span>
                  <div className="flex flex-wrap gap-1">
                    {clientEquipos.map(eq => (
                      <span key={eq.id} className="text-[10px] bg-slate-900/90 text-slate-300 px-2 py-0.5 rounded border border-white/10">
                        {eq.codigo_ticket} - {eq.marca} {eq.modelo}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* NEW CLIENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md glass-panel p-6 text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-cyan-400" />
                Registrar Nuevo Cliente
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
                <label className="block text-xs font-medium text-slate-300 mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  placeholder="ej: Carlos Mendoza"
                  value={newCliente.nombre_completo}
                  onChange={(e) => setNewCliente({ ...newCliente, nombre_completo: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Teléfono Móvil / WhatsApp *</label>
                <input
                  type="text"
                  placeholder="ej: +52 55 1234 5678"
                  value={newCliente.telefono}
                  onChange={(e) => setNewCliente({ ...newCliente, telefono: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  placeholder="cliente@ejemplo.com"
                  value={newCliente.email}
                  onChange={(e) => setNewCliente({ ...newCliente, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs glass-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Dirección Residencial / Fiscal</label>
                <textarea
                  rows={2}
                  placeholder="Calle, número, colonia, ciudad..."
                  value={newCliente.direccion}
                  onChange={(e) => setNewCliente({ ...newCliente, direccion: e.target.value })}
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
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-lg shadow-lg"
                >
                  Guardar Cliente
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
