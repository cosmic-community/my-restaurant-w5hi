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

export function formatPrice(field: unknown): string {
  if (field === null || field === undefined || field === '') return '';
  if (typeof field === 'number') {
    return Number.isInteger(field) ? `$${field}` : `$${field.toFixed(2)}`;
  }
  const raw = getMetafieldValue(field).trim();
  if (!raw) return '';
  if (raw.startsWith('$')) return raw;
  const numeric = Number.parseFloat(raw);
  if (!Number.isNaN(numeric)) {
    return Number.isInteger(numeric) ? `$${numeric}` : `$${numeric.toFixed(2)}`;
  }
  return raw;
}

export function getDietaryList(field: unknown): string[] {
  if (!field) return [];
  if (Array.isArray(field)) {
    return field
      .map((entry) => getMetafieldValue(entry).trim())
      .filter((val) => val.length > 0);
  }
  if (typeof field === 'string') {
    return field
      .split(',')
      .map((entry) => entry.trim())
      .filter((val) => val.length > 0);
  }
  const single = getMetafieldValue(field).trim();
  return single ? [single] : [];
}

export function isSignatureCut(field: unknown): boolean {
  if (typeof field === 'boolean') return field;
  const normalized = getMetafieldValue(field).trim().toLowerCase();
  return normalized === 'true' || normalized === 'yes' || normalized === '1';
}