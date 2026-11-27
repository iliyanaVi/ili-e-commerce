import { getProductCategories } from "@/features/products/api/productsApi";
import { useQuery } from "@tanstack/react-query";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => getProductCategories(signal),
    staleTime: Infinity,
  });
}
