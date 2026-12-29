// @vitest-environment jsdom
import { MemoryRouter, Route, Routes, matchRoutes } from "react-router";
import {
  ProductNotFoundError,
  getFeaturedProducts,
  getProduct,
  getProducts,
} from "@/features/products/api/productsApi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import Header from "@/shared/components/Header/Header";
import NewProducts from "@/features/home/NewProducts/NewProducts";
import type { Product } from "@/shared/types/types";
import ProductPage from "./ProductPage";
import WishlistPage from "@/pages/WishlistPage/WishlistPage";
import { router } from "@/router";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";
import userEvent from "@testing-library/user-event";

vi.mock("@/features/products/api/productsApi", async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import("@/features/products/api/productsApi")
    >();
  return {
    ...original,
    getProduct: vi.fn(),
    getProducts: vi.fn(),
    getFeaturedProducts: vi.fn(),
  };
});

const product: Product = {
  id: 1,
  title: "Test product",
  category: "beauty",
  price: 20,
  thumbnail: "https://example.com/thumb.jpg",
  images: ["https://example.com/one.jpg", "https://example.com/two.jpg"],
  description: "A useful product",
  brand: "Example",
  rating: 4.5,
  stock: 3,
  discountPercentage: 10,
};
const related: Product = {
  id: 2,
  title: "Related item",
  category: "beauty",
  thumbnail: "https://example.com/related.jpg",
  price: 12,
};

beforeEach(() => {
  vi.mocked(getProduct).mockResolvedValue(product);
  vi.mocked(getProducts).mockResolvedValue({
    products: [product, related],
    total: 2,
    skip: 0,
    limit: 2,
  });
});

afterEach(() => {
  cleanup();
  useCartStore.getState().clearCart();
  useWishlistStore.setState({ items: [] });
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

function renderPage(path = "/products/1") {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/products/:productId" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

it("registers the product route and keeps the old route", async () => {
  expect(router.basename).toBe("/ili-e-commerce/");
  expect(
    matchRoutes(
      router.routes,
      "/ili-e-commerce/products/1",
      router.basename,
    )?.at(-1)?.params.productId,
  ).toBe("1");
  const match = matchRoutes(router.routes, "/products/1")?.at(-1);
  expect(match?.params.productId).toBe("1");
  if (typeof match?.route.lazy !== "function")
    throw new Error("Missing product route");
  expect((await match.route.lazy()).Component).toBe(ProductPage);
  expect(matchRoutes(router.routes, "/shop/1")?.at(-1)?.route.path).toBe(
    "shop/:productId",
  );
});

it("registers cart and wishlist routes and navigation", () => {
  expect(matchRoutes(router.routes, "/cart")?.at(-1)?.route.path).toBe("cart");
  expect(matchRoutes(router.routes, "/wishlist")?.at(-1)?.route.path).toBe(
    "wishlist",
  );
  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  );
  expect(screen.getByRole("link", { name: "Cart (0)" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Wishlist (0)" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Profile" })).toBeTruthy();
  act(() => {
    useCartStore.getState().addItem(product);
    useCartStore.getState().addItem(product);
  });
  expect(screen.getByRole("link", { name: "Cart (2)" })).toBeTruthy();
});

it("shows details, related products and supports keyboard gallery controls", async () => {
  const user = userEvent.setup();
  renderPage();
  expect(
    await screen.findByRole("heading", { name: "Test product" }),
  ).toBeTruthy();
  expect(getProduct).toHaveBeenCalledWith(1, expect.any(AbortSignal));
  expect(screen.getByText("A useful product")).toBeTruthy();
  expect(screen.getByText("Brand: Example")).toBeTruthy();
  expect(screen.getByText("$20.00")).toBeTruthy();
  expect(screen.getByLabelText("Rated 4.5 out of 5")).toBeTruthy();
  expect(screen.getByText("In stock: 3 available")).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "← Back to Beauty" }).getAttribute("href"),
  ).toBe("/categories/beauty");
  expect(
    await screen.findByRole("article", { name: "Related item" }),
  ).toBeTruthy();
  expect(screen.queryByRole("article", { name: "Test product" })).toBeNull();
  expect(getProducts).toHaveBeenCalledWith(
    "beauty",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );

  screen.getByRole("button", { name: "Show image 2 of 2" }).focus();
  await user.keyboard("{Enter}");
  expect(screen.getByAltText("Test product, 2 of 2").getAttribute("src")).toBe(
    product.images![1],
  );
  expect(
    screen
      .getByRole("button", { name: "Show image 2 of 2" })
      .getAttribute("aria-pressed"),
  ).toBe("true");
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Add to wishlist" })).toBeTruthy();
});

