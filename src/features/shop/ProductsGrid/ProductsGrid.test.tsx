// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { getProductCategories, getProducts } from "@/features/products/api/productsApi";
import ProductsGrid from "./ProductsGrid";
import gridStyles from "@/shared/components/Grid/Grid.module.css";

vi.mock("@/features/products/api/productsApi", () => ({
  getProducts: vi.fn(),
  getProductCategories: vi.fn().mockResolvedValue([]),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderGrid(path = "/shop") {
  vi.mocked(getProductCategories).mockResolvedValue([
    { slug: "beauty", name: "Beauty", url: "https://example.com/beauty" },
  ]);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <ProductsGrid />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function mockProducts() {
  vi.mocked(getProducts).mockResolvedValue({
    products: [
      {
        id: 1,
        title: "First product",
        thumbnail: "https://example.com/first.jpg",
        category: "beauty",
        price: 10,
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
  expect(within(items[0]!).getByRole("article", { name: "First product" })).toBeTruthy();
  expect(within(items[1]!).getByRole("article", { name: "Second product" })).toBeTruthy();
});

it("filters, sorts and switches layouts", async () => {
  mockProducts();
  const user = userEvent.setup();
  renderGrid();

  const results = screen.getByRole("region", { name: "Products" });
  await within(results).findByRole("article", { name: "First product" });
  expect(within(results).getByText("2 products")).toBeTruthy();
  expect(within(results).getByRole("list").className).toContain(gridStyles.equalRows);

  await user.selectOptions(screen.getByLabelText("Sort by:"), "price-high");
  const items = within(results).getAllByRole("listitem");
  expect(within(items[0]!).getByRole("article", { name: "Second product" })).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "List view" }));
  expect(screen.getByRole("button", { name: "List view" }).getAttribute("aria-pressed")).toBe("true");
  expect(within(results).getByRole("list").className).not.toContain(gridStyles.equalRows);

  fireEvent.change(screen.getByLabelText("Price range"), { target: { value: "10" } });
  expect(within(results).getByText("1 product")).toBeTruthy();
  expect(within(results).queryByRole("article", { name: "Second product" })).toBeNull();
});

it("loads the selected category and highlights it", async () => {
  mockProducts();
  renderGrid("/shop?category=beauty");

  await screen.findByRole("article", { name: "First product" });
  expect(getProducts).toHaveBeenCalledWith("beauty", expect.objectContaining({ signal: expect.any(AbortSignal) }));
  expect((await screen.findByRole("link", { name: "Beauty" })).getAttribute("aria-current")).toBe("true");
});

it("shows an error and retries failed requests", async () => {
  vi.mocked(getProducts).mockRejectedValueOnce(new Error("Network error"));
  mockProducts();
  const user = userEvent.setup();
  renderGrid();

  expect((await screen.findByRole("alert")).textContent).toContain("Couldn’t load products.");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("article", { name: "First product" })).toBeTruthy();
});
