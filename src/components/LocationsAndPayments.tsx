'use client';

import { useState, useEffect } from 'react';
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

const COPY = {
  es: {
    badges: [
      { label: 'Sellado visible', sub: 'Cuidamos tu carga' },
      { label: 'Cincho foliado', sub: 'Sellado frente a ti' },
      { label: 'En 30 segundos', sub: 'Sin crear cuenta' },
      { label: '3 puntos CDMX', sub: 'Centro y terminales' },
      { label: 'Soporte real', sub: 'Vía WhatsApp' },
      { label: '5.ª visita gratis', sub: 'Club Viajero' },
    ],
    howPill: 'Cero fricción para viajeros',
    howTitle: '¿Cómo funciona Drop & Room?',
    howSub:
      'Genera tu pase QR en segundos y coordina entrega o recolección en nuestro local o terminales.',
    steps: [
      {
        step: '01',
        title: 'Reserva y recibe tu QR',
        desc: 'Elige tu punto y horario en menos de 1 minuto. Tu boleto digital queda listo al instante.',
      },
      {
        step: '02',
        title: 'Sellado frente a ti',
        desc: 'Aseguramos tu equipaje con cincho QR numerado y candados reutilizables a la vista.',
      },
      {
        step: '03',
        title: 'Recoge sin prisas',
        desc: 'Muestra tu código QR al regresar y sigue tu ruta por CDMX ligero y tranquilo.',
      },
    ],
    locTitle: 'Nuestras 3 Ubicaciones',
    locSub: 'Centro Histórico, San Lázaro (TAPO) y Central del Sur (Taxqueña).',
    locStatus: 'Atención activa hoy en CDMX',
    openMaps: 'Abrir en Google Maps',
    mapTitle: 'Mapa Drop & Room CDMX',
    payTitle: 'Métodos de Pago',
    paySub: 'Paga como prefieras: en efectivo al entregar, por SPEI o con tarjeta.',
    payBadge: 'Confirmación rápida por QR / WhatsApp',
    cashTitle: 'Efectivo al entregar',
    cashDesc: 'Paga directo al entregar tu equipaje en el punto o terminal. Sin cargos extra.',
    cashFee: '✓ Sin comisiones',
    speiTitle: 'Transferencia SPEI',
    copyClabe: 'Copiar CLABE',
    copiedClabe: '¡CLABE copiada!',
    cardTitle: 'Tarjeta / Link de pago',
    cardDesc: 'Ideal para viajeros. Paga con débito o crédito de forma segura vía Mercado Pago.',
    payCard: 'Pagar con tarjeta',
    askLink: 'Pedir link por WhatsApp',
    waAskLinkMsg: 'Hola, quiero un link de pago con tarjeta para mi reserva en Drop & Room.',
    waFloatMsg: 'Hola, tengo una duda sobre el resguardo de equipaje en Drop & Room.',
    waFloatLabel: '¿Dudas? WhatsApp',
  },
  en: {
    badges: [
      { label: 'Visible sealing', sub: 'Careful handling' },
      { label: 'Numbered seal', sub: 'Locked in front of you' },
      { label: 'In 30 seconds', sub: 'No account needed' },
      { label: '3 CDMX spots', sub: 'Centro & bus terminals' },
      { label: 'Real support', sub: 'Via WhatsApp' },
      { label: '5th visit free', sub: 'Frequent Traveler' },
    ],
    howPill: 'Zero friction for travelers',
    howTitle: 'How Drop & Room works',
    howSub:
      'Generate your QR pass in seconds and coordinate drop-off or pickup at our hub or terminals.',
    steps: [
      {
        step: '01',
        title: 'Book & get your QR pass',
        desc: 'Pick your location and time in under 1 minute. Your digital pass is ready right away.',
      },
      {
        step: '02',
        title: 'Sealed right in front of you',
        desc: 'We secure your bags with numbered QR zip ties and reusable locks before your eyes.',
      },
      {
        step: '03',
        title: 'Pick up at your pace',
        desc: 'Show your QR code when you return and explore CDMX hands-free and stress-free.',
      },
    ],
    locTitle: 'Our 3 CDMX Locations',
    locSub: 'Historic Center (Centro), San Lázaro (TAPO) and South Terminal (Taxqueña).',
    locStatus: 'Open today in CDMX',
    openMaps: 'Open in Google Maps',
    mapTitle: 'Drop & Room CDMX Map',
    payTitle: 'Payment Methods',
    paySub: 'Pay your way: cash at drop-off, SPEI transfer, or card.',
    payBadge: 'Fast confirmation via QR / WhatsApp',
    cashTitle: 'Cash at drop-off',
    cashDesc: 'Pay in person when handing over your bags at the hub or terminal. No extra fees.',
    cashFee: '✓ Zero fees',
    speiTitle: 'SPEI Bank Transfer',
    copyClabe: 'Copy CLABE',
    copiedClabe: 'CLABE copied!',
    cardTitle: 'Card / Payment Link',
    cardDesc: 'Great for travelers. Pay securely by debit or credit via Mercado Pago.',
    payCard: 'Pay by card',
    askLink: 'Request link on WhatsApp',
    waAskLinkMsg: 'Hi, I would like a card payment link for my Drop & Room reservation.',
    waFloatMsg: 'Hi, I have a question about luggage storage at Drop & Room.',
    waFloatLabel: 'Questions? WhatsApp',
  },
} as const;