it("updates quantity within stock limits and toggles the wishlist UI", async () => {
  const user = userEvent.setup();
  renderPage();
  const decrease = await screen.findByRole("button", {
    name: "Decrease quantity",
  });
  const increase = screen.getByRole("button", { name: "Increase quantity" });
  expect(decrease.hasAttribute("disabled")).toBe(true);
  await user.click(increase);
  await user.click(increase);
  expect(
    screen.getByLabelText("Quantity", { selector: "output" }).textContent,
  ).toBe("3");
  expect(increase.hasAttribute("disabled")).toBe(true);
  await user.click(decrease);
  expect(
    screen.getByLabelText("Quantity", { selector: "output" }).textContent,
  ).toBe("2");
  const wishlist = screen.getByRole("button", { name: "Add to wishlist" });
  expect(wishlist.querySelector("svg")?.getAttribute("fill")).toBe("none");
  await user.click(wishlist);
  expect(wishlist.getAttribute("aria-pressed")).toBe("true");
  expect(wishlist.textContent).toContain("Remove from wishlist");
  expect(wishlist.querySelector("svg")?.getAttribute("fill")).toBe("darkred");
  expect(useWishlistStore.getState().items).toEqual([product.id]);
  await user.click(wishlist);
  expect(wishlist.getAttribute("aria-pressed")).toBe("false");
  expect(wishlist.querySelector("svg")?.getAttribute("fill")).toBe("none");
  expect(useWishlistStore.getState().items).toEqual([]);
});

it("reflects wishlist changes made elsewhere for the same product ID", async () => {
  useWishlistStore.getState().toggleItem({ ...product });
  renderPage();
  const button = await screen.findByRole("button", {
    name: "Remove from wishlist",
  });
  expect(button.getAttribute("aria-pressed")).toBe("true");

  act(() => useWishlistStore.getState().toggleItem({ ...product }));
  expect(button.textContent).toContain("Add to wishlist");
  expect(button.getAttribute("aria-pressed")).toBe("false");
});

it("keeps the home card, product page and wishlist in sync", async () => {
  vi.mocked(getFeaturedProducts).mockResolvedValue({
    products: [{ ...product }],
    total: 1,
    skip: 0,
    limit: 6,
  });
  const user = userEvent.setup();
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MemoryRouter initialEntries={["/products/1"]}>
        <NewProducts />
        <WishlistPage />
        <Routes>
          <Route path="/products/:productId" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const add = await screen.findByRole("button", {
    name: "Add Test product to favorites",
  });
  await screen.findByRole("button", { name: "Add to wishlist" });
  await user.click(add);
  expect(
    screen
      .getByRole("button", { name: "Remove from wishlist" })
      .getAttribute("aria-pressed"),
  ).toBe("true");
  const wishlist = screen.getByText("Your wishlist").parentElement!;
  expect(
    await within(wishlist).findByRole("article", { name: "Test product" }),
  ).toBeTruthy();

  await user.click(
    screen.getByRole("button", { name: "Remove from wishlist" }),
  );
  expect(
    screen
      .getByRole("button", { name: "Add Test product to favorites" })
      .querySelector("svg")
      ?.getAttribute("fill"),
  ).toBe("none");
  expect(
    screen.getByText("Your wishlist").parentElement?.textContent,
  ).not.toContain("Test product");
});

it("adds the selected quantity to new and existing cart items", async () => {
  const user = userEvent.setup();
  renderPage();
  const increase = await screen.findByRole("button", {
    name: "Increase quantity",
  });
  await user.click(increase);
  await user.click(increase);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(useCartStore.getState().items).toEqual([
    { productId: product.id, quantity: 3 },
  ]);

  await user.click(screen.getByRole("button", { name: "Decrease quantity" }));
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(useCartStore.getState().items).toEqual([
    { productId: product.id, quantity: 5 },
  ]);
});

