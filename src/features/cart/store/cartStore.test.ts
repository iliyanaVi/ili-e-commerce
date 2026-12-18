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
