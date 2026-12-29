import type { Product } from "@/shared/types/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistState = {
  items: number[];
  toggleItem: (item: Product) => void;
  removeItem: (id: number) => void;
  hasItem: (item: Product) => boolean;
};

function migrateWishlist(persistedState: unknown, version: number) {
  if (
    version !== 0 ||
    typeof persistedState !== "object" ||
    persistedState === null ||
    !("items" in persistedState) ||
    !Array.isArray(persistedState.items)
  ) {
    throw new Error("Cannot migrate the saved wishlist.");
  }

  const ids = persistedState.items.map((item: unknown) => {
    if (
      typeof item !== "object" ||
      item === null ||
      !("id" in item) ||
      typeof item.id !== "number" ||
      !Number.isSafeInteger(item.id) ||
      item.id <= 0
    ) {
      throw new Error("Cannot migrate an invalid wishlist product.");
    }
    return item.id;
  });
  return { items: [...new Set(ids)] };
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (item: Product) =>
        set((state) => ({
          items: state.items.includes(item.id)
            ? state.items.filter((id) => id !== item.id)
            : [...state.items, item.id],
        })),
      removeItem: (id: number) =>
        set((state) => ({
          items: state.items.filter((itemId) => itemId !== id),
        })),
      hasItem: (item: Product) => get().items.includes(item.id),
    }),
    {
      name: "wishlist",
      version: 1,
      partialize: (state) => ({ items: state.items }),
      migrate: migrateWishlist,
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.error("Failed to restore wishlist:", error);
      },
    },
  ),
);
