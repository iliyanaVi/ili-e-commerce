import Card from "@/shared/components/Card/Card";
import Grid from "@/shared/components/Grid/Grid";
import type { Product } from "../../types/ProductTypes";
import styles from "./RelatedProducts.module.css";
import { useProducts } from "../../hooks/useProducts";

export function RelatedProducts({ product }: Readonly<{ product: Product }>) {
  const { data, isPending, isError, refetch } = useProducts(
    undefined,
    product.category,
  );

  const related =
    data?.filter((item) => item.id !== product.id).slice(0, 4) ?? [];

  if (!isPending && !isError && !related.length) {
    return null;
  }

  return (
    <section className={styles.related} aria-labelledby="related-heading">
      <h2 id="related-heading">You may also like</h2>
      {isPending && <output>Loading related products…</output>}
      {isError && (
        <p role="alert">
          Couldn’t load related products.{" "}
          <button type="button" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}
      {!isPending &&
        !isError &&
        (related.length ? (
          <Grid minItemWidth="14rem" equalRows>
            {related.map((item) => (
              <li key={item.id}>
                <Card product={item} />
              </li>
            ))}
          </Grid>
        ) : (
          <p>No related products found.</p>
        ))}
    </section>
  );
}
