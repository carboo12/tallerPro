import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Printer, 
  FileText, 
  QrCode, 
  CheckCircle, 
  Shield, 
  PenTool, 
  RotateCcw,
  Camera,
  Layers,
  Sparkles
} from 'lucide-react';
import { PrintDataResponse } from '../types';
import { BarcodeSVG, QRCodeSVG } from '../lib/barcodeUtils';

interface TicketPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  printData: PrintDataResponse | null;
}

export const TicketPrintModal: React.FC<TicketPrintModalProps> = ({
  isOpen,
  onClose,
  printData,
}) => {
  const [printFormat, setPrintFormat] = useState<'POS_80MM' | 'FACTURA_A4'>('POS_80MM');
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>('');
  
  // Signature Canvas Drawing pad
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (isOpen && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
      }
    }
  }, [isOpen, printFormat]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      setSignatureDataUrl(canvasRef.current.toDataURL());
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearSignature = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
      }
    }
    setSignatureDataUrl('');
  };

  const triggerBrowserPrint = () => {
    window.print();
  };

  if (!isOpen || !printData) return null;

  const { orden, equipo, cliente, taller } = printData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl glass-panel p-6 my-8 text-slate-100 max-h-[92vh] flex flex-col justify-between">
        
        {/* MODAL HEADER & FORMAT TOGGLE */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-white/10 gap-4 no-print">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Printer className="w-5 h-5 text-indigo-400" />
              Módulo de Impresión de Tickets y Facturación
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Generación de comprobante POS térmico (80mm) y Factura PDF A4 con evidencia fotográfica
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Format toggle */}
            <div className="flex bg-slate-900 p-1 rounded-lg border border-white/10">
              <button
                onClick={() => setPrintFormat('POS_80MM')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                  printFormat === 'POS_80MM'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Térmico POS (80mm)
              </button>
              <button
                onClick={() => setPrintFormat('FACTURA_A4')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                  printFormat === 'FACTURA_A4'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Factura PDF / A4
              </button>
            </div>

            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg bg-white/5">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE PREVIEW AREA */}
        <div className="my-4 overflow-y-auto max-h-[60vh] p-4 bg-slate-950/60 rounded-xl border border-white/10 flex justify-center">
          
          <div id="printable-ticket-area" className="w-full">
            
            {/* ============================================================== */}
            {/* FORMAT 1: THERMAL RECEIPT 80MM (POS) */}
            {/* ============================================================== */}
            {printFormat === 'POS_80MM' ? (
              <div className="w-[320px] mx-auto bg-white text-black p-4 text-[12px] font-mono leading-tight shadow-2xl rounded-sm">
                
                {/* Workshop Header */}
                <div className="text-center pb-3 border-b-2 border-dashed border-gray-400 space-y-1">
                  <h3 className="font-extrabold text-sm uppercase tracking-wider">{taller.nombre}</h3>
                  <p className="text-[10px]">{taller.direccion}</p>
                  <p className="text-[10px]">TEL: {taller.telefono}</p>
                  <p className="text-[10px]">RFC/NIT: {taller.rfc_nit}</p>
                </div>

                {/* Ticket & Client Meta */}
                <div className="py-2 border-b border-gray-300 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>TICKET #:</span>
                    <span>{equipo.codigo_ticket}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>FECHA:</span>
                    <span>{equipo.created_at}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>CLIENTE:</span>
                    <span className="font-bold">{cliente.nombre_completo}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>TELÉFONO:</span>
                    <span>{cliente.telefono}</span>
                  </div>
                </div>

                {/* Device Info */}
                <div className="py-2 border-b border-gray-300 space-y-1 bg-gray-50 p-2 my-1 rounded">
                  <div className="font-bold text-[11px] text-gray-800">DISPOSITIVO:</div>
                  <div>{equipo.tipo_equipo}: {equipo.marca} {equipo.modelo}</div>
                  {equipo.serie_imei && <div className="text-[10px]">S/N: {equipo.serie_imei}</div>}
                  <div className="text-[10px] italic mt-1 text-gray-700">
                    MOTIVO: {equipo.motivo_ingreso}
                  </div>
                </div>

                {/* Items Breakdown */}
                <div className="py-2 border-b-2 border-dashed border-gray-400">
                  <div className="font-bold uppercase text-[10px] mb-1 flex justify-between">
                    <span>CANT. DESCRIPCIÓN</span>
                    <span>IMPORTE</span>
                  </div>
                  {orden.detalles.length === 0 ? (
                    <div className="italic text-[10px] text-gray-500 py-1">Evaluación técnica en proceso...</div>
                  ) : (
                    orden.detalles.map((item) => (
                      <div key={item.id} className="flex justify-between py-1 text-[11px] border-b border-gray-100">
                        <span className="truncate max-w-[200px]">
                          {item.cantidad}x {item.descripcion_item}
                        </span>
                        <span className="font-bold">${(item.cantidad * item.precio_unitario).toFixed(2)}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* Totals */}
                <div className="py-2 space-y-1 text-right">
                  <div className="flex justify-between text-[11px]">
                    <span>SUBTOTAL:</span>
                    <span>${orden.subtotal.toFixed(2)}</span>
                  </div>
                  {orden.descuento > 0 && (
                    <div className="flex justify-between text-[11px] text-gray-700">
                      <span>DESCUENTO:</span>
                      <span>-${orden.descuento.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-extrabold text-sm pt-1 border-t border-black">
                    <span>TOTAL:</span>
                    <span>${orden.total.toFixed(2)}</span>
                  </div>
                  <div className="text-[10px] font-bold text-gray-700 pt-0.5">
                    ESTADO PAGO: {orden.estado_pago}
                  </div>
                </div>

                {/* Barcode & QR Code Section */}
                <div className="py-3 border-t-2 border-dashed border-gray-400 text-center space-y-2">
                  <BarcodeSVG value={equipo.codigo_ticket} width={200} height={40} />

                  <div className="flex flex-col items-center pt-1">
                    <QRCodeSVG value={`https://tallerpro.app/track/${equipo.codigo_ticket}`} size={90} />
                    <span className="text-[9px] text-gray-600 mt-1">Escanee para seguimiento en línea</span>
                  </div>
                </div>

                {/* Client Conformity Signature Area */}
                <div className="pt-3 border-t border-gray-300 text-center space-y-2">
                  {signatureDataUrl ? (
                    <div className="border border-gray-300 rounded p-1 bg-gray-50">
                      <img src={signatureDataUrl} alt="Firma cliente" className="h-12 mx-auto" />
                      <span className="text-[9px] text-gray-500 font-bold">Firma de conformidad del cliente</span>
                    </div>
                  ) : (
                    <div className="border border-dashed border-gray-400 h-16 flex items-center justify-center text-[10px] text-gray-400">
                      Firma del Cliente
                    </div>
                  )}
                  <p className="text-[9px] text-gray-500 italic">
                    {taller.mensaje_pie || 'Garantía de 30 días sobre repuestos e intervención realizada.'}
                  </p>
                </div>


              </div>
            ) : (
              /* ============================================================== */
              /* FORMAT 2: FULL A4 / PDF INVOICE WITH PHOTO EVIDENCE */
              /* ============================================================== */
              <div className="w-full max-w-2xl mx-auto bg-white text-gray-900 p-8 shadow-2xl rounded-sm font-sans text-xs">
                
                {/* Header */}
                <div className="flex justify-between items-start pb-6 border-b-2 border-indigo-600">
                  <div>
                    <h1 className="text-xl font-extrabold text-indigo-900">{taller.nombre}</h1>
                    <p className="text-gray-600">{taller.direccion}</p>
                    <p className="text-gray-600">TEL: {taller.telefono} | EMAIL: {taller.email}</p>
                    <p className="text-gray-600 font-mono">RFC/NIT: {taller.rfc_nit}</p>
                  </div>

                  <div className="text-right">
                    <div className="bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded">
                      <span className="block text-[10px] text-indigo-700 font-bold uppercase">COMPROBANTE DE REPARACIÓN</span>
                      <span className="font-mono text-base font-extrabold text-indigo-900">{equipo.codigo_ticket}</span>
                    </div>
                    <span className="block text-[10px] text-gray-500 mt-1">Fecha: {equipo.created_at}</span>
                  </div>
                </div>

                {/* Client & Device Grid */}
                <div className="grid grid-cols-2 gap-4 my-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div>
                    <h4 className="font-bold text-gray-700 text-[11px] uppercase mb-1">Datos del Cliente</h4>
                    <p className="font-bold text-gray-900">{cliente.nombre_completo}</p>
                    <p className="text-gray-600">Teléfono: {cliente.telefono}</p>
                    {cliente.email && <p className="text-gray-600">Email: {cliente.email}</p>}
                    {cliente.direccion && <p className="text-gray-600">Dirección: {cliente.direccion}</p>}
                  </div>

                  <div>
                    <h4 className="font-bold text-gray-700 text-[11px] uppercase mb-1">Especificaciones del Equipo</h4>
                    <p className="font-bold text-indigo-900">{equipo.tipo_equipo} {equipo.marca} {equipo.modelo}</p>
                    {equipo.serie_imei && <p className="font-mono text-gray-600">IMEI/SN: {equipo.serie_imei}</p>}
                    <p className="text-gray-700 mt-1 italic">
                      <strong>Motivo de Ingreso:</strong> {equipo.motivo_ingreso}
                    </p>
                  </div>
                </div>

                {/* Photo Evidence Section */}
                <div className="my-6 p-4 border border-indigo-100 rounded-lg bg-indigo-50/50">
                  <h4 className="font-bold text-indigo-900 text-[11px] uppercase mb-2 flex items-center gap-1">
                    <Camera className="w-4 h-4 text-indigo-600" />
                    Evidencia Fotográfica de Estado de Ingreso
                  </h4>
                  <div className="flex gap-4 items-center">
                    <img
                      src={equipo.foto_url || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600'}
                      alt="Evidencia recepción"
                      className="w-32 h-24 object-cover rounded border border-gray-300 shadow-sm"
                    />
                    <div className="text-[11px] text-gray-600 space-y-1">
                      <p>✓ Fotografía oficial archivada al momento del desensamble / recepción.</p>
                      <p>✓ Respaldo de condición estética previa a la intervención técnica.</p>
                      <p className="font-bold text-indigo-900">Estado Diagnóstico actual: {equipo.estado}</p>
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <table className="w-full text-left my-6 border-collapse">
                  <thead>
                    <tr className="bg-indigo-900 text-white font-bold text-[10px] uppercase">
                      <th className="p-2 rounded-l">Tipo</th>
                      <th className="p-2">Descripción del Ítem / Trabajo</th>
                      <th className="p-2 text-center">Cant</th>
                      <th className="p-2 text-right">Precio Unit.</th>
                      <th className="p-2 text-right rounded-r">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-[11px]">
                    {orden.detalles.map(d => (
                      <tr key={d.id}>
                        <td className="p-2 font-bold text-gray-600">{d.tipo_item}</td>
                        <td className="p-2">{d.descripcion_item}</td>
                        <td className="p-2 text-center">{d.cantidad}</td>
                        <td className="p-2 text-right font-mono">${d.precio_unitario.toFixed(2)}</td>
                        <td className="p-2 text-right font-mono font-bold">${(d.cantidad * d.precio_unitario).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals & Signature Box */}
                <div className="flex justify-between items-start pt-4 border-t border-gray-200">
                  <div className="w-1/2 space-y-3">
                    <BarcodeSVG value={equipo.codigo_ticket} width={180} height={35} />
                    <p className="text-[9px] text-gray-500">
                      Documento oficial generado por Taller Pro Runtime. Válido como orden formal de entrega.
                    </p>
                  </div>

                  <div className="w-1/3 space-y-1 text-right text-[11px]">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span className="font-mono">${orden.subtotal.toFixed(2)}</span>
                    </div>
                    {orden.descuento > 0 && (
                      <div className="flex justify-between text-gray-600">
                        <span>Descuento:</span>
                        <span className="font-mono">-${orden.descuento.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-extrabold text-sm text-indigo-900 pt-2 border-t border-gray-300">
                      <span>TOTAL FINAL:</span>
                      <span className="font-mono">${orden.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Digital Signature Canvas Pad */}
                <div className="mt-8 pt-4 border-t border-gray-300">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-[10px] text-gray-700 uppercase">Firma Digital de Conformidad del Cliente:</span>
                    <button
                      type="button"
                      onClick={clearSignature}
                      className="text-[10px] text-indigo-600 hover:underline flex items-center gap-1 no-print"
                    >
                      <RotateCcw className="w-3 h-3" /> Limpiar Firma
                    </button>
                  </div>

                  {signatureDataUrl ? (
                    <div className="border border-gray-300 rounded p-2 bg-gray-50 text-center">
                      <img src={signatureDataUrl} alt="Firma digital" className="h-16 mx-auto" />
                      <span className="text-[9px] text-gray-500 block border-t border-gray-200 mt-1 pt-1">
                        {cliente.nombre_completo}
                      </span>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-indigo-200 rounded-lg p-1 bg-indigo-50/20 relative no-print">
                      <canvas
                        ref={canvasRef}
                        width={400}
                        height={90}
                        onMouseDown={startDrawing}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onMouseMove={draw}
                        onTouchStart={startDrawing}
                        onTouchEnd={stopDrawing}
                        onTouchMove={draw}
                        className="w-full bg-white rounded cursor-crosshair touch-none"
                      />
                      <span className="absolute bottom-2 left-3 text-[10px] text-gray-400 pointer-events-none">
                        Dibuje su firma con el cursor / dedo
                      </span>
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10 no-print">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Listo para impresora térmica USB / Red o PDF</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
            >
              Cerrar
            </button>
            <button
              onClick={triggerBrowserPrint}
              className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/30"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Exportar</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
