'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CONTENT = {
  es: {
    whyAppTag: '¿POR QUÉ USAR LA APP DROP & ROOM?',
    whyAppTitle: 'Tu equipaje seguro, sellado y sin papeles perdidos',
    whyAppDesc:
      'Creamos este pase digital para proteger tu maleta con cincho foliado único ligado a tu nombre y WhatsApp. Evita errores en la entrega, te deja listo en 30 segundos sin crear cuenta y suma sellos automáticos para tu 5.ª visita gratis.',
    whyAppBullets: [
      '🔒 Folio único ligado a tu WhatsApp',
      '⚡ Check-in en 30 seg (sin registro)',
      '🎁 5.ª visita gratis automática',
    ],
    ratesTag: 'TARIFAS TRANSPARENTES',
    ratesTitle: 'Precios claros por tamaño de equipaje',
    ratesSubtitle: 'Tarifa por día completo (todo el día). Sin cargos ocultos ni letras chiquitas.',
    rates: [
      { icon: '🎒', name: 'Mochila / Bolsa', size: 'Hasta 5–8 kg', price: '$60 MXN', note: 'Ideal para día ligero' },
      { icon: '🧳', name: 'Maleta de Cabina', size: '8 a 15 kg', price: '$90 MXN', note: 'Carry-on estándar' },
      { icon: '💼', name: 'Maleta Mediana', size: '16 a 25 kg', price: '$110 MXN', note: 'Equipaje documentado' },
      { icon: '🧳', name: 'Maleta Grande', size: '+25 kg', price: '$130 MXN', note: 'Tamaño XL / especial' },
    ],
    ratesFoot: '¿Necesitas traslado entre puntos o terminales? Pregunta por nuestro Servicio Plus vía WhatsApp.',
    diffTag: 'NUESTRA DIFERENCIA',
    diffTitle: 'Pensado para viajeros reales en CDMX',
    diffSubtitle:
      'Sin trámites largos ni letras chiquitas: guarda tu equipaje o solicita traslado en minutos.',
    appCta: '📲 Descargar / Instalar App',
    appModalTitle: 'App Drop & Room en tu celular',
    appModalDesc:
      'Si aún no tienes un archivo de tienda listo, puedes instalar esta versión web como app en tu pantalla de inicio en segundos:',
    appInstallBtn: 'Instalar ahora en este dispositivo',
    appAndroidTip: 'Android / Chrome: toca el menú ⋮ y elige "Instalar app" o "Agregar a pantalla de inicio".',
    appIosTip: 'iPhone / Safari: toca Compartir (□↑) y luego "Agregar a inicio".',
    appComingSoonNote: 'Próximamente disponible en tiendas móviles.',
    closeBtn: 'Cerrar',
    diffs: [
      {
        icon: '📍',
        title: 'Centro y Terminales',
        desc: 'Puntos estratégicos en Centro Histórico, TAPO (San Lázaro) y Central del Sur (Taxqueña) con indicaciones exactas para llegar sin perderte.',
      },
      {
        icon: '🔒',
        title: 'Cincho foliado frente a ti',
        desc: 'Sellado visible con número de folio único ligado a tu reserva para mayor tranquilidad.',
      },
      {
        icon: '🚐',
        title: 'Servicio Plus de traslado',
        desc: '¿Necesitas mover tus maletas entre puntos o hacia tu destino? Cotízalo directo por WhatsApp.',
      },
      {
        icon: '💬',
        title: 'Soporte humano real',
        desc: 'Si cambias tu hora de llegada o salida, nos escribes por WhatsApp y te ayudamos al momento.',
      },
    ],
    faqTag: 'PREGUNTAS Y POLÍTICAS',
    faqTitle: 'Transparencia y seguridad ante todo',
    faqSubtitle:
      'Conoce cómo cuidamos tu equipaje y las políticas básicas para proteger a todos los viajeros.',
    faqs: [
      {
        q: '¿Qué políticas de seguridad aplican y por qué son importantes?',
        a: 'Para proteger las pertenencias de todos los viajeros y mantener un servicio seguro, cada maleta se sella frente a ti con cincho foliado numerado. Por seguridad no recibimos artículos peligrosos, inflamables, ilegales, perecederos sin sellar ni dinero en efectivo suelto o documentos originales de identidad.',
      },
      {
        q: '¿Cómo funciona el Servicio Plus de traslado de equipaje?',
        a: 'Además del resguardo en punto fijo, contamos con traslado en Servicio Plus para mover tus maletas de forma segura sin cargarlas por la ciudad. Escríbenos por WhatsApp con tu origen, destino y número de piezas para confirmarte disponibilidad y tarifa.',
      },
      {
        q: '¿Qué pasa si llego antes o después de la hora de mi reserva?',
        a: 'No te preocupes. Solo mándanos un mensaje por WhatsApp con tu folio QR y ajustamos tu horario sin complicaciones.',
      },
      {
        q: '¿Dónde puedo recoger mi equipaje sin perderme?',
        a: 'Una vez generes tu pase QR o nos escribas por WhatsApp, te compartimos la ubicación exacta y referencias claras del acceso para que llegues directo en minutos.',
      },
    ],
  },
  en: {
    whyAppTag: 'WHY USE THE DROP & ROOM APP?',
    whyAppTitle: 'Your bags safe, sealed, and zero lost paper tickets',
    whyAppDesc:
      'We built this digital pass to link your bag’s numbered seal directly to your name and WhatsApp. It speeds up drop-off in 30 seconds with no account needed, prevents mix-ups, and automatically tracks stamps for your 5th free visit.',
    whyAppBullets: [
      '🔒 Unique folio linked to your WhatsApp',
      '⚡ 30-sec check-in (no sign-up)',
      '🎁 Automatic 5th visit free',
    ],
    ratesTag: 'TRANSPARENT RATES',
    ratesTitle: 'Clear pricing by luggage size',
    ratesSubtitle: 'Full-day rate. No hidden fees or fine print.',
    rates: [
      { icon: '🎒', name: 'Backpack / Daypack', size: 'Up to 5–8 kg', price: '$60 MXN', note: 'Light day travel' },
      { icon: '🧳', name: 'Cabin / Carry-on', size: '8 to 15 kg', price: '$90 MXN', note: 'Standard carry-on' },
      { icon: '💼', name: 'Medium Suitcase', size: '16 to 25 kg', price: '$110 MXN', note: 'Checked luggage' },
      { icon: '🧳', name: 'Large Suitcase', size: '+25 kg', price: '$130 MXN', note: 'XL / special size' },
    ],
    ratesFoot: 'Need luggage transfer between spots or terminals? Ask for our Plus Service on WhatsApp.',
    diffTag: 'WHAT SETS US APART',
    diffTitle: 'Built for real travelers in CDMX',
    diffSubtitle:
      'No long sign-ups or fine print: store your luggage or request a transfer in minutes.',
    appCta: '📲 Download / Install App',
    appModalTitle: 'Drop & Room App on your phone',
    appModalDesc:
      'While a store build is rolling out, you can install this web app straight to your home screen in seconds:',
    appInstallBtn: 'Install now on this device',
    appAndroidTip: 'Android / Chrome: tap the ⋮ menu and select "Install app" or "Add to Home screen".',
    appIosTip: 'iPhone / Safari: tap Share (□↑) and then "Add to Home Screen".',
    appComingSoonNote: 'Native mobile store release coming soon.',
    closeBtn: 'Close',
    diffs: [
      {
        icon: '📍',
        title: 'Downtown & Bus Terminals',
        desc: 'Strategic spots in Historic Center, TAPO (San Lázaro), and Central del Sur (Taxqueña) with clear directions so you never get lost.',
      },
      {
        icon: '🔒',
        title: 'Numbered seal right in front of you',
        desc: 'Visible tamper-evident seal with a unique folio linked to your booking for peace of mind.',
      },
      {
        icon: '🚐',
        title: 'Plus luggage transfer',
        desc: 'Need your bags moved between points or to your destination? Quote it directly on WhatsApp.',
      },
      {
        icon: '💬',
        title: 'Real human support',
        desc: 'Need to adjust your drop-off or pick-up time? Message us on WhatsApp and we will sort it out.',
      },
    ],
    faqTag: 'FAQ & POLICIES',
    faqTitle: 'Transparency and safety first',
    faqSubtitle:
      'Learn how we protect your bags and the basic policies that keep every traveler safe.',
    faqs: [
      {
        q: 'What are the safety policies and why do they matter?',
        a: 'To keep every traveler’s belongings safe, each bag is sealed in front of you with a numbered zip tie. For everyone’s safety, we do not accept hazardous, flammable, or illegal items, unsealed perishables, loose cash, or original ID documents.',
      },
      {
        q: 'How does the Plus luggage transfer service work?',
        a: 'Along with fixed-point storage, we offer Plus transfer service so you can move your bags safely without carrying them across the city. Message us on WhatsApp with your pickup, drop-off, and number of bags to confirm availability and pricing.',
      },
      {
        q: 'What if I arrive earlier or later than my booked time?',
        a: 'No problem. Just message us on WhatsApp with your QR folio and we will gladly adjust your time.',
      },
      {
        q: 'How do I find the exact entrance without getting lost?',
        a: 'After generating your QR pass or messaging us on WhatsApp, we share the exact pin and clear entrance references so you arrive directly in minutes.',
      },
    ],
  },
};


