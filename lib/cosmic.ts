import { createBucketClient } from '@cosmicjs/sdk';
import { getCosmic } from '@/lib/cosmic-preview';
import type { Location, MenuCategory, MenuItem, Review } from '@/types';

export const cosmic = createBucketClient({
  bucketSlug: process.env.COSMIC_BUCKET_SLUG as string,
  readKey: process.env.COSMIC_READ_KEY as string,
  writeKey: process.env.COSMIC_WRITE_KEY as string,
});

function hasStatus(error: unknown): error is { status: number } {
  return typeof error === 'object' && error !== null && 'status' in error;
}

export function getMetafieldValue(field: unknown): string {
  if (field === null || field === undefined) return '';
  if (typeof field === 'string') return field;
  if (typeof field === 'number' || typeof field === 'boolean') return String(field);
  if (typeof field === 'object' && field !== null && 'value' in field) {
    return String((field as { value: unknown }).value);
  }
  if (typeof field === 'object' && field !== null && 'key' in field) {
    return String((field as { key: unknown }).key);
  }
  return '';
}

export function getNumericValue(field: unknown, fallback = 0): number {
  if (typeof field === 'number' && !Number.isNaN(field)) return field;
  const str = getMetafieldValue(field).replace(/[^0-9.-]+/g, '');
  const parsed = Number.parseFloat(str);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function getDateValue(item: {
  published_at?: string | null;
  modified_at?: string | null;
  created_at?: string | null;
}): number {
  const raw = item.published_at || item.modified_at || item.created_at;
  const time = raw ? Date.parse(raw) : Number.NaN;
  return Number.isNaN(time) ? 0 : time;
}

export async function getMenuCategories(): Promise<MenuCategory[]> {
  try {
    const { cosmic: client, previewToken } = await getCosmic();
    const query = client.objects
      .find({ type: 'menu-categories' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at', 'modified_at'])
      .depth(1);

    const response = previewToken ? await query.status('any') : await query;
    const categories = (response.objects || []) as MenuCategory[];

    return categories.sort((a, b) => {
      const orderA = getNumericValue(a.metadata?.display_order, 999);
      const orderB = getNumericValue(b.metadata?.display_order, 999);
      if (orderA !== orderB) return orderA - orderB;
      return a.title.localeCompare(b.title);
    });
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch menu categories');
  }
}

export async function getMenuItems(): Promise<MenuItem[]> {
  try {
    const { cosmic: client, previewToken } = await getCosmic();
    const query = client.objects
      .find({ type: 'menu-items' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at', 'modified_at'])
      .depth(1);

    const response = previewToken ? await query.status('any') : await query;
    const items = (response.objects || []) as MenuItem[];

    return items.sort((a, b) => {
      const sigA = Boolean(a.metadata?.signature_cut) ? 0 : 1;
      const sigB = Boolean(b.metadata?.signature_cut) ? 0 : 1;
      if (sigA !== sigB) return sigA - sigB;
      return getNumericValue(b.metadata?.price, 0) - getNumericValue(a.metadata?.price, 0);
    });
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch menu items');
  }
}

export async function getLocations(): Promise<Location[]> {
  try {
    const { cosmic: client, previewToken } = await getCosmic();
    const query = client.objects
      .find({ type: 'locations' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at', 'modified_at'])
      .depth(1);

    const response = previewToken ? await query.status('any') : await query;
    const locations = (response.objects || []) as Location[];

    return locations.sort((a, b) => a.title.localeCompare(b.title));
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    console.error('getLocations failed:', error);
    throw new Error('Failed to fetch locations');
  }
}

export async function getReviews(): Promise<Review[]> {
  try {
    const { cosmic: client, previewToken } = await getCosmic();
    const query = client.objects
      .find({ type: 'reviews' })
      .props(['id', 'title', 'slug', 'metadata', 'created_at', 'modified_at'])
      .depth(1);

    const response = previewToken ? await query.status('any') : await query;
    const reviews = (response.objects || []) as Review[];

    return reviews.sort((a, b) => {
      const ratingDiff =
        getNumericValue(b.metadata?.rating, 5) - getNumericValue(a.metadata?.rating, 5);
      if (ratingDiff !== 0) return ratingDiff;
      return getDateValue(b) - getDateValue(a);
    });
  } catch (error) {
    if (hasStatus(error) && error.status === 404) {
      return [];
    }
    throw new Error('Failed to fetch reviews');
  }
}