'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CONTENT = {
  es: {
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
        icon: '⚡',
        title: 'QR en 30 segundos',
        desc: 'Sin crear cuentas ni contraseñas. Llenas, generas tu pase digital y listo.',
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
        icon: '🎁',
        title: '5.ª visita gratis',
        desc: 'Tu mismo número de WhatsApp acumula sellos en el Club Viajero automáticamente.',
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
      'Conoce cómo cuidamos tu equipaje y por qué usamos un pase digital para cada reserva.',
    faqs: [
      {
        q: '¿Por qué usamos una app / pase QR para guardar tus maletas?',
        a: 'Queremos que tu entrega y recolección sean rápidas y sin errores. El pase QR asocia tu nombre, WhatsApp y el número de cincho foliado en un solo registro digital: evita confusiones con boletos de papel, protege tu entrega y además lleva la cuenta automática de tus sellos para tu 5.ª visita gratis.',
      },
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
        icon: '⚡',
        title: 'QR pass in 30 seconds',
        desc: 'No accounts or passwords needed. Fill out the form, get your digital pass, and go.',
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
        icon: '🎁',
        title: '5th visit free',
        desc: 'Your WhatsApp number automatically collects stamps in the Traveler Club.',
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
      'Learn how we protect your bags and why every booking uses a digital QR pass.',
    faqs: [
      {
        q: 'Why do we use an app / QR pass for luggage storage?',
        a: 'To make drop-off and pick-up fast and error-free. Your QR pass links your name, WhatsApp number, and numbered seal in one digital record—no lost paper tickets, safer handover, and automatic stamp tracking for your 5th free visit.',
      },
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
    <section className="w-full max-w-6xl mx-auto px-4 py-16 space-y-16">
      {/* Diferenciadores */}
      <div className="space-y-8">
        <div className="text-center space-y-3">
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full">
            {t.diffTag}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white">{t.diffTitle}</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">{t.diffSubtitle}</p>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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

      {/* FAQ y Políticas */}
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
