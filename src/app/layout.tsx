import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Link from 'next/link';
import './globals.css';
import Navbar from '@/components/Navbar';
import fallbackContent from '@/data/portfolio.json';
import { getPortfolioData } from '@/lib/portfolio';

export const dynamic = 'force-dynamic';

// CMS content is read through the Supabase client, which Next.js cannot infer
// as dynamic data. Render on each request so published edits appear immediately.
export const dynamic = 'force-dynamic';

const helveticaCondensed = localFont({
  src: './fonts/HelveticaCondensed-Regular.ttf',
  variable: '--font-helvetica-condensed',
  display: 'swap',
  weight: '400',
});

export const metadata: Metadata = {
  title: { default: `${fallbackContent.general.name} | ${fallbackContent.general.title}`, template: `%s | ${fallbackContent.general.name}` },
  description: 'Portfolio of Manuel Cruchinho (MCA) - Minimalist Architecture, Sustainable Design, & Space Planning in Lisbon, Portugal.',
  keywords: ['Architecture', 'Manuel Cruchinho', 'Lisbon Architect', 'Minimalist Design', 'Sustainable Architecture', 'MCA', 'Interior Design'],
  authors: [{ name: 'Manuel Cruchinho' }],
  creator: 'Manuel Cruchinho',
  icons: {
    icon: '/favicon.ico'
  }
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const portfolio = await getPortfolioData();
  const currentYear = new Date().getFullYear();

  return (
    <html lang="en" className={helveticaCondensed.variable}>
      <body className="watercolor-bg">
        {/* Navigation Bar */}
          <Navbar contact={portfolio.contact} />

        {/* Core Layout Main Wrapper */}
        <main className="main-content">
          {children}
        </main>

        {/* Minimalist Architectural Footer */}
        <footer style={{ padding: 'var(--space-section) var(--space-page)', borderTop: '1px solid var(--site-rule)', marginLeft: 'var(--site-rail-width)' }}>
          <div className="container" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          gap: '16px'
          }}>
            {/* Minimal Logo Monogram */}
            <div style={{
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--site-ink)',
              fontSize: '1rem',
              fontWeight: 500
            }}>
              MC
            </div>

            {/* Navigation links in footer */}
            <div style={{
              display: 'flex',
              gap: '24px',
              fontSize: '0.7rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase'
            }}>
              <Link href="/projects" style={{ opacity: 0.6 }}>Projects</Link>
              <Link href="/practice" style={{ opacity: 0.6 }}>About Me</Link>
              <Link href="/contact" style={{ opacity: 0.6 }}>Contact</Link>
              <Link href="/admin" style={{ opacity: 0.6 }}>CMS</Link>
            </div>

            {/* Copyright & Location */}
            <div style={{
              textAlign: 'center',
              fontSize: '0.7rem',
              letterSpacing: '0.05em',
              color: 'var(--site-muted)',
              lineHeight: '1.8'
            }}>
              <p>© {currentYear} {portfolio.general.studioName}. All rights reserved.</p>
              <p style={{ marginTop: '4px', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Lisbon, Portugal
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
