import type { Product } from "@/shared/types/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: number;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
          throw new RangeError(
            "Cart quantity must be a positive safe integer.",
          );
        }

        set((state) => {
          const existing = state.items.find(
            (item) => item.productId === product.id,
          );

          if (existing && !Number.isSafeInteger(existing.quantity + quantity)) {
            throw new RangeError(
              "Cart quantity exceeds the safe integer limit.",
            );
          }

          return {
            items: existing
              ? state.items.map((item) =>
                  item.productId === product.id
                    ? { ...item, quantity: item.quantity + quantity }
                    : item,
                )
              : [...state.items, { productId: product.id, quantity }],
          };
        });
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId &&
            Number.isSafeInteger(quantity) &&
            quantity > 0
              ? { ...item, quantity }
              : item,
          ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.error("Failed to restore cart:", error);
      },
    },
  ),
);