it("switches between product information tabs with mouse and keyboard", async () => {
  vi.mocked(getProduct).mockResolvedValue({
    ...product,
    reviews: [{ rating: 5, comment: "Works well", reviewerName: "Alex" }],
  });
  const user = userEvent.setup();
  renderPage();
  const description = await screen.findByRole("tab", { name: "Description" });
  const reviews = screen.getByRole("tab", { name: "Reviews (1)" });
  expect(description.getAttribute("aria-selected")).toBe("true");
  expect(
    screen.getByRole("tabpanel", { name: "Description" }).textContent,
  ).toContain("A useful product");
  description.focus();
  await user.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(reviews);
  expect(reviews.getAttribute("aria-selected")).toBe("true");
  const panel = screen.getByRole("tabpanel", { name: "Reviews (1)" });
  expect(within(panel).getByText("Alex")).toBeTruthy();
  expect(within(panel).getByText("Works well")).toBeTruthy();
  expect(within(panel).getByLabelText("Rated 5 out of 5")).toBeTruthy();
  await user.keyboard("{Home}");
  expect(document.activeElement).toBe(description);
  await user.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(reviews);
  await user.click(description);
  expect(screen.getByRole("tabpanel", { name: "Description" })).toBeTruthy();
  expect(reviews.tabIndex).toBe(-1);
});

it("shows empty product information in its respective tabs", async () => {
  vi.mocked(getProduct).mockResolvedValue({
    ...product,
    description: undefined,
    reviews: [],
  });
  const user = userEvent.setup();
  renderPage();
  expect(await screen.findByText("No description available.")).toBeTruthy();
  await user.click(screen.getByRole("tab", { name: "Reviews (0)" }));
  expect(screen.getByText("No reviews yet.")).toBeTruthy();
});

it("rejects malformed IDs before requesting a product", async () => {
  renderPage("/products/1abc");
  expect(
    screen.getByRole("heading", { name: "Product not found" }),
  ).toBeTruthy();
  expect(getProduct).not.toHaveBeenCalled();
});

it("distinguishes unknown products from request errors", async () => {
  vi.mocked(getProduct).mockRejectedValue(new ProductNotFoundError());
  renderPage();
  expect(
    await screen.findByRole("heading", { name: "Product not found" }),
  ).toBeTruthy();
  expect(getProduct).toHaveBeenCalledTimes(1);
});

it("retries a failed product request", async () => {
  vi.mocked(getProduct).mockRejectedValue(new Error("Network error"));
  renderPage();
  const alert = await screen.findByRole("alert", {}, { timeout: 10000 });
  expect(alert.textContent).toContain("Couldn’t load product.");
  vi.mocked(getProduct).mockResolvedValue(product);
  await userEvent.click(
    within(alert).getByRole("button", { name: "Try again" }),
  );
  expect(
    await screen.findByRole("heading", { name: "Test product" }),
  ).toBeTruthy();
}, 15000);

it("shows out-of-stock products and the fallback image", async () => {
  vi.mocked(getProduct).mockResolvedValue({ ...product, stock: 0, images: [] });
  renderPage();
  expect(await screen.findByText("Out of stock")).toBeTruthy();
  expect(screen.getByAltText("Test product, 1 of 1").getAttribute("src")).toBe(
    product.thumbnail,
  );
  expect(
    screen
      .getByRole("button", { name: "Add to cart" })
      .hasAttribute("disabled"),
  ).toBe(true);
  expect(
    screen
      .getByRole("button", { name: "Increase quantity" })
      .hasAttribute("disabled"),
  ).toBe(true);
});

it("handles unavailable optional details when related products fail", async () => {
  vi.mocked(getProduct).mockResolvedValue({
    id: 1,
    title: "Test product",
    category: "beauty",
    price: 20,
    thumbnail: "",
  });
  vi.mocked(getProducts).mockRejectedValue(new Error("Network error"));
  renderPage();
  expect(
    await screen.findByText("Cannot determine stock availability"),
  ).toBeTruthy();
  expect(screen.getByText("No product image available.")).toBeTruthy();
  expect(screen.queryByText(/discount/)).toBeNull();
  expect(screen.getByRole("heading", { name: "Test product" })).toBeTruthy();
  expect(getProducts).toHaveBeenCalledWith(
    "beauty",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});