function detectIsEnglish(): boolean {
  if (typeof document === 'undefined') return false;
  const langAttr = (document.documentElement.lang || '').toLowerCase();
  if (langAttr.startsWith('en')) return true;
  const bodyText = document.body?.innerText || '';
  if (
    bodyText.includes('Quote & Book') ||
    bodyText.includes('Drop your bags') ||
    bodyText.includes('ES / Español')
  ) {
    return true;
  }
  return false;
}

export default function LocationsAndPayments() {
  const [copied, setCopied] = useState(false);
  const [isEn, setIsEn] = useState(false);

  useEffect(() => {
    const syncLang = () => setIsEn(detectIsEnglish());
    syncLang();

    const observer = new MutationObserver(syncLang);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang'],
    });
    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    const handleClick = () => setTimeout(syncLang, 40);
    window.addEventListener('click', handleClick);

    return () => {
      observer.disconnect();
      window.removeEventListener('click', handleClick);
    };
  }, []);

  const t = isEn ? COPY.en : COPY.es;

  const bankName = process.env.NEXT_PUBLIC_BANK_NAME || 'Transferencia SPEI';
  const bankClabe = process.env.NEXT_PUBLIC_BANK_CLABE || '000000000000000000';
  const bankHolder = process.env.NEXT_PUBLIC_BANK_HOLDER || 'Drop & Room';
  const mpLink =
    process.env.NEXT_PUBLIC_MP_LINK || 'https://link.mercadopago.com.mx/dropandroom';
  const rawWhatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_OPS || '525621588316').replace(/\D/g, '');
  const whatsappOps = rawWhatsapp.startsWith('521') && rawWhatsapp.length === 13
    ? '52' + rawWhatsapp.slice(3)
    : rawWhatsapp;

  const copyClabe = () => {
    navigator.clipboard.writeText(bankClabe);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const badgeIcons = [ShieldCheck, Lock, Zap, MapPin, MessageCircle, Award];
  const stepIcons = [QrCode, Lock, Clock];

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
        {t.badges.map((b, idx) => {
          const IconComponent = badgeIcons[idx] || ShieldCheck;
          return (
            <div
              key={b.label}
              className="flex flex-col items-center text-center gap-1.5 rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-md px-3 py-4 hover:border-amber-400/40 hover:-translate-y-0.5 transition duration-200"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
                <IconComponent className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-white leading-tight">{b.label}</p>
              <p className="text-[11px] text-slate-400 leading-tight">{b.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Cómo funciona en 3 pasos */}
      <div className="relative z-10 space-y-5">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> {t.howPill}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t.howTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">{t.howSub}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {t.steps.map((item, idx) => {
            const StepIcon = stepIcons[idx] || QrCode;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-md p-5 space-y-3 hover:border-amber-400/40 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400">
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-500">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-semibold text-base">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ubicaciones + Mapa */}
      <div className="relative z-10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t.locTitle}</h2>
            <p className="text-sm text-slate-400">{t.locSub}</p>
          </div>
          <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {t.locStatus}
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
                {t.openMaps} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50 h-64 w-full bg-slate-900">
          <iframe
            title={t.mapTitle}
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
            <h2 className="text-2xl font-bold tracking-tight">{t.payTitle}</h2>
            <p className="text-sm text-slate-400">{t.paySub}</p>
          </div>
          <span className="text-xs text-slate-300 bg-white/5 border border-white/10 px-3 py-1 rounded-full self-start sm:self-auto">
            {t.payBadge}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          {/* Efectivo */}
          <div className="rounded-xl bg-slate-950/75 border border-white/10 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Banknote className="w-5 h-5" />
              </div>
              <p className="font-semibold text-white">{t.cashTitle}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{t.cashDesc}</p>
            </div>
            <span className="text-[11px] font-medium text-emerald-400">{t.cashFee}</span>
          </div>

          {/* SPEI */}
          <div className="rounded-xl bg-slate-950/75 border border-white/10 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Landmark className="w-5 h-5" />
              </div>
              <p className="font-semibold text-white">{t.speiTitle}</p>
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
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> {t.copiedClabe}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> {t.copyClabe}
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
              <p className="font-semibold text-white">{t.cardTitle}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{t.cardDesc}</p>
            </div>
            {mpLink ? (
              <a
                href={mpLink}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition"
              >
                {t.payCard}
              </a>
            ) : (
              <a
                href={`https://wa.me/${whatsappOps}?text=${encodeURIComponent(
                  t.waAskLinkMsg
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition"
              >
                <MessageCircle className="w-3.5 h-3.5" /> {t.askLink}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Botón flotante de WhatsApp */}
      <a
        href={`https://wa.me/${whatsappOps}?text=${encodeURIComponent(t.waFloatMsg)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.waFloatLabel}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm px-4 py-3 rounded-full shadow-xl shadow-emerald-500/25 hover:scale-105 transition"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">{t.waFloatLabel}</span>
      </a>
    </section>
  );
}
