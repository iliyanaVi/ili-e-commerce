import Card from "@/shared/components/Card/Card";
import CategoriesList from "@/shared/components/CategoriesList/CategoriesList";
import Grid from "@/shared/components/Grid/Grid";
import { showFlashNotification } from "@/shared/components/FlashNotication/flashNotificationStore";
import styles from "./ProductsGrid.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useProducts } from "@/features/products/hooks/useProducts";
import { useSearchParams } from "react-router";
import { useState } from "react";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";

type SortOrder = "featured" | "price-low" | "price-high" | "name";

type Props = {
  categorySlug?: string;
};

export default function ProductsGrid({ categorySlug }: Readonly<Props>) {
  const [searchParams] = useSearchParams();
  const [sort, setSort] = useState<SortOrder>("featured");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [priceLimit, setPriceLimit] = useState<number | null>(null);
  const addItem = useCartStore((state) => state.addItem);
  const toggleItemWishlist = useWishlistStore((state) => state.toggleItem);
  const wishlistItems = useWishlistStore((state) => state.items);

  const activeCategory = categorySlug ?? searchParams.get("category");

  const {
    data: fetchedProducts,
    isPending,
    isError,
    refetch,
  } = useProducts(undefined, activeCategory);

  const products = fetchedProducts ?? [];

  const maxPrice = Math.max(
    1,
    Math.ceil(
      products.reduce((max, product) => Math.max(max, product.price), 0),
    ),
  );

  const selectedPrice = Math.min(priceLimit ?? maxPrice, maxPrice);

  const visibleProducts = products
    .filter((product) => product.price <= selectedPrice)
    .sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "name") return a.title.localeCompare(b.title);
      return 0;
    });

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <h2 className={styles.sidebarHeading}>Categories</h2>
        <CategoriesList layout="sidebar" showAll />
        <div className={styles.filters}>
          <h2 className={styles.sidebarHeading}>Filter by</h2>
          <label className={styles.filterLabel} htmlFor="max-price">
            Price range
          </label>
          <input
            id="max-price"
            className={styles.range}
            type="range"
            min="0"
            max={maxPrice}
            value={selectedPrice}
            aria-valuetext={`Up to $${selectedPrice}${selectedPrice === maxPrice ? " or more" : ""}`}
            disabled={isPending || isError || products.length === 0}
            onChange={(event) => setPriceLimit(Number(event.target.value))}
          />
          <div className={styles.rangeValues}>
            <span>$0</span>
            <span>
              ${selectedPrice}
              {selectedPrice === maxPrice ? "+" : ""}
            </span>
          </div>
        </div>
      </aside>
      <section className={styles.results} aria-label="Products">
        <div className={styles.toolbar}>
          <p className={styles.count} aria-live="polite">
            {!isPending &&
              !isError &&
              `${visibleProducts.length} ${visibleProducts.length === 1 ? "product" : "products"}`}
          </p>
          <div className={styles.controls}>
            <label htmlFor="sort-products">Sort by:</label>
            <select
              id="sort-products"
              value={sort}
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "featured" ||
                  value === "price-low" ||
                  value === "price-high" ||
                  value === "name"
                ) {
                  setSort(value);
                }
              }}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name</option>
            </select>
            <div className={styles.viewControls} aria-label="Product layout">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                ▦
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                ☰
              </button>
            </div>
          </div>
        </div>
        {isPending && <output>Loading products…</output>}
        {isError && (
          <p role="alert">
            Couldn’t load products.{" "}
            <button type="button" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
        {!isPending &&
          !isError &&
          (visibleProducts.length ? (
            <Grid
              minItemWidth="13rem"
              gap="1.25rem"
              equalRows={view === "grid"}
              className={view === "list" ? styles.list : undefined}
            >
              {visibleProducts.map((product) => (
                <li key={product.id}>
                  <Card
                    product={product}
                    variant={view === "list" ? "shop-list" : "shop"}
                    isFavorite={wishlistItems.includes(product.id)}
                    onAddToCart={() => {
                      addItem(product);
                      showFlashNotification({
                        message: "Added to cart.",
                        variant: "success",
                      });
                    }}
                    onToggleFavorite={() => {
                      toggleItemWishlist(product);
                    }}
                  />
                </li>
              ))}
            </Grid>
          ) : (
            <p>No products found.</p>
          ))}
      </section>
    </div>
  );
}
