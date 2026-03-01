import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BlackForge AI – Security Dashboard',
  description: 'Adversarial ML Defense Platform – Real-time Threat Monitoring',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="cyber-bg min-h-screen text-slate-200 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
