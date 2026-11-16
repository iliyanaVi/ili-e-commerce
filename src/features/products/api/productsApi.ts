import type {
  Category,
  Product,
  ProductPayload,
  ProductsResponse,
} from "@/features/products/types/ProductTypes";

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

export const getProduct = async (id: number): Promise<Product> => {
  const response = await fetch(`https://dummyjson.com/products/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch product: HTTP ${response.status}`);
  }
  return response.json();
};

export const getFeaturedProducts = async (
  signal?: AbortSignal,
): Promise<ProductsResponse> => {
  const response = await fetch(
    "https://dummyjson.com/products/search?q=feat&limit=6",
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
