/**
 * IDs from site settings end up inside <script> tags, so only accept
 * the exact formats Google issues.
 */
export function isValidGaMeasurementId(id: string | undefined): id is string {
  return !!id && /^G-[A-Z0-9]{4,20}$/.test(id);
}

export function isValidAdsenseClientId(id: string | undefined): id is string {
  return !!id && /^ca-pub-\d{10,20}$/.test(id);
}
