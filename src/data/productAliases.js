// Known legacy spelling only; never fuzzy-match sizes, variants or other products.
// This comparison does not change the exact name/SKU reservation keys in Firebase.
export function comparableProductName(value) {
  const name = String(value ?? '').replace(/[ \t\r\n]+/g, ' ').trim().toLowerCase();
  return name === 'thumbs up soft drink 250ml' ? 'thums up soft drink 250ml' : name;
}
