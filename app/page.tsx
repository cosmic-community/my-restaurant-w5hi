import {
  getLocations,
  getMenuCategories,
  getMenuItems,
  getReviews,
} from '@/lib/cosmic';
import {
  formatPrice,
  getDietaryList,
  getMetafieldValue,
  getNumericValue,
  isSignatureCut,
} from '@/lib/utils';
import type { Location, MenuCategory, MenuItem, Review } from '@/types';

export const dynamic = 'force-dynamic';

function getMeta(obj: { metadata?: unknown }): Record<string, unknown> {
  if (obj && typeof obj.metadata === 'object' && obj.metadata !== null) {
    return obj.metadata as Record<string, unknown>;
  }
  return {};
}

function getImageUrl(field: unknown): string | null {
  if (!field) return null;
  if (typeof field === 'object' && field !== null) {
    const media = field as { imgix_url?: unknown; url?: unknown };
    if (typeof media.imgix_url === 'string' && media.imgix_url.length > 0) {
      return media.imgix_url;
    }
    if (typeof media.url === 'string' && media.url.length > 0) {
      return media.url;
    }
  }
  if (typeof field === 'string' && field.startsWith('http')) {
    return field;
  }
  return null;
}

function extractItemImage(item: MenuItem): string | null {
  const meta = getMeta(item);
  return (
    getImageUrl(meta.image) ||
    getImageUrl(meta.featured_image) ||
    getImageUrl(meta.photo) ||
    null
  );
}

function extractLocationImage(location: Location): string | null {
  const meta = getMeta(location);
  return (
    getImageUrl(meta.image) ||
    getImageUrl(meta.featured_image) ||
    getImageUrl(meta.photo) ||
    null
  );
}

interface CategoryGroup {
  category: MenuCategory;
  items: MenuItem[];
}

function groupMenuItems(
  categories: MenuCategory[],
  items: MenuItem[]
): { groups: CategoryGroup[]; uncategorized: MenuItem[] } {
  const sortedCategories = [...categories].sort((a, b) => {
    const metaA = getMeta(a);
    const metaB = getMeta(b);
    const orderA = getNumericValue(
      metaA.display_order ?? metaA.order ?? metaA.sort_order,
      999
    );
    const orderB = getNumericValue(
      metaB.display_order ?? metaB.order ?? metaB.sort_order,
      999
    );
    if (orderA !== orderB) return orderA - orderB;
    return a.title.localeCompare(b.title);
  });

  const groupMap = new Map<string, MenuItem[]>();
  for (const cat of sortedCategories) {
    groupMap.set(cat.id, []);
  }

  const uncategorized: MenuItem[] = [];

  for (const item of items) {
    const meta = getMeta(item);
    const rawCat = meta.category ?? meta.menu_category;
    let matchedId: string | null = null;

    if (rawCat && typeof rawCat === 'object') {
      const catObj = rawCat as { id?: unknown; slug?: unknown; title?: unknown };
      const candidate = sortedCategories.find(
        (c) =>
          (typeof catObj.id === 'string' && c.id === catObj.id) ||
          (typeof catObj.slug === 'string' && c.slug === catObj.slug) ||
          (typeof catObj.title === 'string' &&
            c.title.toLowerCase() === catObj.title.toLowerCase())
      );
      if (candidate) {
        matchedId = candidate.id;
      }
    } else if (typeof rawCat === 'string' && rawCat.trim().length > 0) {
      const normalized = rawCat.trim().toLowerCase();
      const candidate = sortedCategories.find(
        (c) =>
          c.id === rawCat ||
          c.slug.toLowerCase() === normalized ||
          c.title.toLowerCase() === normalized
      );
      if (candidate) {
        matchedId = candidate.id;
      }
    }

    if (matchedId) {
      const bucket = groupMap.get(matchedId);
      if (bucket) {
        bucket.push(item);
      } else {
        uncategorized.push(item);
      }
    } else {
      uncategorized.push(item);
    }
  }

  const groups: CategoryGroup[] = sortedCategories
    .map((category) => ({
      category,
      items: groupMap.get(category.id) ?? [],
    }))
    .filter((group) => group.items.length > 0);

  return { groups, uncategorized };
}

