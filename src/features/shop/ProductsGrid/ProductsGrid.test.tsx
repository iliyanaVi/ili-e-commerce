// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import {
  getProduct,
  getProductCategories,
  getProducts,
} from "@/features/products/api/productsApi";

import CartPage from "@/pages/CartPage/CartPage";
import { FlashNotication } from "@/shared/components/FlashNotication/FlashNotication";
import { MemoryRouter } from "react-router";
import ProductsGrid from "./ProductsGrid";
import gridStyles from "@/shared/components/Grid/Grid.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useFlashNotificationStore } from "@/shared/components/FlashNotication/flashNotificationStore";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";
import userEvent from "@testing-library/user-event";

vi.mock("@/features/products/api/productsApi", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("@/features/products/api/productsApi")
  >()),
  getProduct: vi.fn(),
  getProducts: vi.fn(),
  getProductCategories: vi.fn().mockResolvedValue([]),
}));

afterEach(() => {
  cleanup();
  useCartStore.getState().clearCart();
  useWishlistStore.setState({ items: [] });
  useFlashNotificationStore.setState({ notifications: [] });
  vi.clearAllMocks();
});

function renderGrid(path = "/shop") {
  vi.mocked(getProductCategories).mockResolvedValue([
    { slug: "beauty", name: "Beauty", url: "https://example.com/beauty" },
  ]);
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <MemoryRouter initialEntries={[path]}>
        <ProductsGrid />
        <FlashNotication />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

it("updates the favorite heart and wishlist when a product is toggled", async () => {
  mockProducts();
  const user = userEvent.setup();
  renderGrid();

  const add = await screen.findByRole("button", {
    name: "Add First product to favorites",
  });
  expect(add.querySelector("svg")?.getAttribute("fill")).toBe("none");
  await user.click(add);
  const remove = screen.getByRole("button", {
    name: "Remove First product from favorites",
  });
  expect(remove.getAttribute("aria-pressed")).toBe("true");
  expect(remove.querySelector("svg")?.getAttribute("fill")).toBe("darkred");
  expect(useWishlistStore.getState().items).toEqual([1]);
  await user.click(remove);
  expect(add.getAttribute("aria-pressed")).toBe("false");
  expect(add.querySelector("svg")?.getAttribute("fill")).toBe("none");
  expect(useWishlistStore.getState().items).toEqual([]);
});

function mockProducts() {
  vi.mocked(getProducts).mockResolvedValue({
    products: [
      {
        id: 1,
        title: "First product",
        thumbnail: "https://example.com/first.jpg",
        category: "beauty",
        price: 10,
        description: "First product description",
      },
      {
        id: 2,
        title: "Second product",
        thumbnail: "https://example.com/second.jpg",
        category: "beauty",
        price: 20,
      },
    ],
    total: 2,
    skip: 0,
    limit: 2,
  });
}

it("renders product cards as items in the shared grid", async () => {
  mockProducts();
  renderGrid();

  const results = screen.getByRole("region", { name: "Products" });
  const list = await within(results).findByRole("list");
  const items = within(list).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(
    within(items[0]!).getByRole("article", { name: "First product" }),
  ).toBeTruthy();
  expect(
    within(items[1]!).getByRole("article", { name: "Second product" }),
  ).toBeTruthy();
});

it("filters, sorts and switches layouts", async () => {
  mockProducts();
  const user = userEvent.setup();
  renderGrid();

  const results = screen.getByRole("region", { name: "Products" });
  await within(results).findByRole("article", { name: "First product" });
  expect(within(results).getByText("2 products")).toBeTruthy();
  expect(within(results).getByRole("list").className).toContain(
    gridStyles.equalRows,
  );

  await user.selectOptions(screen.getByLabelText("Sort by:"), "price-high");
  const items = within(results).getAllByRole("listitem");
  expect(
    within(items[0]!).getByRole("article", { name: "Second product" }),
  ).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "List view" }));
  expect(
    screen
      .getByRole("button", { name: "List view" })
      .getAttribute("aria-pressed"),
  ).toBe("true");
  expect(within(results).getByRole("list").className).not.toContain(
    gridStyles.equalRows,
  );

  fireEvent.change(screen.getByLabelText("Price range"), {
    target: { value: "10" },
  });
  expect(within(results).getByText("1 product")).toBeTruthy();
  expect(
    within(results).queryByRole("article", { name: "Second product" }),
  ).toBeNull();
});

