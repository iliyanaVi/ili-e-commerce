// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { getProductCategories, getProducts } from "@/features/products/api/productsApi";
import ShopPage from "./ShopPage";

vi.mock("@/features/products/api/productsApi", () => ({
  getProductCategories: vi.fn(),
  getProducts: vi.fn(),
}));

vi.mock("@/features/shop/ProductsGrid/ProductsGrid", () => ({
  default: () => null,
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function renderShop() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/shop"]}>
        <ShopPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

it("renders the API categories with matching product images and category links", async () => {
  vi.mocked(getProductCategories).mockResolvedValue([
    { slug: "beauty", name: "Beauty", url: "https://example.com/beauty" },
    { slug: "new category", name: "New category", url: "https://example.com/new" },
  ]);
  vi.mocked(getProducts).mockResolvedValue({
    products: [{ id: 1, title: "Product", category: "beauty", price: 10, thumbnail: "https://example.com/product.jpg" }],
    total: 1,
    skip: 0,
    limit: 1,
  });
  renderShop();

  const nav = await screen.findByRole("navigation", { name: "Shop categories" });
  const beauty = within(nav).getByRole("link", { name: "Beauty" });
  expect(beauty.getAttribute("href")).toBe("/shop?category=beauty");
  expect(beauty.querySelector("img")?.getAttribute("src")).toBe("https://example.com/product.jpg");
  const newCategory = within(nav).getByRole("link", { name: "New category" });
  expect(newCategory.getAttribute("href")).toBe("/shop?category=new%20category");
  expect(newCategory.querySelector("img")).toBeNull();
});

it("shows a category error and allows retrying", async () => {
  vi.mocked(getProductCategories)
    .mockRejectedValueOnce(new Error("Network error"))
    .mockResolvedValueOnce([{ slug: "beauty", name: "Beauty", url: "https://example.com/beauty" }]);
  vi.mocked(getProducts).mockResolvedValue({ products: [], total: 0, skip: 0, limit: 0 });
  renderShop();

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain("Couldn’t load categories.");
  await userEvent.click(within(alert).getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("link", { name: "Beauty" })).toBeTruthy();
});

it("keeps categories usable when product images cannot load", async () => {
  vi.mocked(getProductCategories).mockResolvedValue([
    { slug: "beauty", name: "Beauty", url: "https://example.com/beauty" },
  ]);
  vi.mocked(getProducts).mockRejectedValue(new Error("Network error"));
  renderShop();

  expect((await screen.findByRole("alert")).textContent).toContain("Couldn’t load category images.");
  expect(await screen.findByRole("link", { name: "Beauty" })).toBeTruthy();
});
