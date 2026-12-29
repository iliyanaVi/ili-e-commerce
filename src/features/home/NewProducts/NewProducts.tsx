import Card from "@/shared/components/Card/Card";
import Container from "@/shared/components/Container/Container";
import Eyebrow from "@/shared/components/Eyebrow/Eyebrow";
import Grid from "@/shared/components/Grid/Grid";
import { Link } from "react-router";
import { showFlashNotification } from "@/shared/components/FlashNotication/flashNotificationStore";
import styles from "./NewProducts.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useFeaturedProducts } from "@/features/products/hooks/useProducts";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";

export default function NewProducts() {
  const { data: products, isPending, isError, refetch } = useFeaturedProducts();
  const addItem = useCartStore((state) => state.addItem);
  const wishlistItems = useWishlistStore((state) => state.items);
  const toggleItemWishlist = useWishlistStore((state) => state.toggleItem);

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
                  isFavorite={wishlistItems.includes(product.id)}
                  onAddToCart={() => {
                    addItem(product);
                    showFlashNotification({
                      message: "Added to cart.",
                      variant: "success",
                    });
                  }}
                  onToggleFavorite={toggleItemWishlist}
                />
              </li>
            ))}
          </Grid>
        )}
      </Container>
    </section>
  );
}
