// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { matchRoutes, MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { getProductCategories, getProducts } from "@/features/products/api/productsApi";
import { router } from "@/router";
import CategoryPage from "./CategoryPage";

vi.mock("@/features/products/api/productsApi", () => ({
  getProductCategories: vi.fn(),
  getProducts: vi.fn(),
  getFeaturedProducts: vi.fn(),
}));

const categories = [
  { slug: "beauty", name: "Beauty", url: "https://example.com/beauty" },
  { slug: "fragrances", name: "Fragrances", url: "https://example.com/fragrances" },
];

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function renderRoute(path: string) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/categories/:categorySlug" element={<CategoryPage />} />
        </Routes>
        <CurrentLocation />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function CurrentLocation() {
  const { pathname } = useLocation();
  return <output aria-label="Current path">{pathname}</output>;
}

it("registers the category page for category URLs", async () => {
  const match = matchRoutes(router.routes, "/categories/beauty")?.at(-1);
  expect(match?.params.categorySlug).toBe("beauty");
  expect(typeof match?.route.lazy).toBe("function");
  if (typeof match?.route.lazy !== "function") {
    throw new Error("Category route must have a lazy loader");
  }
  const routeModule = await match.route.lazy();
  expect(routeModule.Component).toBe(CategoryPage);
});

it("loads category products, filters and sorts them, and navigates to another category", async () => {
  vi.mocked(getProductCategories).mockResolvedValue(categories);
  vi.mocked(getProducts).mockImplementation(async (category) => ({
    products: category === "beauty"
      ? [
          { id: 1, title: "Budget", category: "beauty", thumbnail: "https://example.com/1.jpg", price: 10 },
          { id: 2, title: "Premium", category: "beauty", thumbnail: "https://example.com/2.jpg", price: 20 },
        ]
      : [{ id: 3, title: "Perfume", category: "fragrances", thumbnail: "https://example.com/3.jpg", price: 50 }],
    total: category === "beauty" ? 2 : 1,
    skip: 0,
    limit: category === "beauty" ? 2 : 1,
  }));
  const user = userEvent.setup();
  renderRoute("/categories/beauty");

  expect(await screen.findByRole("heading", { name: "Beauty", level: 1 })).toBeTruthy();
  const results = screen.getByRole("region", { name: "Products" });
  await within(results).findByRole("article", { name: "Budget" });
  expect(getProducts).toHaveBeenCalledWith("beauty", expect.objectContaining({ signal: expect.any(AbortSignal) }));
  expect(within(results).getByText("2 products")).toBeTruthy();

  await user.selectOptions(screen.getByLabelText("Sort by:"), "price-high");
  expect(within(within(results).getAllByRole("listitem")[0]!).getByRole("article", { name: "Premium" })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Price range"), { target: { value: "10" } });
  expect(within(results).getByText("1 product")).toBeTruthy();
  expect(within(results).queryByRole("article", { name: "Premium" })).toBeNull();

  const nav = screen.getByRole("navigation", { name: "Categories" });
  expect(within(nav).getByRole("link", { name: "Beauty" }).getAttribute("aria-current")).toBe("true");
  await user.click(within(nav).getByRole("link", { name: "Fragrances" }));
  expect(await screen.findByRole("heading", { name: "Fragrances", level: 1 })).toBeTruthy();
  expect(await screen.findByRole("article", { name: "Perfume" })).toBeTruthy();
  expect(screen.getByLabelText("Current path").textContent).toBe("/categories/fragrances");
  expect(getProducts).toHaveBeenCalledWith("fragrances", expect.objectContaining({ signal: expect.any(AbortSignal) }));
});

it("reports unknown categories without fetching their products and offers navigation", async () => {
  vi.mocked(getProductCategories).mockResolvedValue(categories);
  renderRoute("/categories/does-not-exist");

  expect(await screen.findByRole("heading", { name: "Category not found" })).toBeTruthy();
  expect(getProducts).not.toHaveBeenCalled();
  expect(screen.getByRole("link", { name: "Browse all products" }).getAttribute("href")).toBe("/shop");
  expect(screen.getByRole("link", { name: "Beauty" }).getAttribute("href")).toBe("/categories/beauty");
});

it("shows category loading errors and retries without treating them as unknown slugs", async () => {
  vi.mocked(getProductCategories)
    .mockRejectedValueOnce(new Error("Network error"))
    .mockResolvedValueOnce(categories);
  vi.mocked(getProducts).mockResolvedValue({ products: [], total: 0, skip: 0, limit: 0 });
  renderRoute("/categories/beauty");

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain("Couldn’t load categories.");
  expect(screen.queryByText("Category not found")).toBeNull();
  expect(getProducts).not.toHaveBeenCalled();
  await userEvent.click(within(alert).getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("heading", { name: "Beauty", level: 1 })).toBeTruthy();
  expect(await screen.findByText("No products found.")).toBeTruthy();
});
