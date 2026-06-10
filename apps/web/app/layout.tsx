import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Webtoon Reader',
  description: 'Lecteur de Webtoons, Mangas et BD avec bibliotheque locale.',
};

export const viewport: Viewport = {
  themeColor: '#121212',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 20px',
            background: 'rgba(18,18,18,0.92)',
            backdropFilter: 'blur(8px)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>📚</span>
            <strong style={{ fontSize: 16 }}>Webtoon Reader</strong>
          </Link>
          <nav style={{ display: 'flex', gap: 16, fontSize: 14, color: 'var(--text-secondary)' }}>
            <Link href="/">Bibliotheque</Link>
            <Link href="/import" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              + Importer
            </Link>
          </nav>
        </header>
        <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px 64px' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