function StarRating({ rating }: { rating: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(rating || 5)));
  return (
    <div className="flex items-center gap-1" aria-label={`${clamped} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`h-4 w-4 ${
            star <= clamped ? 'text-amber-400' : 'text-stone-700'
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function MenuItemCard({ item }: { item: MenuItem }) {
  const meta = getMeta(item);
  const imageUrl = extractItemImage(item);
  const price = formatPrice(meta.price);
  const description =
    getMetafieldValue(meta.description ?? meta.summary) || item.content || '';
  const dietaryTags = getDietaryList(
    meta.dietary_info ?? meta.dietary ?? meta.dietary_options ?? meta.dietary_tags
  );
  const signature = isSignatureCut(
    meta.signature_cut ??
      meta.is_signature ??
      meta.signature ??
      meta.featured ??
      meta.chef_special
  );
  const portion = getMetafieldValue(
    meta.weight ?? meta.cut_weight ?? meta.portion ?? meta.ounces
  );

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-stone-800/80 bg-stone-900/60 transition-all duration-300 hover:border-amber-500/40 hover:bg-stone-900">
      {imageUrl && (
        <div className="relative h-56 w-full overflow-hidden bg-stone-950">
          <img
            src={`${imageUrl}?w=900&h=600&fit=crop&auto=format,compress`}
            alt={item.title}
            width={450}
            height={300}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
          {signature && (
            <span className="absolute left-3 top-3 rounded-full border border-amber-400/40 bg-stone-950/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400 backdrop-blur-sm">
              Signature Cut
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-serif text-xl font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
              {item.title}
            </h3>
            {price && (
              <span className="shrink-0 font-serif text-lg font-semibold text-amber-400">
                {price}
              </span>
            )}
          </div>

          {(portion || (!imageUrl && signature)) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {portion && (
                <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
                  {portion}
                </span>
              )}
              {!imageUrl && signature && (
                <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                  Signature Cut
                </span>
              )}
            </div>
          )}

          {description && (
            <p className="mt-3 text-sm leading-relaxed text-stone-400">
              {description}
            </p>
          )}
        </div>

        {dietaryTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-stone-800/80 pt-4">
            {dietaryTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-stone-700/80 bg-stone-950/60 px-2.5 py-0.5 text-xs font-medium text-stone-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default async function HomePage() {
  const [categories, menuItems, locations, reviews] = await Promise.all([
    getMenuCategories(),
    getMenuItems(),
    getLocations(),
    getReviews(),
  ]);

  const { groups, uncategorized } = groupMenuItems(categories, menuItems);

  const signatureItems = menuItems.filter((item) => {
    const meta = getMeta(item);
    return isSignatureCut(
      meta.signature_cut ??
        meta.is_signature ??
        meta.signature ??
        meta.featured ??
        meta.chef_special
    );
  });

  const heroImageCandidate =
    signatureItems.map(extractItemImage).find((url) => url !== null) ||
    menuItems.map(extractItemImage).find((url) => url !== null) ||
    locations.map(extractLocationImage).find((url) => url !== null) ||
    null;

  const firstLocation = locations[0];
  const firstLocationMeta = firstLocation ? getMeta(firstLocation) : {};
  const primaryReservationUrl = getMetafieldValue(
    firstLocationMeta.reservation_url ??
      firstLocationMeta.reservation_link ??
      firstLocationMeta.booking_url
  );
  const primaryPhone = getMetafieldValue(
    firstLocationMeta.phone ?? firstLocationMeta.phone_number
  );

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-800/80">
        {heroImageCandidate ? (
          <div className="absolute inset-0">
            <img
              src={`${heroImageCandidate}?w=2000&h=1200&fit=crop&auto=format,compress`}
              alt="Prime steakhouse dining"
              width={2000}
              height={1200}
              className="h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-stone-950/80 via-stone-950/75 to-stone-950" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-stone-950 via-stone-900 to-stone-950" />
        )}

        <div className="relative mx-auto max-w-7xl px-6 py-28 sm:py-36 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              Dry-Aged Prime Cuts &amp; Wood-Fired Craft
            </p>
            <h1 className="mt-6 font-serif text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
              An Uncompromising Steakhouse Experience
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone-300">
              Hand-selected USDA Prime beef, dry-aged in-house and seared over
              hardwood embers, paired with classic steakhouse sides, cellar
              vintages, and warm hospitality.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#menu"
                className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-stone-950 shadow-lg shadow-amber-500/10 transition hover:bg-amber-400"
              >
                Explore the Menu
              </a>
              <a
                href="#reservations"
                className="inline-flex items-center justify-center rounded-lg border border-stone-700 bg-stone-900/80 px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-stone-100 backdrop-blur-sm transition hover:border-amber-500/60 hover:text-amber-300"
              >
                Reserve a Table
              </a>
            </div>

            {/* Quick Highlights */}
            <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-stone-800/80 pt-8 sm:grid-cols-3">
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone-400">
                  Curated Selections
                </dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-amber-400">
                  {menuItems.length > 0 ? `${menuItems.length}+ Dishes` : 'USDA Prime'}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone-400">
                  Dining Rooms
                </dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-amber-400">
                  {locations.length > 0
                    ? `${locations.length} ${locations.length === 1 ? 'Location' : 'Locations'}`
                    : 'Private & Main'}
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-xs uppercase tracking-widest text-stone-400">
                  Guest Acclaim
                </dt>
                <dd className="mt-1 font-serif text-2xl font-semibold text-amber-400">
                  {reviews.length > 0 ? '5-Star Hospitality' : 'Sommelier Cellar'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Signature Cuts Spotlight (if any items flagged signature) */}
      {signatureItems.length > 0 && (
        <section
          id="signature"
          className="border-b border-stone-800/80 bg-stone-900/30 py-20"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                  Chef&apos;s Selection
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
                  Signature Cuts &amp; Specialties
                </h2>
              </div>
              <p className="max-w-md text-sm text-stone-400">
                Our most celebrated cuts, aged for peak marbling and finished
                with artisanal compound butters and sea salt.
              </p>
            </div>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {signatureItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full Menu Grouped by Category */}
      <section id="menu" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              The Menu
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-5xl">
              Crafted Over Live Fire
            </h2>
            <p className="mt-4 text-base text-stone-400">
              Every dish is prepared to order using prime heritage meats,
              sustainable seafood, and peak-season produce.
            </p>
          </div>

          {/* Category Jump Pills */}
          {groups.length > 1 && (
            <nav
              aria-label="Menu categories"
              className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
            >
              {groups.map(({ category }) => (
                <a
                  key={category.id}
                  href={`#category-${category.slug}`}
                  className="rounded-full border border-stone-800 bg-stone-900/80 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-stone-300 transition hover:border-amber-500/50 hover:text-amber-400"
                >
                  {category.title}
                </a>
              ))}
            </nav>
          )}

          {menuItems.length === 0 ? (
            <div className="mt-14 rounded-2xl border border-stone-800 bg-stone-900/40 p-12 text-center">
              <p className="font-serif text-xl text-stone-300">
                Our seasonal menu is currently being updated.
              </p>
              <p className="mt-2 text-sm text-stone-500">
                Please contact our dining room directly for tonight&apos;s butcher
                selections.
              </p>
            </div>
          ) : (
            <div className="mt-16 space-y-20">
              {groups.map(({ category, items }) => {
                const catMeta = getMeta(category);
                const catDescription =
                  getMetafieldValue(
                    catMeta.description ?? catMeta.subtitle ?? catMeta.summary
                  ) ||
                  category.content ||
                  '';

                return (
                  <div
                    key={category.id}
                    id={`category-${category.slug}`}
                    className="scroll-mt-28"
                  >
                    <div className="border-b border-stone-800 pb-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-2xl font-bold text-white sm:text-3xl">
                          {category.title}
                        </h3>
                        <span className="text-xs font-medium uppercase tracking-widest text-amber-400/80">
                          {items.length} {items.length === 1 ? 'Selection' : 'Selections'}
                        </span>
                      </div>
                      {catDescription && (
                        <p className="mt-2 max-w-3xl text-sm text-stone-400">
                          {catDescription}
                        </p>
                      )}
                    </div>

                    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((item) => (
                        <MenuItemCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                );
              })}

              {uncategorized.length > 0 && (
                <div className="scroll-mt-28">
                  <div className="border-b border-stone-800 pb-5">
                    <h3 className="font-serif text-2xl font-bold text-white sm:text-3xl">
                      {groups.length > 0 ? 'House Selections' : 'Menu Selections'}
                    </h3>
                  </div>
                  <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {uncategorized.map((item) => (
                      <MenuItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Locations, Hours & Reservation Info */}
      <section
        id="locations"
        className="border-t border-stone-800/80 bg-stone-900/40 py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              Visit Us
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-5xl">
              Locations, Hours &amp; Reservations
            </h2>
            <p className="mt-4 text-base text-stone-400">
              Join us for dinner service, private celebrations, and sommelier-led
              tastings.
            </p>
          </div>

          {locations.length === 0 ? (
            <div className="mt-14 rounded-2xl border border-stone-800 bg-stone-900/60 p-10 text-center">
              <p className="font-serif text-xl text-stone-300">
                Location details coming soon.
              </p>
            </div>
          ) : (
            <div className="mt-16 grid gap-8 lg:grid-cols-2">
              {locations.map((location) => {
                const meta = getMeta(location);
                const locImage = extractLocationImage(location);
                const address = getMetafieldValue(
                  meta.address ?? meta.street_address
                );
                const city = getMetafieldValue(meta.city);
                const state = getMetafieldValue(meta.state);
                const zip = getMetafieldValue(meta.zip ?? meta.postal_code);
                const cityLine = [city, state, zip].filter(Boolean).join(', ');
                const phone = getMetafieldValue(
                  meta.phone ?? meta.phone_number
                );
                const email = getMetafieldValue(meta.email);
                const hours = getMetafieldValue(
                  meta.hours ??
                    meta.opening_hours ??
                    meta.business_hours ??
                    meta.operating_hours
                );
                const reservationInfo = getMetafieldValue(
                  meta.reservation_info ??
                    meta.reservation_notes ??
                    meta.reservation_policy ??
                    meta.reservations
                );
                const reservationUrl = getMetafieldValue(
                  meta.reservation_url ??
                    meta.reservation_link ??
                    meta.booking_url
                );

                return (
                  <div
                    key={location.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-950/90 shadow-xl"
                  >
                    {locImage && (
                      <div className="relative h-64 w-full overflow-hidden bg-stone-900">
                        <img
                          src={`${locImage}?w=1200&h=700&fit=crop&auto=format,compress`}
                          alt={location.title}
                          width={600}
                          height={350}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-8">
                      <div className="space-y-6">
                        <div>
                          <h3 className="font-serif text-2xl font-bold text-white">
                            {location.title}
                          </h3>
                          {address && (
                            <p className="mt-2 text-sm text-stone-300 whitespace-pre-line">
                              {address}
                            </p>
                          )}
                          {cityLine && (
                            <p className="text-sm text-stone-400">{cityLine}</p>
                          )}
                        </div>

                        <div className="grid gap-6 border-t border-stone-800/80 pt-6 sm:grid-cols-2">
                          {hours && (
                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                                Dining Hours
                              </h4>
                              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-300">
                                {hours}
                              </p>
                            </div>
                          )}

                          {(phone || email) && (
                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                                Direct Contact
                              </h4>
                              <div className="mt-2 space-y-1 text-sm text-stone-300">
                                {phone && (
                                  <p>
                                    <a
                                      href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                                      className="hover:text-amber-400 transition-colors"
                                    >
                                      {phone}
                                    </a>
                                  </p>
                                )}
                                {email && (
                                  <p>
                                    <a
                                      href={`mailto:${email}`}
                                      className="hover:text-amber-400 transition-colors"
                                    >
                                      {email}
                                    </a>
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {reservationInfo && (
                          <div className="rounded-xl border border-stone-800/90 bg-stone-900/60 p-4">
                            <h4 className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                              Reservation Information
                            </h4>
                            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-stone-300">
                              {reservationInfo}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-stone-800/80 pt-6">
                        {reservationUrl ? (
                          <a
                            href={reservationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-stone-950 transition hover:bg-amber-400"
                          >
                            Book Online
                          </a>
                        ) : (
                          <a
                            href="#reservations"
                            className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-stone-950 transition hover:bg-amber-400"
                          >
                            Reserve a Table
                          </a>
                        )}
                        {phone && (
                          <a
                            href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                            className="inline-flex items-center justify-center rounded-lg border border-stone-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-stone-200 transition hover:border-amber-500/50 hover:text-amber-300"
                          >
                            Call {phone}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Guest Reviews */}
      {reviews.length > 0 && (
        <section
          id="reviews"
          className="border-t border-stone-800/80 py-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                Guest Testimonials
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-5xl">
                Words From Our Table
              </h2>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review: Review) => {
                const meta = getMeta(review);
                const rating = getNumericValue(meta.rating ?? meta.stars, 5);
                const quote =
                  getMetafieldValue(
                    meta.review_text ??
                      meta.comment ??
                      meta.quote ??
                      meta.testimonial ??
                      meta.review ??
                      meta.content
                  ) ||
                  review.content ||
                  '';
                const reviewer =
                  getMetafieldValue(
                    meta.reviewer_name ??
                      meta.customer_name ??
                      meta.guest_name ??
                      meta.author ??
                      meta.name
                  ) || review.title;
                const visitDate = getMetafieldValue(
                  meta.date ?? meta.review_date ?? meta.visit_date
                );
                const rawLoc = meta.location;
                const locationTitle =
                  rawLoc &&
                  typeof rawLoc === 'object' &&
                  'title' in rawLoc &&
                  typeof (rawLoc as { title?: unknown }).title === 'string'
                    ? ((rawLoc as { title: string }).title)
                    : getMetafieldValue(rawLoc);

                return (
                  <blockquote
                    key={review.id}
                    className="flex flex-col justify-between rounded-2xl border border-stone-800 bg-stone-900/50 p-8"
                  >
                    <div>
                      <StarRating rating={rating} />
                      {review.title && review.title !== reviewer && (
                        <p className="mt-4 font-serif text-lg font-semibold text-stone-100">
                          &ldquo;{review.title}&rdquo;
                        </p>
                      )}
                      {quote && (
                        <p className="mt-3 text-sm leading-relaxed text-stone-300">
                          &ldquo;{quote}&rdquo;
                        </p>
                      )}
                    </div>

                    <footer className="mt-6 border-t border-stone-800/80 pt-4">
                      <div className="font-semibold text-stone-100">
                        {reviewer}
                      </div>
                      {(locationTitle || visitDate) && (
                        <div className="mt-0.5 text-xs text-stone-400">
                          {[locationTitle, visitDate].filter(Boolean).join(' • ')}
                        </div>
                      )}
                    </footer>
                  </blockquote>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Reservations Callout Banner */}
      <section
        id="reservations"
        className="border-t border-stone-800/80 bg-gradient-to-b from-stone-900/70 to-stone-950 py-24"
      >
        <div className="mx-auto max-w-4xl px-6 text-center lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            Reservations &amp; Private Dining
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Reserve Your Evening With Us
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-stone-300">
            Reservations are recommended for evening service and weekend dining.
            For parties of eight or more, or to inquire about private cellar
            dining rooms, please reach out directly to your preferred location.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            {primaryReservationUrl ? (
              <a
                href={primaryReservationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-stone-950 transition hover:bg-amber-400"
              >
                Book a Table Online
              </a>
            ) : (
              <a
                href="#locations"
                className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-stone-950 transition hover:bg-amber-400"
              >
                Select a Dining Room
              </a>
            )}
            {primaryPhone && (
              <a
                href={`tel:${primaryPhone.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center justify-center rounded-lg border border-stone-700 bg-stone-900 px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-stone-100 transition hover:border-amber-500/60 hover:text-amber-300"
              >
                Call {primaryPhone}
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}