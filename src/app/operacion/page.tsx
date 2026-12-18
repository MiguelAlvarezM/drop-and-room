'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Reserva {
  id: string;
  folio?: string | null;
  nombre?: string | null;
  whatsapp?: string | null;
  cantidad_maletas?: number | null;
  total_mxn?: number | null;
  origen?: string | null;
  destino?: string | null;
  fecha?: string | null;
  hora_entrada?: string | null;
  hora_salida?: string | null;
  estatus_operativo?: string | null;
  hora_entrada_real?: string | null;
  hora_salida_real?: string | null;
  camara_ref?: string | null;
  foto_bodega_url?: string | null;
  foto_entrega_url?: string | null;
  monto_cobrado_mxn?: number | null;
  created_at?: string | null;
}

const ESTADOS = [
  { id: 'reservado', label: 'Reservado' },
  { id: 'en_traslado', label: 'En traslado / recolección' },
  { id: 'en_bodega', label: 'En bodega (sellado)' },
  { id: 'en_entrega', label: 'En ruta de entrega' },
  { id: 'entregado', label: 'Entregado' },
];

const CAMARAS = [
  'CAM-CENTRO-01',
  'CAM-TAPO-01',
  'CAM-TAX-01',
  'MOVIL-PLUS-01',
];

function cleanPhone(phone?: string | null): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function shortFolio(r: Reserva): string {
  if (r.folio && r.folio.trim()) return r.folio.trim();
  return `DR-${r.id.slice(0, 6).toUpperCase()}`;
}

