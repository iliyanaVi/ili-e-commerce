import {
  getFeaturedProducts,
  getProducts,
} from "@/features/products/api/productsApi";

import { useQuery } from "@tanstack/react-query";

export function useProducts(limit: number) {
  return useQuery({
    queryKey: ["products", { limit }],
    queryFn: ({ signal }) => getProducts(undefined, { limit, signal }),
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
