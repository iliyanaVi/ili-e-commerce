import type {
  Category,
  ProductPayload,
  ProductsResponse,
} from "@/features/products/types/ProductTypes";

import type { Product } from "@/shared/types/types";

export class ProductNotFoundError extends Error {
  constructor() {
    super("Product not found");
    this.name = "ProductNotFoundError";
  }
}

export const getProducts = async (
  category?: string,
  { limit = 0, skip = 0, signal }: ProductPayload = {},
): Promise<ProductsResponse> => {
  const base = category
    ? `https://dummyjson.com/products/category/${encodeURIComponent(category)}`
    : "https://dummyjson.com/products";
  const response = await fetch(`${base}?limit=${limit}&skip=${skip}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch products: HTTP ${response.status}`);
  }
  return response.json();
};

export const getProduct = async (
  id: number,
  signal?: AbortSignal,
): Promise<Product> => {
  const response = await fetch(`https://dummyjson.com/products/${id}`, {
    signal,
  });
  if (response.status === 404) {
    throw new ProductNotFoundError();
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch product: HTTP ${response.status}`);
  }
  return response.json();
};

export const getFeaturedProducts = async (
  signal?: AbortSignal,
): Promise<ProductsResponse> => {
  const response = await fetch(
    "https://dummyjson.com/products/search?q=feat&limit=4",
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch products: HTTP ${response.status}`);
  }
  return response.json();
};

export const getProductCategories = async (
  signal?: AbortSignal,
): Promise<Category[]> => {
  const response = await fetch("https://dummyjson.com/products/categories", {
    signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch categories HTTP ${response.status}`);
  }
  return response.json();
};