export default function OperacionPage() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Campos operativos de la reserva seleccionada
  const [estatus, setEstatus] = useState<string>('en_bodega');
  const [camara, setCamara] = useState<string>('CAM-CENTRO-01');
  const [cobro, setCobro] = useState<string>('');
  const [fotoUrl, setFotoUrl] = useState<string>('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Etiqueta 50x30mm
  const [piezaActual, setPiezaActual] = useState<number>(1);
  const [labelModal, setLabelModal] = useState(false);

  // Cámara del navegador para leer QR si está disponible
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const loadReservas = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reservas')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      setReservas(data as Reserva[]);
      if (!selectedId && data.length > 0) {
        selectReserva(data[0] as Reserva);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReservas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectReserva = (r: Reserva) => {
    setSelectedId(r.id);
    setEstatus(r.estatus_operativo || 'reservado');
    setCamara(r.camara_ref || 'CAM-CENTRO-01');
    setCobro(
      r.monto_cobrado_mxn !== undefined && r.monto_cobrado_mxn !== null
        ? String(r.monto_cobrado_mxn)
        : r.total_mxn !== undefined && r.total_mxn !== null
        ? String(r.total_mxn)
        : ''
    );
    setFotoUrl(r.foto_entrega_url || r.foto_bodega_url || '');
    setPiezaActual(1);
    setMsg(null);
  };

  const selected = useMemo(
    () => reservas.find((r) => r.id === selectedId) || null,
    [reservas, selectedId]
  );

  // Conteo de visitas completadas ('entregado') por WhatsApp
  const visitasPorWhatsapp = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of reservas) {
      const phoneKey = (r.whatsapp || '').replace(/\D/g, '').slice(-10);
      if (!phoneKey) continue;
      if (r.estatus_operativo === 'entregado') {
        map.set(phoneKey, (map.get(phoneKey) || 0) + 1);
      }
    }
    return map;
  }, [reservas]);

  const visitasCliente = useMemo(() => {
    if (!selected?.whatsapp) return 0;
    const key = selected.whatsapp.replace(/\D/g, '').slice(-10);
    return visitasPorWhatsapp.get(key) || 0;
  }, [selected, visitasPorWhatsapp]);

  const handleSearchMatch = (raw: string) => {
    const clean = raw.trim().toLowerCase();
    if (!clean) return;
    // Soporta URL con ?folio=... o texto directo
    const folioMatch = clean.match(/folio=([^&]+)/);
    const target = folioMatch ? decodeURIComponent(folioMatch[1]) : clean;

    const found = reservas.find(
      (r) =>
        r.id.toLowerCase() === target ||
        r.id.toLowerCase().startsWith(target) ||
        shortFolio(r).toLowerCase() === target ||
        (r.nombre || '').toLowerCase().includes(target) ||
        (r.whatsapp || '').includes(target)
    );

    if (found) {
      selectReserva(found);
      setMsg(`Reserva encontrada: ${shortFolio(found)} (${found.nombre || 'Cliente'})`);
    }
  };

  // Escáner QR por cámara del dispositivo (BarcodeDetector)
  useEffect(() => {
    if (!scanning) return;
    let active = true;
    let rafId = 0;
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        // @ts-expect-error BarcodeDetector experimental en navegadores modernos
        const Detector = typeof window !== 'undefined' ? window.BarcodeDetector : null;
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (!videoRef.current || !active) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        if (!Detector) {
          setMsg('Tu navegador no soporta lector QR automático: usa lector USB/Bluetooth o escribe el folio.');
          return;
        }

        const detector = new Detector({ formats: ['qr_code'] });
        const tick = async () => {
          if (!active || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes && codes.length > 0 && codes[0].rawValue) {
              setQuery(codes[0].rawValue);
              handleSearchMatch(codes[0].rawValue);
              setScanning(false);
              return;
            }
          } catch {
            // ignorar frame vacío
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        setMsg('No se pudo abrir la cámara. Verifica permisos o usa el buscador de folio.');
        setScanning(false);
      }
    };

    startCamera();

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanning]);

  const handlePhotoUpload = async (file: File) => {
    if (!selected) return;
    setUploadingPhoto(true);
    setMsg(null);
    const ext = file.name.split('.').pop() || 'jpg';
    const filePath = `${selected.id}/${estatus}-${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from('evidencias-equipaje')
      .upload(filePath, file, { upsert: true });

    if (error) {
      setMsg(`Error al subir foto: ${error.message}`);
      setUploadingPhoto(false);
      return;
    }

    const { data: pub } = supabase.storage
      .from('evidencias-equipaje')
      .getPublicUrl(filePath);

    setFotoUrl(pub.publicUrl);
    setUploadingPhoto(false);
    setMsg('Foto subida correctamente. Guarda el estatus para fijarla.');
  };

  const handleSaveOperacion = async (overrideEstatus?: string) => {
    if (!selected) return;
    setSaving(true);
    setMsg(null);

    const nextStatus = overrideEstatus || estatus;
    const nowIso = new Date().toISOString();

    const updates: Record<string, unknown> = {
      folio: shortFolio(selected),
      estatus_operativo: nextStatus,
      camara_ref: camara,
      monto_cobrado_mxn: cobro ? Number(cobro) : selected.total_mxn ?? 0,
    };

    if (
      (nextStatus === 'en_bodega' || nextStatus === 'en_traslado') &&
      !selected.hora_entrada_real
    ) {
      updates.hora_entrada_real = nowIso;
    }

    if (nextStatus === 'entregado') {
      updates.hora_salida_real = nowIso;
      if (!selected.hora_entrada_real) {
        updates.hora_entrada_real = nowIso;
      }
      if (fotoUrl) {
        updates.foto_entrega_url = fotoUrl;
      }
    } else if (fotoUrl) {
      updates.foto_bodega_url = fotoUrl;
    }

    const { error } = await supabase
      .from('reservas')
      .update(updates)
      .eq('id', selected.id);

    setSaving(false);
    if (error) {
      setMsg(`No se pudo guardar: ${error.message}`);
      return;
    }

    setEstatus(nextStatus);
    setMsg(`Guardado: estatus actualizado a "${ESTADOS.find((e) => e.id === nextStatus)?.label || nextStatus}".`);
    await loadReservas();
  };

  const buildWhatsappLink = (): string | null => {
    if (!selected) return null;
    const phone = cleanPhone(selected.whatsapp);
    if (!phone) return null;

    const folio = shortFolio(selected);
    const nombre = selected.nombre || 'viajero/a';
    const estadoLabel = ESTADOS.find((e) => e.id === estatus)?.label || estatus;
    const montoFinal = cobro ? Number(cobro) : selected.total_mxn ?? 0;
    const horaEntradaFmt = selected.hora_entrada_real
      ? new Date(selected.hora_entrada_real).toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : selected.hora_entrada || 'Por confirmar';
    const horaSalidaFmt = selected.hora_salida_real
      ? new Date(selected.hora_salida_real).toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : selected.hora_salida || 'Por confirmar';

    const visitasMostradas =
      estatus === 'entregado' ? Math.min(5, visitasCliente + 1) : visitasCliente;

    let texto = '';
    if (estatus === 'entregado') {
      texto =
        `¡Hola ${nombre}! Gracias por confiar en *Drop & Room*.\n\n` +
        `✅ *Entrega completada* — Folio: *${folio}*\n` +
        `📍 Punto: ${selected.origen || 'CDMX'}\n` +
        `🕒 Entrada: ${horaEntradaFmt} | Salida: ${horaSalidaFmt}\n` +
        `💳 Monto cobrado: *$${montoFinal} MXN*\n` +
        `🎁 Club Viajero: *${visitasMostradas}/5* visitas hacia tu 5.ª visita gratis.\n` +
        (fotoUrl ? `📸 Foto de entrega: ${fotoUrl}\n` : '') +
        `\n¡Esperamos verte de nuevo muy pronto en tu próximo viaje!`;
    } else {
      texto =
        `¡Hola ${nombre}! Te actualizamos el estado de tu equipaje en *Drop & Room*.\n\n` +
        `📦 Estado actual: *${estadoLabel}* — Folio: *${folio}*\n` +
        `📍 Ubicación / Punto: ${selected.origen || 'CDMX'}\n` +
        `🕒 Hora de registro: ${horaEntradaFmt} (Salida estimada: ${horaSalidaFmt})\n` +
        `🧳 Piezas: ${selected.cantidad_maletas || 1}\n` +
        (fotoUrl ? `📸 Evidencia fotográfica: ${fotoUrl}\n` : '') +
        `\nCualquier duda o cambio de horario escríbenos por aquí.`;
    }

    return `https://wa.me/${phone}?text=${encodeURIComponent(texto)}`;
  };

  const filteredReservas = useMemo(() => {
    return reservas.filter((r) => {
      const matchesStatus =
        filtroEstado === 'todos' || (r.estatus_operativo || 'reservado') === filtroEstado;
      const q = query.trim().toLowerCase();
      if (!q) return matchesStatus;
      const matchesQuery =
        r.id.toLowerCase().includes(q) ||
        shortFolio(r).toLowerCase().includes(q) ||
        (r.nombre || '').toLowerCase().includes(q) ||
        (r.whatsapp || '').toLowerCase().includes(q) ||
        (r.origen || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reservas, filtroEstado, query]);

  const waLink = buildWhatsappLink();
  const totalPiezas = Math.max(1, selected?.cantidad_maletas || 1);
  const qrPayload = selected
    ? `https://drop-and-room.vercel.app/operacion?folio=${encodeURIComponent(shortFolio(selected))}`
    : '';
  const qrImgUrl = selected
    ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrPayload)}`
    : '';

  return (
    <main className="min-h-screen bg-slate-950 text-white px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full mb-2">
              PANEL INTERNO · DROP & ROOM
            </span>
            <h1 className="text-2xl md:text-3xl font-bold">
              Operación, Estatus en Tiempo Real y Escáner QR
            </h1>
            <p className="text-sm text-slate-400">
              Registra entrada/salida, cámara, fotos, cobro, visitas de cliente frecuente y mensajes de WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={loadReservas}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium border border-slate-700 self-start md:self-auto"
          >
            ↻ Actualizar lista
          </button>
        </div>

        {/* Buscador / Lector QR */}
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                handleSearchMatch(e.target.value);
              }}
              placeholder="Escanea QR con lector o escribe folio (DR-...), nombre o WhatsApp..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setScanning((s) => !s)}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm"
            >
              {scanning ? 'Detener cámara QR' : '📷 Escanear QR con cámara'}
            </button>
          </div>

          {scanning && (
            <div className="rounded-xl overflow-hidden border border-amber-400/40 bg-black max-w-sm">
              <video ref={videoRef} className="w-full h-56 object-cover" playsInline muted />
            </div>
          )}

          {msg && (
            <p className="text-xs md:text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-2.5">
              {msg}
            </p>
          )}
        </div>

        {/* Grid principal: Tablero de estatus (izquierda) + Control de reserva (derecha) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Tablero de estatus */}
          <div className="lg:col-span-5 rounded-2xl bg-slate-900/70 border border-slate-800 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">Estatus de reservas ({filteredReservas.length})</h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFiltroEstado('todos')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                  filtroEstado === 'todos'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Todos
              </button>
              {ESTADOS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setFiltroEstado(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                    filtroEstado === st.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {loading ? (
                <p className="text-sm text-slate-400 py-6 text-center">Cargando reservas...</p>
              ) : filteredReservas.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">Sin reservas en este filtro.</p>
              ) : (
                filteredReservas.map((r) => {
                  const active = r.id === selectedId;
                  const stLabel =
                    ESTADOS.find((e) => e.id === (r.estatus_operativo || 'reservado'))?.label ||
                    r.estatus_operativo ||
                    'Reservado';
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => selectReserva(r)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                        active
                          ? 'bg-slate-800 border-amber-400'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-400">{shortFolio(r)}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
                          {stLabel}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white mt-1">
                        {r.nombre || 'Sin nombre'} · {r.cantidad_maletas || 1} pza(s)
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {r.origen || 'CDMX'} · ${r.monto_cobrado_mxn ?? r.total_mxn ?? 0} MXN
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Detalle y acción de la reserva seleccionada */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-5">
            {!selected ? (
              <p className="text-sm text-slate-400 py-12 text-center">
                Selecciona una reserva o escanea un QR para operar.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <p className="text-xs font-bold text-amber-400">{shortFolio(selected)}</p>
                    <h2 className="text-xl font-bold text-white">
                      {selected.nombre || 'Cliente'} ({selected.whatsapp || 'Sin WhatsApp'})
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Piezas: {selected.cantidad_maletas || 1} · Punto: {selected.origen || 'CDMX'} →{' '}
                      {selected.destino || selected.origen || 'CDMX'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Club Viajero: {visitasCliente}/5 visitas
                    </span>
                    {visitasCliente >= 4 && (
                      <p className="text-[11px] text-amber-300 mt-1">
                        🎉 ¡Aplica beneficio de 5.ª visita!
                      </p>
                    )}
                  </div>
                </div>

                {/* Horarios y cámara */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
                  <div>
                    <p className="text-slate-400">Entrada real</p>
                    <p className="text-white font-semibold mt-0.5">
                      {selected.hora_entrada_real
                        ? new Date(selected.hora_entrada_real).toLocaleString('es-MX')
                        : `Prog: ${selected.hora_entrada || '—'}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Salida real</p>
                    <p className="text-white font-semibold mt-0.5">
                      {selected.hora_salida_real
                        ? new Date(selected.hora_salida_real).toLocaleString('es-MX')
                        : `Prog: ${selected.hora_salida || '—'}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Cámara vinculada</p>
                    <p className="text-amber-300 font-semibold mt-0.5">
                      {selected.camara_ref || camara}
                    </p>
                  </div>
                </div>

                {/* Controles operativos */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Estatus operativo</label>
                    <select
                      value={estatus}
                      onChange={(e) => setEstatus(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    >
                      {ESTADOS.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Cámara de registro</label>
                    <select
                      value={camara}
                      onChange={(e) => setCamara(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    >
                      {CAMARAS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Monto cobrado (MXN)</label>
                    <input
                      type="number"
                      value={cobro}
                      onChange={(e) => setCobro(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>

                {/* Evidencia fotográfica */}
                <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-medium text-slate-300">
                      Foto de evidencia (cincho en bodega o entrega)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      disabled={uploadingPhoto}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handlePhotoUpload(f);
                      }}
                      className="text-xs text-slate-300"
                    />
                  </div>
                  {uploadingPhoto && (
                    <p className="text-xs text-amber-300">Subiendo fotografía...</p>
                  )}
                  {fotoUrl && (
                    <div className="pt-2 flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fotoUrl}
                        alt="Evidencia equipaje"
                        className="w-24 h-24 object-cover rounded-lg border border-slate-700"
                      />
                      <span className="text-xs text-emerald-300 break-all">{fotoUrl}</span>
                    </div>
                  )}
                </div>

                {/* Botones rápidos de Entrada / Salida + Guardar + Etiqueta + WhatsApp */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveOperacion('en_bodega')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
                  >
                    ✓ Marcar Entrada / En Bodega
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveOperacion('entregado')}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm"
                  >
                    ✓ Marcar Salida / Entregado
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveOperacion()}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm border border-slate-700"
                  >
                    Guardar cambios
                  </button>
                  <button
                    type="button"
                    onClick={() => setLabelModal(true)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium text-sm border border-amber-400/30"
                  >
                    🖨️ Etiqueta 50×30 mm
                  </button>
                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-green-500 hover:bg-green-400 text-slate-950 font-semibold text-sm"
                    >
                      💬 Enviar WhatsApp al cliente
                    </a>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal de etiqueta térmica 50x30 mm */}
      {labelModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-white">Etiqueta térmica (50 × 30 mm)</h3>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-300">Pieza:</label>
              <input
                type="number"
                min={1}
                max={totalPiezas}
                value={piezaActual}
                onChange={(e) => setPiezaActual(Math.max(1, Number(e.target.value)))}
                className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-sm text-white"
              />
              <span className="text-xs text-slate-400">de {totalPiezas}</span>
            </div>

            {/* Vista previa de etiqueta */}
            <div className="bg-white text-black rounded-lg p-3 flex items-center justify-between gap-2">
              <div className="space-y-0.5 text-left">
                <p className="text-xs font-extrabold tracking-tight">DROP & ROOM</p>
                <p className="text-sm font-black">{shortFolio(selected)}</p>
                <p className="text-[10px] font-semibold truncate max-w-[140px]">
                  {selected.nombre || 'Cliente'} · {(selected.whatsapp || '').slice(-4)}
                </p>
                <p className="text-[10px]">
                  {selected.origen || 'CDMX'} · Pza {piezaActual}/{totalPiezas}
                </p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrImgUrl} alt="QR Etiqueta" className="w-16 h-16 shrink-0" />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm"
              >
                Imprimir
              </button>
              <button
                type="button"
                onClick={() => setLabelModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
