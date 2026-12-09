import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Market Radar & Job Hunter Ops',
  description:
    'Operational command center for tracking profitable AI automation niches, qualifying freelance leads, and triggering n8n deliverable workers.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-canvas font-sans text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
