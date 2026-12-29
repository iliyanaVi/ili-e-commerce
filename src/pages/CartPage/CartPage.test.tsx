import {
  ProductNotFoundError,
  getProduct,
} from "@/features/products/api/productsApi";
// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import CartPage from "./CartPage";
import { MemoryRouter } from "react-router";
import { useCartStore } from "@/features/cart/store/cartStore";
import userEvent from "@testing-library/user-event";

vi.mock("@/features/products/api/productsApi", async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import("@/features/products/api/productsApi")
    >();
  return { ...original, getProduct: vi.fn() };
});

const product = {
  id: 1,
  title: "Current product",
  category: "beauty",
  price: 25,
  thumbnail: "https://example.com/product.jpg",
};

function renderCart(client = new QueryClient()) {
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  useCartStore.getState().clearCart();
  vi.resetAllMocks();
});

it("shows a decorative bag illustration when the cart is empty", () => {
  renderCart();
  const emptyCart = screen.getByRole("region", {
    name: "Your shopping bag is empty",
  });
  expect(emptyCart.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
  expect(
    within(emptyCart)
      .getByRole("link", { name: "Continue shopping" })
      .getAttribute("href"),
  ).toBe("/shop");
});

it("fetches current prices and updates subtotal as quantities change", async () => {
  localStorage.setItem(
    "cart",
    JSON.stringify({
      state: { items: [{ product: { ...product, price: 10 }, quantity: 2 }] },
      version: 0,
    }),
  );
  await useCartStore.persist.rehydrate();
  let resolve!: (value: typeof product) => void;
  vi.mocked(getProduct).mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const user = userEvent.setup();
  renderCart();
  expect(screen.getByText("Loading product 1…")).toBeTruthy();
  expect(screen.getByText("Loading prices…")).toBeTruthy();
  expect(screen.queryByText("$20.00")).toBeNull();

  await act(async () => resolve(product));
  expect(
    await screen.findByRole("heading", { name: "Current product" }),
  ).toBeTruthy();
  expect(screen.getByText("$50.00")).toBeTruthy();
  expect(getProduct).toHaveBeenCalledWith(1, expect.any(AbortSignal));
  await user.click(screen.getByRole("button", { name: "Increase quantity" }));
  expect(screen.getByText("$75.00")).toBeTruthy();
  expect(useCartStore.getState().items).toEqual([
    { productId: 1, quantity: 3 },
  ]);
  await user.click(screen.getByRole("button", { name: "Decrease quantity" }));
  expect(screen.getByText("$50.00")).toBeTruthy();
});

it("does not show a partial subtotal when an item is unavailable", async () => {
  useCartStore.getState().addItem(product);
  useCartStore.getState().addItem({ ...product, id: 2 });
  vi.mocked(getProduct).mockImplementation(async (id) => {
    if (id === 2) throw new ProductNotFoundError();
    return product;
  });
  const user = userEvent.setup();
  renderCart();
  expect(
    await screen.findByRole("heading", { name: "Current product" }),
  ).toBeTruthy();
  expect((await screen.findByRole("alert")).textContent).toContain(
    "no longer available",
  );
  expect(screen.getByText("Unavailable until all products load")).toBeTruthy();
  await user.click(
    screen.getByRole("button", { name: "Remove product 2 from cart" }),
  );
  expect(screen.getAllByText("$25.00")).toHaveLength(2);
  expect(useCartStore.getState().items).toEqual([
    { productId: 1, quantity: 1 },
  ]);
});

it("reports failures, hides cached prices and retries", async () => {
  useCartStore.getState().addItem(product);
  const client = new QueryClient({
    defaultOptions: { queries: { retryDelay: 0 } },
  });
  client.setQueryData(["product", 1], { ...product, price: 10 });
  vi.mocked(getProduct).mockRejectedValue(new Error("Network error"));
  const user = userEvent.setup();
  renderCart(client);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Couldn’t load product 1",
  );
  expect(screen.queryByText("$10.00")).toBeNull();
  expect(screen.getByText("Unavailable until all products load")).toBeTruthy();
  vi.mocked(getProduct).mockResolvedValue(product);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  const summary = screen.getByRole("complementary", { name: "Order summary" });
  expect(await within(summary).findByText("$25.00")).toBeTruthy();
});

it("allows removing an item while its request is loading", async () => {
  useCartStore.getState().addItem(product);
  vi.mocked(getProduct).mockReturnValue(new Promise(() => {}));
  const user = userEvent.setup();
  renderCart();
  await user.click(
    screen.getByRole("button", { name: "Remove product 1 from cart" }),
  );
  expect(
    screen.getByRole("heading", { name: "Your shopping bag is empty" }),
  ).toBeTruthy();
});
