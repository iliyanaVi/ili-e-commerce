// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";

import { useWishlistStore } from "./wishlistStore";

const product = {
  id: 1,
  title: "Test product",
  category: "beauty",
  price: 20,
  thumbnail: "https://example.com/product.jpg",
};

afterEach(() => {
  useWishlistStore.setState({ items: [] });
  localStorage.removeItem("wishlist");
});

it("toggles products by ID, even when passed different product objects", () => {
  const other = { ...product, id: 2 };
  useWishlistStore.getState().toggleItem(product);
  useWishlistStore.getState().toggleItem(other);
  expect(useWishlistStore.getState().hasItem({ ...product })).toBe(true);

  useWishlistStore.getState().toggleItem({ ...product, price: 25 });
  expect(useWishlistStore.getState().items).toEqual([other.id]);
  expect(useWishlistStore.getState().hasItem(product)).toBe(false);
});

it("migrates saved product snapshots to unique IDs and persists them", async () => {
  const other = { ...product, id: 2 };
  localStorage.setItem(
    "wishlist",
    JSON.stringify({
      state: { items: [product, other, { ...product, price: 99 }] },
      version: 0,
    }),
  );
  await useWishlistStore.persist.rehydrate();

  expect(useWishlistStore.getState().items).toEqual([1, 2]);
  expect(JSON.parse(localStorage.getItem("wishlist") ?? "null")).toEqual({
    state: { items: [1, 2] },
    version: 1,
  });
  expect(useWishlistStore.getState().hasItem({ ...product })).toBe(true);
  useWishlistStore.getState().toggleItem({ ...product });
  expect(useWishlistStore.getState().items).toEqual([2]);
  expect(
    JSON.parse(localStorage.getItem("wishlist") ?? "null").state.items,
  ).toEqual([2]);
});

it("rehydrates stored IDs without migrating them again", async () => {
  localStorage.setItem(
    "wishlist",
    JSON.stringify({ state: { items: [1, 2] }, version: 1 }),
  );
  await useWishlistStore.persist.rehydrate();
  expect(useWishlistStore.getState().items).toEqual([1, 2]);
  useWishlistStore.getState().removeItem(1);
  expect(useWishlistStore.getState().items).toEqual([2]);
});

it("migrates a legacy wishlist when the store is first created", async () => {
  localStorage.setItem(
    "wishlist",
    JSON.stringify({ state: { items: [product] }, version: 0 }),
  );
  vi.resetModules();
  const { useWishlistStore: restoredStore } = await import("./wishlistStore");

  expect(restoredStore.getState().items).toEqual([1]);
  expect(JSON.parse(localStorage.getItem("wishlist") ?? "null")).toEqual({
    state: { items: [1] },
    version: 1,
  });
});

it("reports invalid legacy data without overwriting it", async () => {
  const stored = JSON.stringify({
    state: { items: [{ id: "invalid" }] },
    version: 0,
  });
  localStorage.setItem("wishlist", stored);
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    await useWishlistStore.persist.rehydrate();
    expect(log).toHaveBeenCalledWith(
      "Failed to restore wishlist:",
      expect.any(Error),
    );
    expect(localStorage.getItem("wishlist")).toBe(stored);
  } finally {
    log.mockRestore();
  }
});
