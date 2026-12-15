export function parsePrice(priceText: string): number {
  const match = /^\$(\d+(?:\.\d{1,2})?)$/.exec(priceText.trim());

  if (!match) {
    throw new Error(`Unable to parse product price: ${priceText}`);
  }

  return Number(match[1]);
}
