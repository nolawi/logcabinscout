export const SITE_URL: string;
export const SITE_TITLE: string;
export const SITE_DESCRIPTION: string;
export function serializeJson(value: unknown): string;
export function structuredData(listings: Array<{title: string; location: string; listingUrl?: string; statusLabel?: string}>): unknown;
export function cabinMeta(listing: { title: string; location: string; price: number; [key: string]: unknown }): { url: string; title: string; description: string };
export function cabinStructuredData(listing: unknown): unknown;
