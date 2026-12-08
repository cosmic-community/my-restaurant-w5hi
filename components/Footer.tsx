import { getMetafieldValue } from '@/lib/utils';
import type { Location } from '@/types';

export interface FooterProps {
  locations?: Location[];
  brandName?: string;
  [key: string]: unknown;
}

function getLocationMeta(loc: Location): Record<string, unknown> {
  if (loc && typeof loc.metadata === 'object' && loc.metadata !== null) {
    return loc.metadata as Record<string, unknown>;
  }
  return {};
}

export default function Footer(props: FooterProps) {
  const locations = Array.isArray(props.locations) ? props.locations : [];
  const brand =
    typeof props.brandName === 'string' && props.brandName.trim().length > 0
      ? props.brandName
      : 'Ember & Oak Steakhouse';
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-stone-800 bg-stone-950 text-stone-400">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-3">
          {/* Brand Column */}
          <div>
            <a href="/" className="inline-block">
              <span className="font-serif text-xl font-bold text-white">
                {brand}
              </span>
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone-400">
              USDA Prime dry-aged steaks, wood-fired seafood, and curated
              vintages served in an atmosphere of timeless warmth.
            </p>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/#menu" className="transition hover:text-amber-400">
                  Dinner Menu
                </a>
              </li>
              <li>
                <a
                  href="/#locations"
                  className="transition hover:text-amber-400"
                >
                  Locations &amp; Hours
                </a>
              </li>
              <li>
                <a href="/#reviews" className="transition hover:text-amber-400">
                  Guest Reviews
                </a>
              </li>
              <li>
                <a
                  href="/#reservations"
                  className="transition hover:text-amber-400"
                >
                  Reservations
                </a>
              </li>
            </ul>
          </div>

          {/* Locations Summary Column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              {locations.length > 0 ? 'Dining Rooms' : 'Reservations'}
            </h3>
            {locations.length > 0 ? (
              <ul className="mt-4 space-y-4 text-sm">
                {locations.slice(0, 3).map((loc) => {
                  const meta = getLocationMeta(loc);
                  const address = getMetafieldValue(
                    meta.address ?? meta.street_address
                  );
                  const phone = getMetafieldValue(
                    meta.phone ?? meta.phone_number
                  );
                  const hours = getMetafieldValue(
                    meta.hours ??
                      meta.opening_hours ??
                      meta.business_hours ??
                      meta.operating_hours
                  );

                  return (
                    <li key={loc.id}>
                      <p className="font-medium text-stone-200">{loc.title}</p>
                      {address && (
                        <p className="mt-0.5 text-xs text-stone-400">
                          {address}
                        </p>
                      )}
                      {hours && (
                        <p className="mt-0.5 text-xs text-stone-500 line-clamp-2">
                          {hours}
                        </p>
                      )}
                      {phone && (
                        <a
                          href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                          className="mt-0.5 inline-block text-xs text-amber-400/90 hover:text-amber-300"
                        >
                          {phone}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-stone-400">
                Evening dinner service nightly. Smart casual or cocktail attire
                welcomed.
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-800/80 pt-8 text-xs text-stone-500 sm:flex-row">
          <p>
            &copy; {currentYear} {brand}. All rights reserved.
          </p>
          <p>Crafted with prime ingredients &amp; powered by Cosmic.</p>
        </div>
      </div>
    </footer>
  );
}