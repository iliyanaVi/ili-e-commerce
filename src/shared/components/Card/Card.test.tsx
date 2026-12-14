// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import Card from "./Card";

const product = {
  id: 7,
  title: "Test product",
  thumbnail: "https://example.com/image.jpg",
  category: "beauty",
  price: 20,
};

afterEach(cleanup);

it.each(["default", "shop", "shop-list"] as const)(
  "links the %s card to its product page",
  async (variant) => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/shop"]}>
        <Routes>
          <Route path="/shop" element={<Card product={product} variant={variant} />} />
          <Route path="/products/:productId" element={<h1>Product details</h1>} />
        </Routes>
      </MemoryRouter>,
    );
    const card = screen.getByRole("article", { name: product.title });
    const link = within(card).getByRole("link", { name: product.title });
    expect(link.getAttribute("href")).toBe("/products/7");
    link.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: "Product details" })).toBeTruthy();
  },
);

it("keeps optional card actions independent of the product link", async () => {
  const addToCart = vi.fn();
  const toggleFavorite = vi.fn();
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Card product={product} onAddToCart={addToCart} onToggleFavorite={toggleFavorite} />
    </MemoryRouter>,
  );
  await user.click(screen.getByRole("button", { name: "Add Test product to cart" }));
  await user.click(screen.getByRole("button", { name: "Add Test product to favorites" }));
  expect(addToCart).toHaveBeenCalledWith(product);
  expect(toggleFavorite).toHaveBeenCalledWith(product);
  expect(screen.getByRole("link", { name: product.title }).getAttribute("href")).toBe("/products/7");
});
