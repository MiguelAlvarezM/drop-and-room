'use client';
import WhyAndFaq from '@/components/WhyAndFaq';
import LocationsAndPayments from '@/components/LocationsAndPayments';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ShieldCheck, MapPin, Luggage, Sparkles, ArrowRight, Globe } from 'lucide-react';

const TARIFA_BASE_MALETA = 90;

const NODOS = [
  { slug: 'centro', es: 'Local Centro Histórico (Gratis)', en: 'Downtown Vault (Free)', extra: 0 },
  { slug: 'tapo', es: 'Central TAPO / San Lázaro (+$90)', en: 'TAPO Bus Terminal (+$90)', extra: 90 },
  { slug: 'taxquena', es: 'Central del Sur / Taxqueña (+$90)', en: 'Taxqueña South Terminal (+$90)', extra: 90 },
  { slug: 'hotel', es: 'Hotel / Airbnb Zona Centro-Reforma (+$120)', en: 'Hotel / Airbnb Downtown-Reforma (+$120)', extra: 120 },
];

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [loading, setLoading] = useState(false);

  const [tamanos, setTamanos] = useState({
    mochila: 0,
    cabina: 1,
    mediana: 0,
    grande: 0,
  });
  const maletas = tamanos.mochila + tamanos.cabina + tamanos.mediana + tamanos.grande;
  const [fecha, setFecha] = useState(() => new Date().toISOString().split('T')[0]);
  const [horaEntrega, setHoraEntrega] = useState('10:00');
  const [horaRecoleccion, setHoraRecoleccion] = useState('18:00');
  const [origen, setOrigen] = useState('centro');
  const [destino, setDestino] = useState('centro');
  const [nombre, setNombre] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  const [tienePremio, setTienePremio] = useState(false);

  useEffect(() => {
    const cleanPhone = whatsapp.replace(/\D/g, '');
    if (cleanPhone.length >= 10) {
      const checkLoyalty = async () => {
        const { data } = await supabase
          .from('clientes')
          .select('reservas_completadas, recompensa_disponible')
          .eq('whatsapp', cleanPhone)
          .single();

        if (data) {
          setTienePremio(data.recompensa_disponible);
        } else {
          setTienePremio(false);
        }
      };
      checkLoyalty();
    } else {
      setTienePremio(false);
    }
  }, [whatsapp]);

  const costoOrigen = NODOS.find((n) => n.slug === origen)?.extra || 0;
  const costoDestino = NODOS.find((n) => n.slug === destino)?.extra || 0;
  const subtotalBase =
    tamanos.mochila * 60 +
    tamanos.cabina * 90 +
    tamanos.mediana * 110 +
    tamanos.grande * 130;
  const subtotalTraslados = costoOrigen + costoDestino;

  const descuentoPremio = tienePremio && subtotalTraslados > 0 ? Math.min(subtotalTraslados, 90) : 0;
  const total = subtotalBase + subtotalTraslados - descuentoPremio;

  const handleReservar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const cleanPhone = whatsapp.replace(/\D/g, '');
    const codigoCorto = `DR-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      await supabase.from('clientes').upsert(
        {
          whatsapp: cleanPhone,
          nombre: nombre,
          recompensa_disponible: descuentoPremio > 0 ? false : tienePremio,
        },
        { onConflict: 'whatsapp' }
      );

      const { error } = await supabase.from('reservas').insert({
        codigo_corto: codigoCorto,
        cliente_nombre: nombre,
        cliente_whatsapp: cleanPhone,
        cantidad_maletas: maletas,
        fecha_servicio: fecha,
        hora_entrega: horaEntrega,
        hora_recoleccion: horaRecoleccion,
        nodo_origen_slug: origen,
        nodo_destino_slug: destino,
        total_mxn: total,
        es_recompensa_aplicada: descuentoPremio > 0,
      });

      if (error) throw error;

      router.push(`/ticket/${codigoCorto}`);
    } catch (err) {
      console.error(err);
      alert('Error al generar la reserva. Revisa tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4 flex justify-between items-center max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <Luggage className="text-amber-400 w-7 h-7" />
          <span className="font-bold text-xl tracking-tight">
            Drop <span className="text-amber-400">&</span> Room
          </span>
        </div>
        <button
          onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
          className="flex items-center gap-1.5 text-xs bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-full hover:border-amber-400 transition"
        >
          <Globe className="w-3.5 h-3.5 text-amber-400" />
          {lang === 'es' ? 'EN / English' : 'ES / Español'}
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10 grid md:grid-cols-2 gap-10 items-start">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 bg-amber-400/10 text-amber-300 border border-amber-400/30 px-3 py-1 rounded-full text-xs font-medium">
            <ShieldCheck className="w-4 h-4" />
            {lang === 'es'
              ? 'Resguardo con cincho foliado y garantía de $5,000 MXN'
              : 'Numbered security seals & $5,000 MXN protection'}
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            {lang === 'es'
              ? 'Suelta tus maletas. Recorre CDMX libre.'
              : 'Drop your bags. Room Mexico City freely.'}
          </h1>

          <p className="text-slate-400 text-lg">
            {lang === 'es'
              ? 'Bóveda en el Centro Histórico + recolección y entrega directa en Central TAPO y Taxqueña.'
              : 'Secure Downtown vault + direct pickup & dropoff at TAPO and Taxqueña bus terminals.'}
          </p>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-semibold">
              <Sparkles className="w-5 h-5" />
              <span>
                {lang === 'es' ? 'Club Viajero Frecuente' : 'Frequent Traveler Club'}
              </span>
            </div>
            <p className="text-sm text-slate-300">
              {lang === 'es'
                ? 'Acumula 4 reservas con tu WhatsApp y en tu 5.ª visita obtén recolección o entrega en terminal SIN COSTO.'
                : 'Complete 4 bookings with your WhatsApp and get FREE terminal pickup or dropoff on your 5th trip.'}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleReservar}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5"
        >
          <h2 className="text-xl font-bold">
            {lang === 'es' ? 'Cotiza y Reserva en 30 seg' : 'Quote & Book in 30 sec'}
          </h2>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {lang === 'es' ? 'Maletas / Bultos' : 'Bags / Suitcases'}
              </label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { key: 'mochila' as const, labelEs: 'Mochila (5–8 kg)', labelEn: 'Backpack (5–8 kg)', price: 60 },
                  { key: 'cabina' as const, labelEs: 'Cabina (8–15 kg)', labelEn: 'Carry-on (8–15 kg)', price: 90 },
                  { key: 'mediana' as const, labelEs: 'Mediana (16–25 kg)', labelEn: 'Medium (16–25 kg)', price: 110 },
                  { key: 'grande' as const, labelEs: 'Grande (+25 kg)', labelEn: 'Large (+25 kg)', price: 130 },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-700"
                  >
                    <div>
                      <p className="text-xs font-medium text-white">
                        {lang === 'es' ? item.labelEs : item.labelEn}
                      </p>
                      <p className="text-[11px] text-amber-400">${item.price} MXN</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setTamanos((prev) => ({
                            ...prev,
                            [item.key]: Math.max(0, prev[item.key] - 1),
                          }))
                        }
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm"
                      >
                        −
                      </button>
                      <span className="w-4 text-center text-sm font-semibold text-white">
                        {tamanos[item.key]}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setTamanos((prev) => ({
                            ...prev,
                            [item.key]: prev[item.key] + 1,
                          }))
                        }
                        className="w-7 h-7 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {lang === 'es' ? 'Fecha' : 'Date'}
              </label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {lang === 'es' ? '¿Dónde recibimos tu equipaje?' : 'Drop-off Location'}
              </label>
              <select
                value={origen}
                onChange={(e) => setOrigen(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                {NODOS.map((n) => (
                  <option key={n.slug} value={n.slug}>
                    {lang === 'es' ? n.es : n.en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                {lang === 'es' ? '¿Dónde te lo devolvemos?' : 'Pick-up Location'}
              </label>
              <select
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                {NODOS.map((n) => (
                  <option key={n.slug} value={n.slug}>
                    {lang === 'es' ? n.es : n.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {lang === 'es' ? 'Hora de entrega' : 'Drop-off time'}
              </label>
              <input
                type="time"
                value={horaEntrega}
                onChange={(e) => setHoraEntrega(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {lang === 'es' ? 'Hora de devolución' : 'Pick-up time'}
              </label>
              <input
                type="time"
                value={horaRecoleccion}
                onChange={(e) => setHoraRecoleccion(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {lang === 'es' ? 'Tu Nombre' : 'Your Name'}
              </label>
              <input
                type="text"
                placeholder="Ej. Carlos Ruiz"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                WhatsApp (10 dígitos)
              </label>
              <input
                type="tel"
                placeholder="5512345678"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                required
              />
            </div>
          </div>

          {tienePremio && (
            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs p-3 rounded-lg flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'es'
                  ? '¡5.ª Reserva desbloqueada! Tienes hasta $90 MXN gratis en traslado de terminal.'
                  : '5th Booking unlocked! You get up to $90 MXN off terminal pickup/dropoff.'}
              </span>
            </div>
          )}

          <div className="border-t border-slate-800 pt-4 flex justify-between items-end">
            <div>
              <p className="text-xs text-slate-400">
                {lang === 'es' ? 'Total estimado' : 'Estimated total'}
              </p>
              {descuentoPremio > 0 && (
                <p className="text-xs text-emerald-400 line-through">
                  ${subtotalBase + subtotalTraslados} MXN
                </p>
              )}
              <p className="text-3xl font-extrabold text-amber-400">${total} MXN</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition disabled:opacity-50"
            >
              {loading
                ? '...'
                : lang === 'es'
                ? 'Generar Pase QR'
                : 'Get QR Pass'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
          <LocationsAndPayments />
      <WhyAndFaq />n    </main>
  );
}
