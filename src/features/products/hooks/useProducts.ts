import {
  getFeaturedProducts,
  getProducts,
} from "@/features/products/api/productsApi";

import { useQuery } from "@tanstack/react-query";

export function useProducts(
  limit: number | undefined = undefined,
  category: string | null = null,
) {
  return useQuery({
    queryKey: ["products", { limit, category }],
    queryFn: ({ signal }) =>
      getProducts(category ?? undefined, { limit, signal }),
    select: (data) => data.products,
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ["featuredProducts"],
    queryFn: ({ signal }) => getFeaturedProducts(signal),
    select: (data) => data.products,
  });
}
