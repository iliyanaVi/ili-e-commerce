import { Link, useParams } from "react-router";

import CategoriesList from "@/shared/components/CategoriesList/CategoriesList";
import CategoryBanner from "@/shared/components/CategoryBanner/CategoryBanner";
import Container from "@/shared/components/Container/Container";
import ProductsGrid from "@/features/shop/ProductsGrid/ProductsGrid";
import styles from "./CategoryPage.module.css";
import { useCategories } from "@/features/products/hooks/useCategories";

export default function CategoryPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const { data: categories, isPending, isError, refetch } = useCategories();

  if (isPending) {
    return (
      <Container className={styles.content}>
        <output>Loading categories…</output>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container className={styles.content}>
        <p role="alert">
          Couldn’t load categories.{" "}
          <button type="button" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      </Container>
    );
  }

  const category = categories.find((item) => item.slug === categorySlug);
  if (!category) {
    return (
      <Container className={styles.content}>
        <h1>Category not found</h1>
        <p>
          This category does not exist.{" "}
          <Link to="/shop">Browse all products</Link>.
        </p>
        <CategoriesList />
      </Container>
    );
  }

  return (
    <>
      <CategoryBanner
        title={category.name}
        description={`Explore our ${category.name.toLowerCase()} collection.`}
      />
      <Container className={styles.content}>
        <ProductsGrid key={category.slug} categorySlug={category.slug} />
      </Container>
    </>
  );
}
