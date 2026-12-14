import { afterEach, expect, test, vi } from "vitest";
import {
  getFeaturedProducts,
  getProduct,
  getProductCategories,
  getProducts,
  ProductNotFoundError,
} from "./productsApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("fetches products", async () => {
  const mockResponse = {
    products: [
      {
        id: 1,
        title: "Test product",
        thumbnail: "https://example.com/image.jpg",
        category: "beauty",
        price: 10,
      },
    ],
    total: 1,
    skip: 0,
    limit: 0,
  };

  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => mockResponse,
  });
  vi.stubGlobal("fetch", fetchMock);

  const data = await getProducts();

  expect(fetchMock).toHaveBeenCalledWith(
    "https://dummyjson.com/products?limit=0&skip=0",
    { signal: undefined },
  );
  expect(data).toEqual(mockResponse);
});

test("fetches product by id", async () => {
  const mockResponse = { id: 1, title: "Test product" };
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    }),
  );
  const data = await getProduct(1);
  expect(data).toEqual(mockResponse);
});

test("passes the abort signal when fetching a product", async () => {
  const controller = new AbortController();
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
  vi.stubGlobal("fetch", fetchMock);
  await getProduct(1, controller.signal);
  expect(fetchMock).toHaveBeenCalledWith("https://dummyjson.com/products/1", { signal: controller.signal });
});

test("distinguishes missing products from other request errors", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }));
  await expect(getProduct(123456)).rejects.toBeInstanceOf(ProductNotFoundError);
});

test("throws when the request fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));

  await expect(getProducts()).rejects.toThrow("Failed to fetch products");
});

test("uses defaults for omitted pagination options", async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ products: [], total: 0, skip: 0, limit: 6 }),
  });
  vi.stubGlobal("fetch", fetchMock);

  await getProducts(undefined, { limit: 6 });

  expect(fetchMock).toHaveBeenCalledWith(
    "https://dummyjson.com/products?limit=6&skip=0",
    { signal: undefined },
  );
});

test.each([
  [getFeaturedProducts, "Failed to fetch products"],
  [getProductCategories, "Failed to fetch categories"],
])("throws when a request fails", async (request, message) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));

  await expect(request()).rejects.toThrow(message);
});

test.each([
  [
    "products",
    (signal: AbortSignal | undefined) => getProducts(undefined, { signal }),
    "https://dummyjson.com/products?limit=0&skip=0",
  ],
  [
    "category products",
    (signal: AbortSignal | undefined) =>
      getProducts("skin care", { limit: 6, skip: 2, signal }),
    "https://dummyjson.com/products/category/skin%20care?limit=6&skip=2",
  ],
  [
    "featured products",
    (signal: AbortSignal | undefined) => getFeaturedProducts(signal),
    "https://dummyjson.com/products/search?q=feat&limit=4",
  ],
  [
    "categories",
    (signal: AbortSignal | undefined) => getProductCategories(signal),
    "https://dummyjson.com/products/categories",
  ],
])(
  "passes the abort signal and propagates cancellation for %s",
  async (_name, request, url) => {
    const controller = new AbortController();
    const fetchMock = vi.fn(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), {
            once: true,
          });
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = request(controller.signal);
    expect(fetchMock).toHaveBeenCalledWith(url, { signal: controller.signal });

    const rejection = expect(result).rejects.toMatchObject({
      name: "AbortError",
    });
    controller.abort();
    await rejection;
  },
);
