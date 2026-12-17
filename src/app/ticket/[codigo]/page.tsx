'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from '@/lib/supabase';
import {
  Luggage,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  MessageCircle,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';

interface ReservaData {
  codigo_corto: string;
  cliente_nombre: string;
  cliente_whatsapp: string;
  cantidad_maletas: number;
  fecha_servicio: string;
  hora_entrega: string;
  hora_recoleccion: string;
  nodo_origen_slug: string;
  nodo_destino_slug: string;
  total_mxn: number;
  es_recompensa_aplicada: boolean;
  estatus: string;
  folio_cincho: string | null;
}

const ESTATUS_LABELS: Record<string, { label: string; color: string }> = {
  programado: { label: 'Programado / Scheduled', color: 'bg-amber-400/15 text-amber-300 border-amber-400/40' },
  en_boveda: { label: 'En Bóveda / In Vault', color: 'bg-sky-400/15 text-sky-300 border-sky-400/40' },
  en_ruta: { label: 'En Ruta / In Transit', color: 'bg-purple-400/15 text-purple-300 border-purple-400/40' },
  entregado: { label: 'Entregado / Completed', color: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/40' },
};

export default function TicketPage() {
  const params = useParams();
  const codigo = String(params?.codigo || '').toUpperCase();

  const [reserva, setReserva] = useState<ReservaData | null>(null);
  const [sellos, setSellos] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!codigo) return;

    const loadTicket = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('reservas')
        .select('*')
        .eq('codigo_corto', codigo)
        .single();

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setReserva(data);

      const { data: clienteData } = await supabase
        .from('clientes')
        .select('reservas_completadas')
        .eq('whatsapp', data.cliente_whatsapp)
        .single();

      if (clienteData) {
        setSellos(clienteData.reservas_completadas % 5);
      }

      setLoading(false);
    };

    loadTicket();
  }, [codigo]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p className="text-slate-400 animate-pulse">Cargando pase digital...</p>
      </main>
    );
  }

  if (notFound || !reserva) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-xl font-bold">No encontramos el pase {codigo}</p>
        <Link
          href="/"
          className="bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl"
        >
          Volver al cotizador
        </Link>
      </main>
    );
  }

  const estatusInfo = ESTATUS_LABELS[reserva.estatus] || ESTATUS_LABELS.programado;
  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_OPS || '5215621588316';
  const waMessage = encodeURIComponent(
    `Hola Drop & Room! 🧳 Confirmo mi reserva:\n` +
    `• Código: ${reserva.codigo_corto}\n` +
    `• Nombre: ${reserva.cliente_nombre}\n` +
    `• Maletas: ${reserva.cantidad_maletas}\n` +
    `• Ruta: ${reserva.nodo_origen_slug.toUpperCase()} -> ${reserva.nodo_destino_slug.toUpperCase()}\n` +
    `• Horario: ${reserva.fecha_servicio} (${reserva.hora_entrega} - ${reserva.hora_recoleccion})\n` +
    `• Total: $${reserva.total_mxn} MXN`
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-md mx-auto space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Nueva cotización
        </Link>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Luggage className="w-6 h-6 text-amber-400" />
              <span className="font-bold text-lg">
                Drop <span className="text-amber-400">&</span> Room
              </span>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full border font-medium ${estatusInfo.color}`}>
              {estatusInfo.label}
            </span>
          </div>

          <div className="flex flex-col items-center text-center space-y-3">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              Código de Reserva
            </p>
            <p className="text-3xl font-extrabold tracking-wider text-amber-400">
              {reserva.codigo_corto}
            </p>
            <div className="bg-white p-4 rounded-2xl">
              <QRCodeSVG value={reserva.codigo_corto} size={170} />
            </div>
            <p className="text-xs text-slate-400 max-w-xs">
              Muestra este QR al recibir o entregar tu equipaje en Centro, TAPO o Taxqueña.
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Cliente:</span>
              <span className="font-semibold">{reserva.cliente_nombre}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Equipaje:</span>
              <span className="font-semibold">{reserva.cantidad_maletas} maleta(s)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" /> Origen:
              </span>
              <span className="uppercase font-mono text-xs bg-slate-900 px-2 py-0.5 rounded">
                {reserva.nodo_origen_slug}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Destino:
              </span>
              <span className="uppercase font-mono text-xs bg-slate-900 px-2 py-0.5 rounded">
                {reserva.nodo_destino_slug}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Horario:
              </span>
              <span>
                {reserva.fecha_servicio} ({reserva.hora_entrega} - {reserva.hora_recoleccion})
              </span>
            </div>
            {reserva.folio_cincho && (
              <div className="flex justify-between items-center pt-1 border-t border-slate-800">
                <span className="text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Folio Cincho:
                </span>
                <span className="font-mono text-emerald-300 font-semibold">
                  {reserva.folio_cincho}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-slate-800 text-base font-bold">
              <span>Total:</span>
              <span className="text-amber-400">${reserva.total_mxn} MXN</span>
            </div>
          </div>

          <div className="bg-amber-400/5 border border-amber-400/20 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-amber-300 flex items-center gap-1">
                <Sparkles className="w-4 h-4" /> Club Viajero Frecuente
              </span>
              <span className="text-slate-400">{sellos}/5 viajes</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((idx) => {
                const isGift = idx === 4;
                const filled = idx < sellos;
                return (
                  <div
                    key={idx}
                    className={`h-10 rounded-xl flex items-center justify-center border text-xs font-bold ${
                      isGift
                        ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                        : filled
                        ? 'border-emerald-400 bg-emerald-400/20 text-emerald-300'
                        : 'border-slate-800 bg-slate-950 text-slate-600'
                    }`}
                  >
                    {isGift ? 'PLUS' : filled ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              Al completar 4 reservas, la 5.ª incluye traslado en terminal sin costo.
            </p>
          </div>

          <a
            href={`https://wa.me/${waNumber}?text=${waMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-5 h-5" />
            Confirmar / Enviar por WhatsApp
          </a>
        </div>
      </div>
    </main>
  );
}
