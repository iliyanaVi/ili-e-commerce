import type { Product } from "@/features/products/types/ProductTypes";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  product: Product;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product) =>
        set((state) => {
          const existing = state.items.some(
            (item) => item.product.id === product.id,
          );

          return {
            items: existing
              ? state.items.map((item) =>
                  item.product.id === product.id
                    ? { ...item, product, quantity: item.quantity + 1 }
                    : item,
                )
              : [...state.items, { product, quantity: 1 }],
          };
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        })),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId &&
            Number.isInteger(quantity) &&
            quantity > 0
              ? { ...item, quantity }
              : item,
          ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    { name: "cart" },
  ),
);
