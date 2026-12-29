// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";

import { MemoryRouter } from "react-router";
import NewProducts from "./NewProducts";
import { getFeaturedProducts } from "@/features/products/api/productsApi";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";
import userEvent from "@testing-library/user-event";

vi.mock("@/features/products/api/productsApi", () => ({
  getFeaturedProducts: vi.fn(),
}));

const mockedGetFeaturedProducts = vi.mocked(getFeaturedProducts);

const products = [
  {
    id: 1,
    title: "Merino Crewneck Sweater",
    thumbnail: "https://example.com/sweater.jpg",
    category: "fashion",
    price: 129,
    rating: 4.7,
  },
  {
    id: 2,
    title: "Leather Armchair",
    thumbnail: "https://example.com/chair.jpg",
    category: "home",
    price: 899,
    rating: 4.2,
  },
];

function renderNewProducts() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <NewProducts />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  mockedGetFeaturedProducts.mockReset();
});

afterEach(() => {
  cleanup();
  useWishlistStore.setState({ items: [] });
});

describe("NewProducts", () => {
  it("reflects and toggles wishlist items by product ID", async () => {
    mockedGetFeaturedProducts.mockResolvedValue({
      products,
      total: 2,
      skip: 0,
      limit: 6,
    });
    useWishlistStore.getState().toggleItem({ ...products[0]! });
    const user = userEvent.setup();

    renderNewProducts();

    const remove = await screen.findByRole("button", {
      name: "Remove Merino Crewneck Sweater from favorites",
    });

    expect(remove.querySelector("svg")?.getAttribute("fill")).toBe("darkred");
    await user.click(remove);
    expect(useWishlistStore.getState().items).toEqual([]);
    const add = screen.getByRole("button", {
      name: "Add Merino Crewneck Sweater to favorites",
    });
    expect(add.querySelector("svg")?.getAttribute("fill")).toBe("none");
    await user.click(add);
    expect(useWishlistStore.getState().items).toEqual([1]);
  });

  it("renders the section heading and link to the shop", () => {
    mockedGetFeaturedProducts.mockReturnValue(new Promise(() => {}));
    renderNewProducts();

    expect(
      screen.getByRole("heading", { name: "New in the store" }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /view all new arrivals/i })
        .getAttribute("href"),
    ).toBe("/shop");
  });

  it("shows a loading message while products are being fetched", () => {
    mockedGetFeaturedProducts.mockReturnValue(new Promise(() => {}));
    renderNewProducts();

    expect(screen.getByText("Loading products…")).toBeTruthy();
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("renders a card for each product once loaded", async () => {
    mockedGetFeaturedProducts.mockResolvedValue({
      products,
      total: 2,
      skip: 0,
      limit: 6,
    });

    renderNewProducts();

    const cards = await screen.findAllByRole("article");

    expect(cards).toHaveLength(2);
    expect(
      screen.getByRole("article", { name: "Merino Crewneck Sweater" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("article", { name: "Leather Armchair" }),
    ).toBeTruthy();
    expect(screen.getByText("$129.00")).toBeTruthy();
    expect(screen.queryByText("Loading products…")).toBeNull();
  });

  it("shows an error message when the request fails", async () => {
    mockedGetFeaturedProducts.mockRejectedValue(new Error("HTTP 500"));
    renderNewProducts();

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toContain("Couldn’t load products.");
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("retries the request when “Try again” is clicked", async () => {
    mockedGetFeaturedProducts
      .mockRejectedValueOnce(new Error("HTTP 500"))
      .mockResolvedValueOnce({ products, total: 2, skip: 0, limit: 6 });
    renderNewProducts();

    await userEvent.click(
      await screen.findByRole("button", { name: "Try again" }),
    );

    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(2));
    expect(mockedGetFeaturedProducts).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
