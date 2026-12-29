import {
  ProductNotFoundError,
  getProduct,
} from "@/features/products/api/productsApi";

import Card from "@/shared/components/Card/Card";
import EmptyStateIllustration from "@/shared/components/EmptyStateIllustration/EmptyStateIllustration";
import Grid from "@/shared/components/Grid/Grid";
import { Link } from "react-router";
import { showFlashNotification } from "@/shared/components/FlashNotication/flashNotificationStore";
import styles from "./WishlistView.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useQuery } from "@tanstack/react-query";
import { useWishlistStore } from "@/features/wishlist/store/wishlistStore";

function WishlistItem({ id }: Readonly<{ id: number }>) {
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useWishlistStore((state) => state.removeItem);
  const {
    data: product,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: ({ signal }) => getProduct(id, signal),
    refetchOnMount: "always",
    retry: (count, requestError) =>
      !(requestError instanceof ProductNotFoundError) && count < 2,
  });

  if (isFetching) {
    return (
      <li>
        <output>Loading product {id}…</output>
      </li>
    );
  }

  if (isError || !product) {
    return (
      <li>
        <p role="alert">
          {error instanceof ProductNotFoundError
            ? `Product ${id} is no longer available.`
            : `Couldn’t load product ${id}.`}
        </p>
        {!(error instanceof ProductNotFoundError) && (
          <button type="button" onClick={() => refetch()}>
            Try again
          </button>
        )}
        <button type="button" onClick={() => removeItem(id)}>
          Remove product {id} from wishlist
        </button>
      </li>
    );
  }

  return (
    <li>
      <Card
        product={product}
        isFavorite
        onAddToCart={() => {
          addItem(product);
          showFlashNotification({
            message: "Added to cart.",
            variant: "success",
          });
        }}
        onToggleFavorite={() => removeItem(id)}
      />
    </li>
  );
}

export default function WishlistView({ items }: Readonly<{ items: number[] }>) {
  return (
    <div>
      <h1>Your wishlist</h1>
      <p>A little collection of everything you love</p>
      {items.length === 0 ? (
        <section
          className={styles.empty}
          aria-labelledby="empty-wishlist-title"
        >
          <EmptyStateIllustration variant="wishlist" />
          <h2 id="empty-wishlist-title">Make room for your favourites.</h2>
          <p>
            Save the things you love and find them here whenever you&apos;re
            ready to shop.
          </p>
          <Link className={styles.exploreLink} to="/shop">
            Explore the shop <span aria-hidden="true">→</span>
          </Link>
        </section>
      ) : (
        <Grid>
          {items.map((id) => (
            <WishlistItem key={id} id={id} />
          ))}
        </Grid>
      )}
    </div>
  );
}
