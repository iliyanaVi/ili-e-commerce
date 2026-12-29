import { MemoryRouter, Route, Routes } from "react-router";
import {
  ProductNotFoundError,
  getProduct,
} from "@/features/products/api/productsApi";
// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import WishlistPage from "@/pages/WishlistPage/WishlistPage";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";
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

function renderWishlist(client = new QueryClient()) {
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <WishlistPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  useWishlistStore.setState({ items: [] });
  useCartStore.getState().clearCart();
  vi.resetAllMocks();
});

it("shows an empty state with a link to the shop without fetching products", () => {
  renderWishlist();
  expect(
    screen.getByRole("heading", { name: "Make room for your favourites." }),
  ).toBeTruthy();
  expect(
    screen.getByText(
      "Save the things you love and find them here whenever you're ready to shop.",
    ),
  ).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Explore the shop" }).getAttribute("href"),
  ).toBe("/shop");
  expect(getProduct).not.toHaveBeenCalled();
});

it("navigates to the shop from the empty state", async () => {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/wishlist"]}>
        <Routes>
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/shop" element={<h1>Shop page</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole("link", { name: "Explore the shop" }));
  expect(screen.getByRole("heading", { name: "Shop page" })).toBeTruthy();
});

it("fetches current details, adds them to the cart, and removes the item", async () => {
  useWishlistStore
    .getState()
    .toggleItem({ ...product, title: "Old product", price: 20 });
  let resolve!: (value: typeof product) => void;
  vi.mocked(getProduct).mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const user = userEvent.setup();
  renderWishlist();
  expect(screen.getByText("Loading product 1…")).toBeTruthy();
  await act(async () => resolve(product));

  const card = await screen.findByRole("article", { name: "Current product" });
  expect(within(card).getByText("$25.00")).toBeTruthy();
  expect(getProduct).toHaveBeenCalledWith(1, expect.any(AbortSignal));
  await user.click(
    within(card).getByRole("button", { name: "Add Current product to cart" }),
  );
  expect(useCartStore.getState().items).toEqual([
    { productId: product.id, quantity: 1 },
  ]);
  await user.click(
    within(card).getByRole("button", {
      name: "Remove Current product from favorites",
    }),
  );
  expect(useWishlistStore.getState().items).toEqual([]);
  expect(
    screen.getByRole("heading", { name: "Make room for your favourites." }),
  ).toBeTruthy();
});

it("lets users remove products that no longer exist", async () => {
  useWishlistStore.getState().toggleItem(product);
  vi.mocked(getProduct).mockRejectedValue(new ProductNotFoundError());
  const user = userEvent.setup();
  renderWishlist();

  expect((await screen.findByRole("alert")).textContent).toContain(
    "no longer available",
  );
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  await user.click(
    screen.getByRole("button", { name: "Remove product 1 from wishlist" }),
  );
  expect(useWishlistStore.getState().items).toEqual([]);
});

it("reports failed requests and retries without showing stale cached data", async () => {
  useWishlistStore.getState().toggleItem(product);
  const client = new QueryClient({
    defaultOptions: { queries: { retryDelay: 0 } },
  });
  client.setQueryData(["product", 1], { ...product, price: 20 });
  vi.mocked(getProduct).mockRejectedValue(new Error("Network error"));
  const user = userEvent.setup();
  renderWishlist(client);

  expect((await screen.findByRole("alert")).textContent).toContain(
    "Couldn’t load product 1",
  );
  expect(screen.queryByRole("article")).toBeNull();
  vi.mocked(getProduct).mockResolvedValue(product);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(
    within(await screen.findByRole("article")).getByText("$25.00"),
  ).toBeTruthy();
});

it("keeps other products available when one product is missing", async () => {
  useWishlistStore.getState().toggleItem(product);
  useWishlistStore.getState().toggleItem({ ...product, id: 2 });
  vi.mocked(getProduct).mockImplementation(async (id) => {
    if (id === 1) throw new ProductNotFoundError();
    return { ...product, id: 2, title: "Available product" };
  });
  renderWishlist();

  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(
    await screen.findByRole("article", { name: "Available product" }),
  ).toBeTruthy();
  expect(useWishlistStore.getState().items).toEqual([1, 2]);
});
