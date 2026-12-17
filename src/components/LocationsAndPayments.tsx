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
  Users,
  User,
  Backpack,
  Briefcase,
  Ticket,
  Compass,
  Plane,
  Luggage,
  BadgeCheck,
  Award,
  Zap,
} from 'lucide-react';
import { LOCATIONS } from '@/lib/locations';

export default function LocationsAndPayments() {
  const [copied, setCopied] = useState(false);

  const bankName = process.env.NEXT_PUBLIC_BANK_NAME || 'Transferencia SPEI';
  const bankClabe = process.env.NEXT_PUBLIC_BANK_CLABE || '000000000000000000';
  const bankHolder = process.env.NEXT_PUBLIC_BANK_HOLDER || 'Drop & Room';
  const mpLink = process.env.NEXT_PUBLIC_MP_LINK || '';
  const whatsappOps = process.env.NEXT_PUBLIC_WHATSAPP_OPS || '5215621588316';

  const copyClabe = () => {
    navigator.clipboard.writeText(bankClabe);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative max-w-4xl mx-auto px-4 py-12 space-y-12 text-white">
      {/* Íconos decorativos de fondo (estilo flyer / marca de agua) */}
      <div className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <Luggage className="absolute top-16 left-[4%] w-44 h-44 text-amber-400 opacity-[0.045] -rotate-12" />
        <Users className="absolute top-28 right-[5%] w-48 h-48 text-white opacity-[0.04] rotate-6" />
        <Backpack className="absolute top-[36%] left-[8%] w-40 h-40 text-emerald-400 opacity-[0.04] rotate-12" />
        <Plane className="absolute top-[42%] right-[10%] w-44 h-44 text-amber-400 opacity-[0.04] -rotate-45" />
        <User className="absolute bottom-[24%] left-[4%] w-48 h-48 text-white opacity-[0.035] -rotate-6" />
        <Briefcase className="absolute bottom-[18%] right-[6%] w-44 h-44 text-amber-400 opacity-[0.045] rotate-12" />
        <MapPin className="absolute bottom-8 left-[38%] w-52 h-52 text-white opacity-[0.035] -rotate-12" />
        <QrCode className="absolute top-[16%] left-[40%] w-36 h-36 text-white opacity-[0.035] rotate-6" />
      </div>

      {/* Barra de íconos estilo publicidad */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
            className="flex flex-col items-center text-center gap-1.5 rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur px-3 py-4 hover:border-amber-400/40 transition"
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
      <div className="space-y-5">
        <div className="text-center space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Proceso simple y seguro
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            ¿Cómo funciona Drop &amp; Room?
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '01',
              icon: QrCode,
              title: 'Reserva y recibe tu QR',
              desc: 'Elige tu punto y fecha en menos de 1 minuto. Tu boleto digital se genera al instante.',
            },
            {
              step: '02',
              icon: Lock,
              title: 'Sellado en tu presencia',
              desc: 'Aseguramos tus maletas con cinchos QR numerados y candados reutilizables.',
            },
            {
              step: '03',
              icon: Clock,
              title: 'Recoge cuando quieras',
              desc: 'Presenta tu código QR al volver y disfruta CDMX ligero y sin preocupaciones.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur p-5 space-y-3 hover:border-amber-400/40 transition"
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
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Nuestras 3 Ubicaciones</h2>
            <p className="text-sm text-slate-400">
              Puntos estratégicos en CDMX conectados con las principales terminales.
            </p>
          </div>
          <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Operando hoy en CDMX
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {LOCATIONS.map((loc) => (
            <div
              key={loc.id}
              className="group rounded-2xl border border-white/10 bg-gradient-to-b from-slate-900/80 to-slate-950/80 p-5 flex flex-col justify-between gap-4 hover:border-amber-400/40 hover:-translate-y-0.5 transition duration-200"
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
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2.5 px-3 rounded-xl bg-white/5 hover:bg-amber-500 hover:text-slate-950 border border-white/10 text-amber-300 transition"
              >
                Abrir en Google Maps <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/40 h-64 w-full bg-slate-900">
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
      <div className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Métodos de Pago</h2>
          <p className="text-sm text-slate-400">
            Elige cómo pagar tu resguardo de forma rápida y sin complicaciones.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          {/* Efectivo */}
          <div className="rounded-xl bg-slate-950/70 border border-white/10 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Banknote className="w-5 h-5" />
              </div>
              <p className="font-semibold text-white">Efectivo al entregar</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                Paga directamente en el punto al momento de dejar tus maletas. Sin pagos por adelantado.
              </p>
            </div>
            <span className="text-[11px] font-medium text-emerald-400">✓ Sin comisiones</span>
          </div>

          {/* SPEI */}
          <div className="rounded-xl bg-slate-950/70 border border-white/10 p-4 flex flex-col justify-between gap-3">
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
          <div className="rounded-xl bg-slate-950/70 border border-white/10 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <p className="font-semibold text-white">Tarjeta / Link de pago</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ideal para viajeros extranjeros. Paga con débito o crédito vía Mercado Pago.
              </p>
            </div>
            {mpLink && !mpLink.includes('tu-link') ? (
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
                  'Hola, quiero un link de pago con tarjeta para mi reserva.'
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
