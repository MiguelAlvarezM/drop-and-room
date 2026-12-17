import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Drop & Roam CDMX | Luggage Storage & Terminal Transfers',
  description: 'Suelta tus maletas y recorre CDMX libre. Bóveda en Centro Histórico + recolección en TAPO y Taxqueña.',
  manifest: '/manifest.json',
  themeColor: '#020617',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