const REVIEWS_CONTENT = {
  es: {
    tag: 'RESEÑAS Y OPINIONES',
    title: 'Lo que dirán nuestros viajeros en Google',
    subtitle: 'Espacio reservado para opiniones reales verificadas en Google Maps.',
    ratingNote: 'Próximamente calificación verificada en Google',
    cta: '⭐ Dejar o ver reseña en Google',
    slots: [
      { label: 'Reseña #1 de Google', hint: 'Aquí aparecerá el nombre, calificación y comentario real de un cliente.' },
      { label: 'Reseña #2 de Google', hint: 'Espacio listo para destacar atención, rapidez del QR y seguridad.' },
      { label: 'Reseña #3 de Google', hint: 'Espacio listo para experiencias en Centro, TAPO o Taxqueña.' },
    ],
  },
  en: {
    tag: 'REVIEWS & FEEDBACK',
    title: 'What our travelers say on Google',
    subtitle: 'Reserved space for real verified reviews from Google Maps.',
    ratingNote: 'Verified Google rating coming soon',
    cta: '⭐ Leave or view a Google review',
    slots: [
      { label: 'Google Review #1', hint: 'Real customer name, star rating, and comment will appear here.' },
      { label: 'Google Review #2', hint: 'Ready to highlight fast QR check-in and luggage safety.' },
      { label: 'Google Review #3', hint: 'Ready for traveler stories from Centro, TAPO, or Taxqueña.' },
    ],
  },
};

