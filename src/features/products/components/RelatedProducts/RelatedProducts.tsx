import Card from "@/shared/components/Card/Card";
import Grid from "@/shared/components/Grid/Grid";
import type { Product } from "@/shared/types/types";
import { showFlashNotification } from "@/shared/components/FlashNotication/flashNotificationStore";
import styles from "./RelatedProducts.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useProducts } from "../../hooks/useProducts";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";

export function RelatedProducts({ product }: Readonly<{ product: Product }>) {
  const addItem = useCartStore((state) => state.addItem);
  const toggleItemWishlist = useWishlistStore((state) => state.toggleItem);
  const wishlistItems = useWishlistStore((state) => state.items);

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
                <Card
                  product={item}
                  onAddToCart={() => {
                    addItem(item);
                    showFlashNotification({
                      message: "Added to cart.",
                      variant: "success",
                    });
                  }}
                  onToggleFavorite={() => {
                    toggleItemWishlist(item);
                  }}
                  isFavorite={wishlistItems.includes(item.id)}
                />
              </li>
            ))}
          </Grid>
        ) : (
          <p>No related products found.</p>
        ))}
    </section>
  );
}
