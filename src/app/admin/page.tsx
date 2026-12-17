'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Html5QrcodeScanner } from 'html5-qrcode';
import {
  Camera,
  CheckCircle,
  PackageCheck,
  Search,
  Shield,
  Upload,
  Lock,
} from 'lucide-react';

interface ReservaRow {
  id: string;
  codigo_corto: string;
  cliente_nombre: string;
  cliente_whatsapp: string;
  cantidad_maletas: number;
  fecha_servicio: string;
  hora_entrega: string;
  nodo_origen_slug: string;
  nodo_destino_slug: string;
  total_mxn: number;
  estatus: string;
  folio_cincho: string | null;
  foto_maleta_url: string | null;
  operador: string | null;
}

export default function AdminPage() {
  const [authorized, setAuthorized] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const [reservas, setReservas] = useState<ReservaRow[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  const [selected, setSelected] = useState<ReservaRow | null>(null);
  const [folioCincho, setFolioCincho] = useState('');
  const [estatus, setEstatus] = useState('en_boveda');
  const [operador, setOperador] = useState('Angel');
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const fetchReservas = async () => {
    const { data } = await supabase
      .from('reservas')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setReservas(data);
  };

  useEffect(() => {
    if (authorized) {
      fetchReservas();
    }
  }, [authorized]);

  useEffect(() => {
    if (!scannerOpen) {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
      return;
    }

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { fps: 10, qrbox: { width: 220, height: 220 } },
      false
    );
    scannerRef.current = scanner;

    scanner.render(
      (decodedText) => {
        const cleanCode = decodedText.trim().toUpperCase();
        setBusqueda(cleanCode);
        const found = reservas.find((r) => r.codigo_corto === cleanCode);
        if (found) {
          abrirEdicion(found);
        }
        setScannerOpen(false);
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scannerOpen, reservas]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const validPin = process.env.NEXT_PUBLIC_ADMIN_PIN || '2026';
    if (pinInput === validPin) {
      setAuthorized(true);
    } else {
      alert('PIN incorrecto');
    }
  };

  const abrirEdicion = (r: ReservaRow) => {
    setSelected(r);
    setFolioCincho(r.folio_cincho || '');
    setEstatus(r.estatus);
    setOperador(r.operador || 'Angel');
    setFotoFile(null);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);

    try {
      let fotoUrl = selected.foto_maleta_url;

      if (fotoFile) {
        const ext = fotoFile.name.split('.').pop() || 'jpg';
        const filePath = `${selected.codigo_corto}_${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('evidencias')
          .upload(filePath, fotoFile);

        if (uploadErr) throw uploadErr;

        const { data: publicUrlData } = supabase.storage
          .from('evidencias')
          .getPublicUrl(filePath);

        fotoUrl = publicUrlData.publicUrl;
      }

      const { error: updateErr } = await supabase
        .from('reservas')
        .update({
          folio_cincho: folioCincho || null,
          estatus,
          operador,
          foto_maleta_url: fotoUrl,
        })
        .eq('id', selected.id);

      if (updateErr) throw updateErr;

      if (estatus === 'entregado' && selected.estatus !== 'entregado') {
        const { data: cli } = await supabase
          .from('clientes')
          .select('reservas_completadas')
          .eq('whatsapp', selected.cliente_whatsapp)
          .single();

        const nuevoConteo = (cli?.reservas_completadas || 0) + 1;
        const desbloqueaPremio = nuevoConteo % 5 === 4;

        await supabase
          .from('clientes')
          .update({
            reservas_completadas: nuevoConteo,
            recompensa_disponible: desbloqueaPremio ? true : undefined,
            updated_at: new Date().toISOString(),
          })
          .eq('whatsapp', selected.cliente_whatsapp);
      }

      await fetchReservas();
      setSelected(null);
    } catch (err) {
      console.error(err);
      alert('Error al guardar cambios.');
    } finally {
      setSaving(false);
    }
  };

  if (!authorized) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-xs space-y-4 text-center"
        >
          <Lock className="w-8 h-8 text-amber-400 mx-auto" />
          <h1 className="font-bold text-lg">Drop & Roam — Operación</h1>
          <input
            type="password"
            placeholder="PIN de acceso"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-center tracking-widest"
            required
          />
          <button
            type="submit"
            className="w-full bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl"
          >
            Entrar
          </button>
        </form>
      </main>
    );
  }

  const filtradas = reservas.filter(
    (r) =>
      r.codigo_corto.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.cliente_nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      r.cliente_whatsapp.includes(busqueda)
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-400" />
            <h1 className="text-xl font-bold">Panel Operativo Drop & Roam</h1>
          </div>

          <button
            onClick={() => setScannerOpen(!scannerOpen)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-4 py-2 rounded-xl flex items-center gap-2 text-sm"
          >
            <Camera className="w-4 h-4" />
            {scannerOpen ? 'Cerrar Cámara' : 'Escanear QR'}
          </button>
        </div>

        {scannerOpen && (
          <div className="bg-slate-900 border border-amber-400/40 rounded-2xl p-4">
            <div id="qr-reader" className="w-full max-w-sm mx-auto" />
          </div>
        )}

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar por código (DR-1234), nombre o WhatsApp..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        {selected && (
          <form
            onSubmit={handleGuardar}
            className="bg-slate-900 border-2 border-amber-400/60 rounded-2xl p-5 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg text-amber-400">
                Gestionar {selected.codigo_corto} — {selected.cliente_nombre}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Folio Cincho</label>
                <input
                  type="text"
                  placeholder="Ej. CIN-00481"
                  value={folioCincho}
                  onChange={(e) => setFolioCincho(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Estatus</label>
                <select
                  value={estatus}
                  onChange={(e) => setEstatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="programado">Programado</option>
                  <option value="en_boveda">En Bóveda</option>
                  <option value="en_ruta">En Ruta</option>
                  <option value="entregado">Entregado</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Operador</label>
                <select
                  value={operador}
                  onChange={(e) => setOperador(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="Angel">Angel</option>
                  <option value="Lesly">Lesly</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" /> Foto de maleta y cincho
              </label>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => setFotoFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-800 file:text-amber-400"
              />
              {selected.foto_maleta_url && (
                <a
                  href={selected.foto_maleta_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-sky-400 underline mt-1 inline-block"
                >
                  Ver foto actual guardada
                </a>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm"
            >
              <CheckCircle className="w-4 h-4" />
              {saving ? 'Guardando...' : 'Guardar y Actualizar'}
            </button>
          </form>
        )}

        <div className="space-y-3">
          {filtradas.map((r) => (
            <div
              key={r.id}
              onClick={() => abrirEdicion(r)}
              className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3 cursor-pointer transition"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-400">{r.codigo_corto}</span>
                  <span className="font-semibold">{r.cliente_nombre}</span>
                  <span className="text-xs bg-slate-950 px-2 py-0.5 rounded text-slate-300">
                    {r.cantidad_maletas} maleta(s)
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {r.fecha_servicio} · {r.hora_entrega} · {r.nodo_origen_slug.toUpperCase()} →{' '}
                  {r.nodo_destino_slug.toUpperCase()} · WA: {r.cliente_whatsapp}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs uppercase font-semibold px-2.5 py-1 rounded-full bg-slate-950 border border-slate-700">
                  {r.estatus}
                </span>
                <span className="font-bold text-sm text-emerald-400">${r.total_mxn}</span>
                <PackageCheck className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
