// Pure helpers (ported from main.js)

export function formatPrice(n) {
  if (!n && n !== 0) return '';
  return '₹' + Number(n).toLocaleString('en-IN');
}

export function locationLine(listing) {
  return [listing.village, listing.block, listing.district, listing.state].filter(Boolean).join(', ');
}

export function telHref(phone) {
  return 'tel:' + String(phone || '').replace(/[^0-9+]/g, '');
}
