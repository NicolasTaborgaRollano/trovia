import { API_ORIGIN } from "@/services/api";

type CatalogProduct = {
  categoria?: unknown;
  precio?: unknown;
  precio_oferta?: unknown;
};

export function normalizeCatalogLabel(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function getUniqueProductCategories(
  products: readonly CatalogProduct[]
): string[] {
  const categories = new Map<string, string>();

  for (const product of products) {
    if (typeof product.categoria !== "string") {
      continue;
    }

    const label = product.categoria.trim();
    const key = normalizeCatalogLabel(label);

    if (label && key && !categories.has(key)) {
      categories.set(key, label);
    }
  }

  return Array.from(categories.values());
}

export function getFinitePrice(value: unknown): number | null {
  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    return null;
  }

  if (typeof value === "string" && !value.trim()) {
    return null;
  }

  const price = Number(value);

  return Number.isFinite(price) && price >= 0
    ? price
    : null;
}

export function getProductOfferPrice(
  product: CatalogProduct
): number | null {
  return getFinitePrice(product.precio_oferta);
}

export function getProductPrice(
  product: CatalogProduct
): number | null {
  return (
    getProductOfferPrice(product) ??
    getFinitePrice(product.precio)
  );
}

export function resolveCommerceImageUrl(
  value?: string | null
): string | null {
  const source = value?.trim();

  if (!source) {
    return null;
  }

  try {
    const url = new URL(source, API_ORIGIN + "/");

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}
