import Container from "@/shared/components/Container/Container";
import { Link } from "react-router";
import ProductsGrid from "@/features/shop/ProductsGrid/ProductsGrid";
import styles from "./ShopPage.module.css";
import { useCategories } from "@/features/products/hooks/useCategories";
import { useProducts } from "@/features/products/hooks/useProducts";

export default function ShopPage() {
  const { data: categories, isPending, isError, refetch } = useCategories();

  const {
    data: products,
    isError: imagesError,
    refetch: refetchImages,
  } = useProducts();

  const featuredCategories = categories?.slice(0, 7);

  const categoryImages = new Map<string, string>();
  for (const product of products ?? []) {
    if (product.thumbnail && !categoryImages.has(product.category)) {
      categoryImages.set(product.category, product.thumbnail);
    }
  }

  return (
    <>
      <section className={styles.hero} aria-labelledby="shop-heading">
        <Container className={styles.heroContent}>
          <p className={styles.eyebrow}>Shop</p>
          <h1 id="shop-heading" className={styles.heading}>
            Shop All
          </h1>
          <p className={styles.description}>
            Discover our curated collection of timeless pieces.
          </p>
        </Container>
      </section>
      <Container className={styles.content}>
        {isPending && <output>Loading categories…</output>}
        {isError && (
          <p role="alert">
            Couldn’t load categories.{" "}
            <button type="button" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
        {imagesError && (
          <p role="alert">
            Couldn’t load category images.{" "}
            <button type="button" onClick={() => refetchImages()}>
              Try again
            </button>
          </p>
        )}
        {categories?.length === 0 && <p>No categories found.</p>}
        {categories && categories.length > 0 && (
          <nav aria-label="Shop categories" className={styles.featured}>
            {featuredCategories?.map((category) => (
              <Link
                key={category.slug}
                to={`/shop?category=${encodeURIComponent(category.slug)}`}
                className={styles.category}
              >
                {categoryImages.has(category.slug) && (
                  <img
                    src={categoryImages.get(category.slug)}
                    alt=""
                    loading="lazy"
                  />
                )}
                <span>
                  {category.name} <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </nav>
        )}
        <ProductsGrid />
      </Container>
    </>
  );
}
