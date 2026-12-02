import { Listing } from '../types';

/**
 * Generates an SEO-friendly slug from title, id, and optional city
 * E.g. "iPhone 14 Pro Max 256GB" + "ad-101" -> "iphone-14-pro-max-256gb-ad-101"
 */
export function generateListingSlug(listing: { id: string; title: string; city?: string }): string {
  const cleanTitle = listing.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .replace(/[^a-z0-9\s-]/g, '') // remove special chars
    .trim()
    .replace(/\s+/g, '-');

  return `${cleanTitle || 'annonce'}-${listing.id}`;
}

/**
 * Extracts the ID from a slug like "iphone-14-pro-max-256gb-ad-101" or handles direct "ad-101"
 */
export function extractIdFromSlug(slugOrId: string): string {
  if (!slugOrId) return '';
  // Check if string ends with an id pattern like "-ad-12345" or "-ad-timestamp"
  const match = slugOrId.match(/(ad-\d+)$/);
  if (match) {
    return match[1];
  }
  // If it's already an id like "ad-101"
  if (slugOrId.startsWith('ad-')) {
    return slugOrId;
  }
  return slugOrId;
}

/**
 * Builds the canonical URL path for a listing
 */
export function getListingPath(listing: Listing): string {
  const slug = generateListingSlug(listing);
  return `/annonce/${slug}`;
}
