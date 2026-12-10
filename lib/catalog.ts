import catalogData from "@/data/catalog.json";

export interface Category {
  id: number;
  name: string;
  parent: number | null;
  order: number;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  path: string;
  createdAt: string | null;
  shortDescription: string;
  categories: number[];
  price: number | null;
  sale: number | null;
  featured: boolean;
  images: string[];
}

export interface CatalogSnapshot {
  source: string;
  capturedAt: string;
  sourceTotal: number;
  categories: Category[];
  products: Product[];
}

export const catalog = catalogData as CatalogSnapshot;

export const GIFT_SET_CAT_ID = 254270;
export const DIFFUSER_CAT_ID = 254272;
export const CAR_CAT_ID = 254274;
export const REFILL_CAT_ID = 254296;

export const topCategories: Category[] = catalog.categories.filter(
  (c) => c.parent === null && c.id !== 277282
);

export const giftSets: Product[] = catalog.products.filter(
  (p) => p.categories.includes(GIFT_SET_CAT_ID) && p.images.length > 0
);

export const seasonalDiffusers: Product[] = [752191, 987225, 890605, 835282]
  .map((id) => catalog.products.find((p) => p.id === id))
  .filter((p): p is Product => Boolean(p));

export function effectivePrice(p: Product): number {
  return p.sale ?? p.price ?? 0;
}

export function formatMnt(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return "Үнэ лавлах";
  return `${amount.toLocaleString("en-US")} ₮`;
}

export function productUrl(p: Product): string {
  return `${catalog.source}${p.path}`;
}

export function categoryName(id: number): string {
  return catalog.categories.find((c) => c.id === id)?.name ?? "";
}