function detectIsEnglish(): boolean {
  if (typeof document === 'undefined') return false;
  const text = (document.body?.innerText || '').toLowerCase();
  return (
    text.includes('generate qr pass') ||
    text.includes('your name') ||
    text.includes('visible sealing') ||
    text.includes('5th visit free')
  );
}

export default function WhyAndFaq() {
  const [isEn, setIsEn] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [showAppModal, setShowAppModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const directAppUrl = (process.env.NEXT_PUBLIC_APP_DOWNLOAD_URL || '').trim();

  useEffect(() => {
    const check = () => setIsEn(detectIsEnglish());
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      observer.disconnect();
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const handleAppClick = async () => {
    if (directAppUrl) {
      window.open(directAppUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      return;
    }
    setShowAppModal(true);
  };

  const handleModalInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowAppModal(false);
  };

  const t = isEn ? CONTENT.en : CONTENT.es;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-14 space-y-16">
      {/* 1. Motivo de la app (hasta arriba) */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-400/25 p-6 md:p-10 text-center space-y-5">
        <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full">
          {t.whyAppTag}
        </span>
        <h2 className="text-2xl md:text-4xl font-bold text-white max-w-3xl mx-auto">
          {t.whyAppTitle}
        </h2>
        <p className="text-slate-300 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
          {t.whyAppDesc}
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {t.whyAppBullets.map((b, i) => (
            <span
              key={i}
              className="px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-xs md:text-sm text-slate-200"
            >
              {b}
            </span>
          ))}
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={handleAppClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            {t.appCta}
          </button>
        </div>
      </div>

      {/* 2. Tarifas por tamaño de maleta */}
      <div className="space-y-8">
        <div className="text-center space-y-3">
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full">
            {t.ratesTag}
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.ratesTitle}</h2>
          <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto">{t.ratesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.rates.map((r, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-emerald-400/40 transition-colors flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="text-2xl mb-2">{r.icon}</div>
                <h3 className="text-white font-semibold">{r.name}</h3>
                <p className="text-xs text-slate-400">{r.size}</p>
              </div>
              <div className="pt-2 border-t border-slate-800">
                <p className="text-2xl font-bold text-amber-400">{r.price}</p>
                <p className="text-xs text-slate-400 mt-0.5">{r.note}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-center text-xs md:text-sm text-slate-400">{t.ratesFoot}</p>
      </div>

      {/* 3. Diferenciadores */}
      <div className="space-y-8">
        <div className="text-center space-y-3">
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full">
            {t.diffTag}
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.diffTitle}</h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base">{t.diffSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.diffs.map((item, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-amber-400/40 transition-colors"
            >
              <div className="text-2xl mb-3">{item.icon}</div>
              <h3 className="text-white font-semibold mb-1.5">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. FAQ y Políticas */}
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-3">
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full">
            {t.faqTag}
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{t.faqTitle}</h2>
          <p className="text-slate-400 text-sm md:text-base">{t.faqSubtitle}</p>
        </div>

        <div className="space-y-3">
          {t.faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-white font-medium hover:bg-slate-800/40 transition-colors"
                >
                  <span>{faq.q}</span>
                  <span className="text-amber-400 text-xl leading-none shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      
      {/* 5. Reseñas y comentarios (espacios listos para Google) */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full">
            {(isEn ? REVIEWS_CONTENT.en : REVIEWS_CONTENT.es).tag}
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            {(isEn ? REVIEWS_CONTENT.en : REVIEWS_CONTENT.es).title}
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            {(isEn ? REVIEWS_CONTENT.en : REVIEWS_CONTENT.es).subtitle}
          </p>
          <p className="text-xs text-amber-300/80">
            ★★★★★ · {(isEn ? REVIEWS_CONTENT.en : REVIEWS_CONTENT.es).ratingNote}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(isEn ? REVIEWS_CONTENT.en : REVIEWS_CONTENT.es).slots.map((slot, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-slate-900/50 border border-dashed border-slate-700 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="text-amber-400/50 text-sm tracking-widest">★★★★★</div>
                <p className="text-sm font-semibold text-slate-200">{slot.label}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{slot.hint}</p>
              </div>
              <span className="text-[11px] text-slate-500">Google Maps · Verificado</span>
            </div>
          ))}
        </div>

        {process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL && (
          <div className="text-center pt-1">
            <a
              href={process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium border border-slate-700 transition-colors"
            >
              {(isEn ? REVIEWS_CONTENT.en : REVIEWS_CONTENT.es).cta}
            </a>
          </div>
        )}
      </div>

      {/* Modal de descarga / instalación de app */}
      {showAppModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 space-y-4 text-left">
            <h3 className="text-xl font-bold text-white">{t.appModalTitle}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{t.appModalDesc}</p>

            {deferredPrompt && (
              <button
                type="button"
                onClick={handleModalInstall}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                {t.appInstallBtn}
              </button>
            )}

            <div className="space-y-2 text-xs text-slate-300 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <p>{t.appAndroidTip}</p>
              <p>{t.appIosTip}</p>
              <p className="text-amber-400/90 pt-1">{t.appComingSoonNote}</p>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowAppModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
