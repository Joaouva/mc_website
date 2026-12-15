import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Link from 'next/link';
import './globals.css';
import Navbar from '@/components/Navbar';
import { getPortfolioData } from '@/lib/portfolio';
import { CMSProvider } from '@/components/CMSProvider';
import SectionEditor, { SectionEditControl } from '@/components/SectionEditor';

// CMS content is read through the Supabase client, which Next.js cannot infer
// as dynamic data. Render on each request so published edits appear immediately.
export const dynamic = 'force-dynamic';

const helveticaCondensed = localFont({
  src: './fonts/HelveticaCondensed-Regular.ttf',
  variable: '--font-helvetica-condensed',
  display: 'swap',
  weight: '400',
});

export async function generateMetadata(): Promise<Metadata> {
  const { general } = await getPortfolioData();
  return {
    title: { default: `${general.name} | ${general.title}`, template: `%s | ${general.name}` },
    description: general.description,
    keywords: ['Architecture', general.name, 'Lisbon Architect', 'Minimalist Design', 'Sustainable Architecture', general.studioName, 'Interior Design'],
    authors: [{ name: general.name }],
    creator: general.name,
    icons: { icon: '/favicon.ico' },
  };
}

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
        <CMSProvider>
        {/* Navigation Bar */}
          <Navbar contact={portfolio.contact} navigation={portfolio.navigation} />

        {/* Core Layout Main Wrapper */}
        <main className="main-content">
          {children}
        </main>

        {/* Minimalist Architectural Footer */}
        <footer style={{ padding: 'var(--space-section) var(--space-page)', borderTop: '1px solid var(--site-rule)', marginLeft: 'var(--site-rail-width)' }}>
          <SectionEditor id="footer" inlineControl fields={[
            { path: 'footer.monogram', label: 'Monogram', value: portfolio.footer.monogram },
            { path: 'general.studioName', label: 'Studio name', value: portfolio.general.studioName },
            { path: 'footer.projectsLabel', label: 'Projects link', value: portfolio.footer.projectsLabel },
            { path: 'footer.aboutLabel', label: 'About link', value: portfolio.footer.aboutLabel },
            { path: 'footer.contactLabel', label: 'Contact link', value: portfolio.footer.contactLabel },
            { path: 'footer.rights', label: 'Copyright text', value: portfolio.footer.rights },
            { path: 'footer.location', label: 'Location', value: portfolio.footer.location },
          ]}>
          <div className="container" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          gap: '16px'
          }}>
            <SectionEditControl />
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
              {portfolio.footer.monogram}
            </div>

            {/* Navigation links in footer */}
            <div style={{
              display: 'flex',
              gap: '24px',
              fontSize: '0.7rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase'
            }}>
              <Link href="/projects" style={{ opacity: 0.6 }}>{portfolio.footer.projectsLabel}</Link>
              <Link href="/practice" style={{ opacity: 0.6 }}>{portfolio.footer.aboutLabel}</Link>
              <Link href="/contact" style={{ opacity: 0.6 }}>{portfolio.footer.contactLabel}</Link>
            </div>

            {/* Copyright & Location */}
            <div style={{
              textAlign: 'center',
              fontSize: '0.7rem',
              letterSpacing: '0.05em',
              color: 'var(--site-muted)',
              lineHeight: '1.8'
            }}>
              <p>© {currentYear} {portfolio.general.studioName}. {portfolio.footer.rights}</p>
              <p style={{ marginTop: '4px', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                {portfolio.footer.location}
              </p>
            </div>
          </div>
          </SectionEditor>
        </footer>
        </CMSProvider>
      </body>
    </html>
  );
}
