'use client';

import { useState } from 'react';
import {
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Banknote,
  Landmark,
  CreditCard,
  QrCode,
  ShieldCheck,
  Clock,
  MessageCircle,
  Lock,
  Zap,
  Award,
  Luggage,
  Briefcase,
  Backpack,
  User,
  Users,
  Plane,
  Sparkles,
} from 'lucide-react';
import { LOCATIONS } from '@/lib/locations';

export default function LocationsAndPayments() {
  const [copied, setCopied] = useState(false);

  const bankName = process.env.NEXT_PUBLIC_BANK_NAME || 'Transferencia SPEI';
  const bankClabe = process.env.NEXT_PUBLIC_BANK_CLABE || '000000000000000000';
  const bankHolder = process.env.NEXT_PUBLIC_BANK_HOLDER || 'Drop & Room';
  const mpLink =
    process.env.NEXT_PUBLIC_MP_LINK || 'https://link.mercadopago.com.mx/dropandroom';
  const whatsappOps = process.env.NEXT_PUBLIC_WHATSAPP_OPS || '5215621588316';

  const copyClabe = () => {
    navigator.clipboard.writeText(bankClabe);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative max-w-4xl mx-auto px-4 py-12 space-y-14 text-white">
      {/* Íconos decorativos de fondo (estilo flyer / marca de agua) */}
      <div
        className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <Luggage className="absolute top-16 left-[4%] w-44 h-44 text-amber-400 opacity-[0.15] -rotate-12" />
        <Users className="absolute top-28 right-[5%] w-48 h-48 text-white opacity-[0.12] rotate-6" />
        <Backpack className="absolute top-[36%] left-[8%] w-40 h-40 text-emerald-400 opacity-[0.13] rotate-12" />
        <Plane className="absolute top-[42%] right-[10%] w-44 h-44 text-amber-400 opacity-[0.13] -rotate-45" />
        <User className="absolute bottom-[24%] left-[4%] w-48 h-48 text-white opacity-[0.12] -rotate-6" />
        <Briefcase className="absolute bottom-[18%] right-[6%] w-44 h-44 text-amber-400 opacity-[0.15] rotate-12" />
        <MapPin className="absolute bottom-8 left-[38%] w-52 h-52 text-white opacity-[0.12] -rotate-12" />
        <QrCode className="absolute top-[16%] left-[40%] w-36 h-36 text-white opacity-[0.12] rotate-6" />
      </div>

      {/* Resplandor ambiental sutil para dar profundidad */}
      <div
        className="pointer-events-none select-none absolute inset-x-0 top-24 -z-0 flex justify-center overflow-hidden"
        aria-hidden="true"
      >
        <div className="w-[42rem] h-56 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      {/* Barra de íconos estilo publicidad */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { icon: ShieldCheck, label: 'Garantía $5,000', sub: 'Respaldo total' },
          { icon: Lock, label: 'Cincho foliado', sub: 'Sellado frente a ti' },
          { icon: Zap, label: 'En 30 segundos', sub: 'Sin crear cuenta' },
          { icon: MapPin, label: '3 puntos CDMX', sub: 'Centro y terminales' },
          { icon: MessageCircle, label: 'Soporte real', sub: 'Vía WhatsApp' },
          { icon: Award, label: '5.ª visita gratis', sub: 'Club Viajero' },
        ].map((b) => (
          <div
            key={b.label}
            className="flex flex-col items-center text-center gap-1.5 rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-md px-3 py-4 hover:border-amber-400/40 hover:-translate-y-0.5 transition duration-200"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <b.icon className="w-4 h-4" />
            </div>
            <p className="text-xs font-semibold text-white leading-tight">{b.label}</p>
            <p className="text-[11px] text-slate-400 leading-tight">{b.sub}</p>
          </div>
        ))}
      </div>

      {/* Cómo funciona en 3 pasos */}
      <div className="relative z-10 space-y-5">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Cero fricción para viajeros
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            ¿Cómo funciona Drop &amp; Room?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Genera tu pase QR en segundos y coordina entrega o recolección en nuestro local o terminales.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '01',
              icon: QrCode,
              title: 'Reserva y recibe tu QR',
              desc: 'Elige tu punto y horario en menos de 1 minuto. Tu boleto digital queda listo al instante.',
            },
            {
              step: '02',
              icon: Lock,
              title: 'Sellado frente a ti',
              desc: 'Aseguramos tu equipaje con cincho QR numerado y candados reutilizables a la vista.',
            },
            {
              step: '03',
              icon: Clock,
              title: 'Recoge sin prisas',
              desc: 'Muestra tu código QR al regresar y sigue tu ruta por CDMX ligero y tranquilo.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-md p-5 space-y-3 hover:border-amber-400/40 transition"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-slate-500">
                  {item.step}
                </span>
              </div>
              <h3 className="font-semibold text-base">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Ubicaciones + Mapa */}
      <div className="relative z-10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Nuestras 3 Ubicaciones</h2>
            <p className="text-sm text-slate-400">
              Centro Histórico, San Lázaro (TAPO) y Central del Sur (Taxqueña).
            </p>
          </div>
          <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Atención activa hoy en CDMX
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {LOCATIONS.map((loc) => (
            <div
              key={loc.id}
              className="group rounded-2xl border border-white/10 bg-gradient-to-b from-slate-900/85 to-slate-950/85 backdrop-blur-md p-5 flex flex-col justify-between gap-4 hover:border-amber-400/45 hover:-translate-y-0.5 transition duration-200"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/20">
                    <MapPin className="w-3 h-3" /> {loc.badge}
                  </span>
                </div>
                <h3 className="font-semibold text-base leading-snug group-hover:text-amber-300 transition">
                  {loc.name}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">{loc.address}</p>
              </div>
              <a
                href={loc.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2.5 px-3 rounded-xl bg-white/5 hover:bg-amber-400 hover:text-slate-950 border border-white/10 text-amber-300 transition"
              >
                Abrir en Google Maps <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50 h-64 w-full bg-slate-900">
          <iframe
            title="Mapa Drop & Room CDMX"
            src="https://maps.google.com/maps?q=Centro%20Historico%20CDMX&t=&z=12&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Métodos de Pago */}
      <div className="relative z-10 rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md p-6 space-y-5 shadow-xl shadow-black/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Métodos de Pago</h2>
            <p className="text-sm text-slate-400">
              Paga como prefieras: en efectivo al entregar, por SPEI o con tarjeta.
            </p>
          </div>
          <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-3 py-1 rounded-full self-start sm:self-auto">
            Confirmación rápida por QR / WhatsApp
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          {/* Efectivo */}
          <div className="rounded-xl bg-slate-950/75 border border-white/10 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Banknote className="w-5 h-5" />
              </div>
              <p className="font-semibold text-white">Efectivo al entregar</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                Paga directo al entregar tu equipaje en el punto o terminal. Sin cargos extra.
              </p>
            </div>
            <span className="text-[11px] font-medium text-emerald-400">
              ✓ Sin comisiones
            </span>
          </div>

          {/* SPEI */}
          <div className="rounded-xl bg-slate-950/75 border border-white/10 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Landmark className="w-5 h-5" />
              </div>
              <p className="font-semibold text-white">Transferencia SPEI</p>
              <p className="text-xs text-slate-300">
                {bankName} · {bankHolder}
              </p>
              <p className="font-mono text-[11px] text-slate-400 bg-slate-900 px-2 py-1.5 rounded border border-white/5 break-all">
                {bankClabe}
              </p>
            </div>
            <button
              type="button"
              onClick={copyClabe}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> ¡CLABE copiada!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copiar CLABE
                </>
              )}
            </button>
          </div>

          {/* Tarjeta */}
          <div className="rounded-xl bg-slate-950/75 border border-white/10 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <p className="font-semibold text-white">Tarjeta / Link de pago</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ideal para viajeros. Paga con débito o crédito de forma segura vía Mercado Pago.
              </p>
            </div>
            {mpLink ? (
              <a
                href={mpLink}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition"
              >
                Pagar con tarjeta
              </a>
            ) : (
              <a
                href={`https://wa.me/${whatsappOps}?text=${encodeURIComponent(
                  'Hola, quiero un link de pago con tarjeta para mi reserva en Drop & Room.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Pedir link por WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Botón flotante de WhatsApp */}
      <a
        href={`https://wa.me/${whatsappOps}?text=${encodeURIComponent(
          'Hola, tengo una duda sobre el resguardo de equipaje en Drop & Room.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm px-4 py-3 rounded-full shadow-xl shadow-emerald-500/25 hover:scale-105 transition"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">¿Dudas? WhatsApp</span>
      </a>
    </section>
  );
}
