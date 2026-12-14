import Card from "@/shared/components/Card/Card";
import Container from "@/shared/components/Container/Container";
import Eyebrow from "@/shared/components/Eyebrow/Eyebrow";
import Grid from "@/shared/components/Grid/Grid";
import { Link } from "react-router";
import styles from "./NewProducts.module.css";
import { useFeaturedProducts } from "@/features/products/hooks/useProducts";

export default function NewProducts() {
  const { data: products, isPending, isError, refetch } = useFeaturedProducts();

  return (
    <section className={styles.section} aria-labelledby="new-products-heading">
      <Container>
        <Eyebrow>New arrivals</Eyebrow>
        <div className={styles.headingWrapper}>
          <h2 id="new-products-heading" className={styles.heading}>
            New in the store
          </h2>
          <Link to="/shop" className={styles.link}>
            View all new arrivals <span aria-hidden="true">→</span>
          </Link>
        </div>

        {isPending && <p className={styles.message}>Loading products…</p>}

        {isError && (
          <p className={styles.message} role="alert">
            Couldn’t load products.{" "}
            <button type="button" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}

        {products && (
          <Grid minItemWidth="14rem" gap="1.5rem" autoFit equalRows>
            {products.map((product) => (
              <li key={product.id}>
                <Card
                  product={product}
                  onAddToCart={() => {}}
                  onToggleFavorite={() => {}}
                />
              </li>
            ))}
          </Grid>
        )}
      </Container>
    </section>
  );
}
