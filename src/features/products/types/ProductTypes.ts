import type { Product } from "@/shared/types/types";
export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface Category {
  slug: string;
  name: string;
  url: string;
}

export interface ProductPayload {
  limit?: number;
  skip?: number;
  signal?: AbortSignal;
}
