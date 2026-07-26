import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Camera, 
  Upload, 
  UserPlus, 
  CheckCircle, 
  Smartphone, 
  Laptop, 
  Gamepad, 
  Car, 
  Tv, 
  Watch, 
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { Cliente } from '../types';

interface RecepcionModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientes: Cliente[];
  onAddCliente: (cliente: Partial<Cliente>) => Promise<Cliente>;
  onSubmitEquipments: (data: {
    cliente_id: number;
    tipo_equipo: string;
    marca: string;
    modelo: string;
    serie_imei: string;
    motivo_ingreso: string;
    foto_url: string;
  }) => Promise<void>;
}

const TIPO_EQUIPOS = [
  { label: 'Celular', icon: Smartphone },
  { label: 'Laptop / PC', icon: Laptop },
  { label: 'Consola', icon: Gamepad },
  { label: 'Vehículo / Módulo', icon: Car },
  { label: 'Smart TV', icon: Tv },
  { label: 'Smartwatch', icon: Watch },
  { label: 'Otro Equipo', icon: HelpCircle },
];

export const RecepcionModal: React.FC<RecepcionModalProps> = ({
  isOpen,
  onClose,
  clientes,
  onAddCliente,
  onSubmitEquipments,
}) => {
  const [selectedClienteId, setSelectedClienteId] = useState<number | ''>('');
  const [isCreatingCliente, setIsCreatingCliente] = useState(false);
  const [newCliente, setNewCliente] = useState({ nombre_completo: '', telefono: '', email: '', direccion: '' });

  const [tipoEquipo, setTipoEquipo] = useState('Celular');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [serieImei, setSerieImei] = useState('');
  const [motivoIngreso, setMotivoIngreso] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Camera capture states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
  }, [isOpen]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const startCamera = async () => {
    try {
      setErrorMsg('');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (err) {
      console.error('Camera access error:', err);
      setErrorMsg('No se pudo acceder a la cámara. Por favor suba una fotografía estática o verifique permisos.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setFotoUrl(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFotoUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveNewCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCliente.nombre_completo || !newCliente.telefono) {
      setErrorMsg('Nombre del cliente y teléfono son requeridos');
      return;
    }
    try {
      const created = await onAddCliente(newCliente);
      setSelectedClienteId(created.id);
      setIsCreatingCliente(false);
      setNewCliente({ nombre_completo: '', telefono: '', email: '', direccion: '' });
      setErrorMsg('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar cliente');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClienteId) {
      setErrorMsg('Debe seleccionar o registrar un cliente.');
      return;
    }
    if (!marca || !modelo || !motivoIngreso) {
      setErrorMsg('Por favor complete Marca, Modelo y Motivo de ingreso.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await onSubmitEquipments({
        cliente_id: Number(selectedClienteId),
        tipo_equipo: tipoEquipo,
        marca,
        modelo,
        serie_imei: serieImei,
        motivo_ingreso: motivoIngreso,
        foto_url: fotoUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600',
      });

      // Reset
      setMarca('');
      setModelo('');
      setSerieImei('');
      setMotivoIngreso('');
      setFotoUrl('');
      stopCamera();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar el ingreso.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl glass-panel p-6 sm:p-8 my-8 text-slate-100 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Smartphone className="w-6 h-6 text-indigo-400" />
              Recepción de Equipo Técnico
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Registro formal de ingreso, evidencia fotográfica y generación de ticket
            </p>
          </div>
          <button
            onClick={() => { stopCamera(); onClose(); }}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT COLUMN: CLIENT & DEVICE DETAILS */}
          <div className="space-y-5">
            
            {/* Cliente Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Cliente Solicitante *
                </label>
                <button
                  type="button"
                  onClick={() => setIsCreatingCliente(!isCreatingCliente)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  {isCreatingCliente ? 'Seleccionar Existente' : '+ Nuevo Cliente'}
                </button>
              </div>

              {isCreatingCliente ? (
                <div className="p-4 rounded-xl bg-slate-900/80 border border-indigo-500/30 space-y-3">
                  <h4 className="text-xs font-semibold text-indigo-300 uppercase tracking-wide">Nuevo Registro de Cliente</h4>
                  <input
                    type="text"
                    placeholder="Nombre Completo *"
                    value={newCliente.nombre_completo}
                    onChange={(e) => setNewCliente({ ...newCliente, nombre_completo: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Teléfono *"
                      value={newCliente.telefono}
                      onChange={(e) => setNewCliente({ ...newCliente, telefono: e.target.value })}
                      className="px-3 py-2 text-xs glass-input"
                    />
                    <input
                      type="email"
                      placeholder="Correo electrónico"
                      value={newCliente.email}
                      onChange={(e) => setNewCliente({ ...newCliente, email: e.target.value })}
                      className="px-3 py-2 text-xs glass-input"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Dirección fiscal / residencia"
                    value={newCliente.direccion}
                    onChange={(e) => setNewCliente({ ...newCliente, direccion: e.target.value })}
                    className="w-full px-3 py-2 text-xs glass-input"
                  />
                  <button
                    type="button"
                    onClick={handleSaveNewCliente}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition"
                  >
                    Guardar Cliente
                  </button>
                </div>
              ) : (
                <select
                  value={selectedClienteId}
                  onChange={(e) => setSelectedClienteId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2.5 text-xs glass-input"
                >
                  <option value="">-- Seleccionar Cliente --</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.nombre_completo} ({c.telefono})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Tipo de Equipo Grid */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Categoría de Dispositivo *
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {TIPO_EQUIPOS.map((item) => {
                  const Icon = item.icon;
                  const isSelected = tipoEquipo === item.label;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setTipoEquipo(item.label)}
                      className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition text-xs font-medium ${
                        isSelected
                          ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-md shadow-indigo-500/20'
                          : 'bg-slate-900/40 border-white/10 text-slate-400 hover:bg-slate-800/60'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                      <span className="text-[11px] truncate w-full text-center">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Marca, Modelo, Serie */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Marca *</label>
                <input
                  type="text"
                  placeholder="ej: Apple, Samsung, Dell"
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                  className="w-full px-3 py-2 text-xs glass-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Modelo *</label>
                <input
                  type="text"
                  placeholder="ej: iPhone 13, ROG Strix"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                  className="w-full px-3 py-2 text-xs glass-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1">Número de Serie / IMEI (Opcional)</label>
              <input
                type="text"
                placeholder="ej: 354892019283741 / SN-883902"
                value={serieImei}
                onChange={(e) => setSerieImei(e.target.value)}
                className="w-full px-3 py-2 text-xs glass-input font-mono"
              />
            </div>

            {/* Motivo de ingreso */}
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1">Falla Reportada / Motivo de Ingreso *</label>
              <textarea
                rows={3}
                placeholder="Describa a detalle el problema reportado por el cliente, rayones previos, o estado estético..."
                value={motivoIngreso}
                onChange={(e) => setMotivoIngreso(e.target.value)}
                className="w-full px-3 py-2 text-xs glass-input"
                required
              />
            </div>

          </div>

          {/* RIGHT COLUMN: CAMERA & PHOTO EVIDENCE */}
          <div className="space-y-4 flex flex-col justify-between">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-2">
                Evidencia Fotográfica de Recepción
              </label>

              <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col items-center justify-center min-h-[260px] relative overflow-hidden">
                
                {isCameraActive ? (
                  <div className="relative w-full h-full flex flex-col items-center">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-48 object-cover rounded-lg border border-indigo-500/50"
                    />
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-lg"
                      >
                        <Camera className="w-4 h-4" /> Capturar Foto
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : fotoUrl ? (
                  <div className="relative w-full group">
                    <img
                      src={fotoUrl}
                      alt="Evidencia fotográfica"
                      className="w-full h-52 object-cover rounded-lg border border-indigo-500/40 shadow-inner"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3 rounded-lg">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="p-2 bg-indigo-600 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                      >
                        <Camera className="w-4 h-4" /> Repetir Foto
                      </button>
                      <label className="p-2 bg-slate-800 text-white rounded-lg text-xs font-medium cursor-pointer flex items-center gap-1">
                        <Upload className="w-4 h-4" /> Cambiar Archivo
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30">
                      <Camera className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-300 font-medium">Captura el estado del equipo al ingresar</p>
                      <p className="text-[11px] text-slate-500">Asegura respaldo de rayones o golpes previos</p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5" /> Usar Cámara
                      </button>
                      <label className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium cursor-pointer flex items-center gap-1.5 border border-white/10">
                        <Upload className="w-3.5 h-3.5" /> Subir Imagen
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Form Footer Actions */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => { stopCamera(); onClose(); }}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Generando Ticket...</span>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Registrar & Generar Ticket</span>
                  </>
                )}
              </button>
            </div>

          </div>

        </form>
      </div>
    </div>
  );
};
