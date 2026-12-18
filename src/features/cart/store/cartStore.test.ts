// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";

import type { Product } from "@/features/products/types/ProductTypes";
import { useCartStore } from "./cartStore";

const product: Product = {
  id: 1,
  title: "Test product",
  category: "beauty",
  price: 20,
  thumbnail: "https://example.com/product.jpg",
  description: "A useful product",
};

afterEach(() => {
  useCartStore.getState().clearCart();
  localStorage.removeItem("cart");
});

it("stores the complete product, increments quantity and updates its snapshot", () => {
  useCartStore.getState().addItem(product);
  const updatedProduct = { ...product, price: 25 };
  useCartStore.getState().addItem(updatedProduct);
  expect(useCartStore.getState().items).toEqual([
    { product: updatedProduct, quantity: 2 },
  ]);

  useCartStore.getState().setQuantity(product.id, 3);
  useCartStore.getState().setQuantity(product.id, 0);
  expect(useCartStore.getState().items[0]?.quantity).toBe(3);
  useCartStore.getState().removeItem(product.id);
  expect(useCartStore.getState().items).toEqual([]);
});

it("persists product details and rehydrates the cart", async () => {
  useCartStore.getState().addItem(product);
  expect(
    JSON.parse(localStorage.getItem("cart") ?? "null").state.items,
  ).toEqual([{ product, quantity: 1 }]);

  useCartStore.setState({ items: [] });
  localStorage.setItem(
    "cart",
    JSON.stringify({
      state: { items: [{ product, quantity: 2 }] },
      version: 0,
    }),
  );
  await useCartStore.persist.rehydrate();
  expect(useCartStore.getState().items).toEqual([{ product, quantity: 2 }]);
});

it("adds an explicit quantity to new and existing items", () => {
  useCartStore.getState().addItem(product, 3);
  expect(useCartStore.getState().items).toEqual([{ product, quantity: 3 }]);

  useCartStore.getState().addItem(product, 2);
  useCartStore.getState().addItem(product);
  expect(useCartStore.getState().items).toEqual([{ product, quantity: 6 }]);
  expect(JSON.parse(localStorage.getItem("cart") ?? "null").state.items).toEqual([
    { product, quantity: 6 },
  ]);
});

it("rejects invalid quantities without changing the cart", () => {
  useCartStore.getState().addItem(product);
  for (const quantity of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => useCartStore.getState().addItem(product, quantity)).toThrow(RangeError);
  }
  expect(() =>
    useCartStore.getState().addItem(product, Number.MAX_SAFE_INTEGER),
  ).toThrow(RangeError);
  expect(useCartStore.getState().items).toEqual([{ product, quantity: 1 }]);
});
