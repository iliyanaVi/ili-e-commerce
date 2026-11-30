import { Link, useMatch, useSearchParams } from "react-router";

import styles from "./CategoriesList.module.css";
import { useCategories } from "@/features/products/hooks/useCategories";

type Props = {
  className?: string;
  layout?: "row" | "grid" | "sidebar";
  showAll?: boolean;
};

export default function CategoriesList({
  className,
  layout = "row",
  showAll = false,
}: Readonly<Props>) {
  const { data: categories, isPending, isError } = useCategories();
  const [searchParams] = useSearchParams();
  const categoryMatch = useMatch("/categories/:categorySlug");
  const activeCategory = categoryMatch?.params.categorySlug ?? searchParams.get("category");

  if (isPending) {
    return (
      <p className={styles.message} aria-live="polite">
        Loading categories…
      </p>
    );
  }

  if (isError) {
    return (
      <p className={styles.message} role="alert">
        Couldn’t load categories.
      </p>
    );
  }

  return (
    <nav
      className={[styles.nav, className].filter(Boolean).join(" ")}
      aria-label="Categories"
    >
      <ul className={`${styles.list} ${styles[layout]}`}>
        {showAll && (
          <li>
            <Link
              className={styles.link}
              to="/shop"
              aria-current={!activeCategory ? "page" : undefined}
            >
              All Products
            </Link>
          </li>
        )}
        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              className={styles.link}
              to={`/categories/${encodeURIComponent(category.slug)}`}
              aria-current={
                category.slug === activeCategory ? "true" : undefined
              }
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
