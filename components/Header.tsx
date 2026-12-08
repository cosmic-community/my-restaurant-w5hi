'use client';

import { useState } from 'react';
import type { Location } from '@/types';

export interface HeaderProps {
  locations?: Location[];
  reservationUrl?: string;
  primaryReservationUrl?: string;
  phone?: string;
  primaryPhone?: string;
  brandName?: string;
  [key: string]: unknown;
}

const NAV_LINKS = [
  { label: 'Menu', href: '/#menu' },
  { label: 'Locations & Hours', href: '/#locations' },
  { label: 'Reviews', href: '/#reviews' },
  { label: 'Reservations', href: '/#reservations' },
];

export default function Header(props: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const brand =
    typeof props.brandName === 'string' && props.brandName.trim().length > 0
      ? props.brandName
      : 'Ember & Oak Steakhouse';

  const externalReservationUrl =
    (typeof props.reservationUrl === 'string' && props.reservationUrl) ||
    (typeof props.primaryReservationUrl === 'string' &&
      props.primaryReservationUrl) ||
    '';

  const ctaHref = externalReservationUrl || '/#reservations';
  const isExternal = Boolean(externalReservationUrl);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-800/80 bg-stone-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <a
          href="/"
          className="flex items-center gap-3 text-stone-100 transition hover:text-amber-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/10 font-serif text-lg font-bold text-amber-400">
            E
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-lg font-bold tracking-wide text-white">
              {brand}
            </span>
            <span className="text-[10px] uppercase tracking-[0.25em] text-amber-400/90">
              Prime Steakhouse
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-semibold uppercase tracking-widest text-stone-300 transition hover:text-amber-400"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={ctaHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-stone-950 transition hover:bg-amber-400"
          >
            Reserve a Table
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-stone-800 p-2 text-stone-300 transition hover:border-stone-700 hover:text-white md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? (
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-stone-800 bg-stone-950 px-6 py-5 md:hidden">
          <nav className="flex flex-col space-y-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold uppercase tracking-wider text-stone-200 transition hover:text-amber-400"
              >
                {link.label}
              </a>
            ))}
            <a
              href={ctaHref}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-lg bg-amber-500 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-stone-950 transition hover:bg-amber-400"
            >
              Reserve a Table
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}