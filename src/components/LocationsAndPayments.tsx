'use client';

import { useState } from 'react';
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
    <section className="max-w-3xl mx-auto px-4 py-8 space-y-8 text-white">
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Nuestras 3 Ubicaciones en CDMX</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {LOCATIONS.map((loc) => (
            <div
              key={loc.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 mb-2">
                  {loc.badge}
                </span>
                <h3 className="font-semibold text-sm leading-snug">{loc.name}</h3>
                <p className="text-xs text-slate-400 mt-1">{loc.address}</p>
              </div>
              <a
                href={loc.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center text-xs font-medium py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 transition"
              >
                Abrir en Google Maps ↗
              </a>
            </div>
          ))}
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-800 h-56 w-full">
          <iframe
            title="Mapa Drop & Room CDMX"
            src="https://maps.google.com/maps?q=Centro%20Historico%20CDMX&t=&z=12&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
        <h2 className="text-lg font-bold">Métodos de Pago</h2>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3 space-y-1">
            <p className="font-semibold text-amber-300">💵 Efectivo al entregar</p>
            <p className="text-slate-400">Paga directamente cuando dejes tu equipaje en el local o terminal.</p>
          </div>

          <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3 space-y-2">
            <p className="font-semibold text-amber-300">🏦 Transferencia SPEI</p>
            <p className="text-slate-300">{bankName} · {bankHolder}</p>
            <p className="font-mono text-[11px] text-slate-400 break-all">{bankClabe}</p>
            <button
              type="button"
              onClick={copyClabe}
              className="w-full py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-white font-medium transition"
            >
              {copied ? '¡CLABE copiada!' : 'Copiar CLABE'}
            </button>
          </div>

          <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3 space-y-2">
            <p className="font-semibold text-amber-300">💳 Tarjeta / Link</p>
            <p className="text-slate-400">Ideal para turistas. Paga con tarjeta vía Mercado Pago.</p>
            {mpLink && !mpLink.includes('tu-link') ? (
              <a
                href={mpLink}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium transition"
              >
                Pagar con tarjeta
              </a>
            ) : (
              <a
                href={`https://wa.me/${whatsappOps}?text=${encodeURIComponent('Hola, quiero un link de pago con tarjeta para mi reserva.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition"
              >
                Pedir link por WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