it("loads the selected category and highlights it", async () => {
  mockProducts();
  renderGrid("/shop?category=beauty");

  await screen.findByRole("article", { name: "First product" });
  expect(getProducts).toHaveBeenCalledWith(
    "beauty",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
  expect(
    (await screen.findByRole("link", { name: "Beauty" })).getAttribute(
      "aria-current",
    ),
  ).toBe("true");
});

it("shows an error and retries failed requests", async () => {
  vi.mocked(getProducts).mockRejectedValueOnce(new Error("Network error"));
  mockProducts();
  const user = userEvent.setup();
  renderGrid();

  expect((await screen.findByRole("alert")).textContent).toContain(
    "Couldn’t load products.",
  );
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(
    await screen.findByRole("article", { name: "First product" }),
  ).toBeTruthy();
});

it("adds products to the cart and updates cart quantities", async () => {
  mockProducts();
  const user = userEvent.setup();
  renderGrid();

  await user.click(
    await screen.findByRole("button", { name: "Add First product to cart" }),
  );
  await user.click(
    screen.getByRole("button", { name: "Add First product to cart" }),
  );

  expect(
    screen
      .getAllByRole("status")
      .filter((element) => element.textContent === "Added to cart."),
  ).toHaveLength(2);
  expect(useCartStore.getState().items).toEqual([
    { productId: 1, quantity: 2 },
  ]);

  vi.mocked(getProduct).mockResolvedValue({
    id: 1,
    title: "First product",
    thumbnail: "https://example.com/first.jpg",
    category: "beauty",
    price: 10,
    description: "First product description",
  });
  cleanup();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  expect(
    await screen.findByRole("heading", { name: "First product" }),
  ).toBeTruthy();
  expect(screen.getByText("First product description")).toBeTruthy();
  expect(
    screen.getByRole("img", { name: "First product" }).getAttribute("src"),
  ).toBe("https://example.com/first.jpg");
  expect(screen.getByRole("heading", { name: "Your items (2)" })).toBeTruthy();
  expect(screen.getByText("$20.00")).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Decrease quantity" }));
  expect(screen.getByRole("heading", { name: "Your items (1)" })).toBeTruthy();
  expect(screen.getAllByText("$10.00")).toHaveLength(2);
  expect(
    screen
      .getByRole("button", { name: "Decrease quantity" })
      .hasAttribute("disabled"),
  ).toBe(true);

  await user.click(screen.getByRole("button", { name: "Remove" }));
  expect(
    screen.getByRole("heading", { name: "Your shopping bag is empty" }),
  ).toBeTruthy();
  expect(
    screen
      .getByRole("link", { name: "Continue shopping" })
      .getAttribute("href"),
  ).toBe("/shop");
  expect(
    screen.queryByRole("button", { name: "Proceed to checkout" }),
  ).toBeNull();
  expect(useCartStore.getState().items).toEqual([]);
});

it("shows an empty cart state with a link to the shop", () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  expect(
    screen.getByRole("heading", { name: "Your shopping bag is empty" }),
  ).toBeTruthy();
  expect(
    screen
      .getByRole("link", { name: "Continue shopping" })
      .getAttribute("href"),
  ).toBe("/shop");
  expect(screen.queryByRole("heading", { name: "Order summary" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Remove all items" })).toBeNull();
});

it("clears every item and persists the empty cart", async () => {
  const user = userEvent.setup();
  useCartStore.getState().addItem({
    id: 1,
    title: "First product",
    thumbnail: "first.jpg",
    category: "beauty",
    price: 10,
  });
  useCartStore.getState().addItem({
    id: 2,
    title: "Second product",
    thumbnail: "second.jpg",
    category: "beauty",
    price: 20,
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  expect(screen.getByRole("heading", { name: "Your items (2)" })).toBeTruthy();
  const cartItems = screen.getByRole("region", { name: "Your items (2)" });
  const removeAll = within(cartItems).getByRole("button", {
    name: "Remove all items",
  });
  const itemList = within(cartItems).getByRole("list");
  expect(
    removeAll.compareDocumentPosition(itemList) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  await user.click(removeAll);
  expect(
    screen.getByRole("heading", { name: "Your shopping bag is empty" }),
  ).toBeTruthy();
  expect(useCartStore.getState().items).toEqual([]);
  expect(
    JSON.parse(localStorage.getItem("cart") ?? "null").state.items,
  ).toEqual([]);
});
