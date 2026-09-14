import type { Metadata } from 'next';
import './globals.css';
import { appConfig } from '@/config/app';

export const metadata: Metadata = {
  title: {
    default: `${appConfig.name} — Unified Commerce Intelligence SaaS`,
    template: `%s | ${appConfig.name}`,
  },
  description: appConfig.description,
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
