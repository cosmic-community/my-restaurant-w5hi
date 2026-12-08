import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CosmicBadge from '@/components/CosmicBadge';
import { getLocations, getMetafieldValue } from '@/lib/cosmic';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

// getLocations() reads the preview cookie via cookies(), which is a dynamic API
// and cannot run while prerendering (e.g. /_not-found). Render dynamically instead.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Restaurant | Modern Prime Steakhouse',
  description:
    'Experience dry-aged signature cuts, curated wines, and refined hospitality at My Restaurant. Explore our menu, locations, guest reviews, and reserve your table.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const bucketSlug = (process.env.COSMIC_BUCKET_SLUG as string) || '';
  const locations = await getLocations();
  const primaryLocation = locations[0];
  const primaryReservationUrl = primaryLocation
    ? getMetafieldValue(primaryLocation.metadata?.reservation_url)
    : '';

  return (
    <html lang="en" className={`dark scroll-smooth ${serif.variable} ${sans.variable}`}>
      <head>
        {/* Console capture script for dashboard debugging */}
        <script src="/dashboard-console-capture.js" />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🥩</text></svg>"
        />
      </head>
      <body className="min-h-screen bg-stone-950 text-stone-100 font-sans antialiased selection:bg-amber-500/30 selection:text-amber-200 flex flex-col">
        <Header primaryReservationUrl={primaryReservationUrl} />
        <main className="flex-1">{children}</main>
        <Footer locations={locations} />
        <CosmicBadge bucketSlug={bucketSlug} />
      </body>
    </html>
  );
}