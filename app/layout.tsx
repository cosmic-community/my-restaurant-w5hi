import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CosmicBadge from '@/components/CosmicBadge';
import { getLocations, getMetafieldValue } from '@/lib/cosmic';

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
    <html lang="en" className="dark scroll-smooth">
      <head>
        {/* Console capture script for dashboard debugging */}
        <script src="/dashboard-console-capture.js" />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🥩</text></svg>"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap"
          rel="stylesheet"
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