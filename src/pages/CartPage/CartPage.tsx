import CartCard from "@/features/cart/components/CartCard/CartCard";
import CartIcon from "@/features/cart/components/CartIcon/CartIcon";
import {
  getProduct,
  ProductNotFoundError,
} from "@/features/products/api/productsApi";
import Container from "@/shared/components/Container/Container";
import EmptyStateIllustration from "@/shared/components/EmptyStateIllustration/EmptyStateIllustration";
import { Link } from "react-router";
import { currencyFormatter } from "@/shared/utils/utils";
import promoImage from "@/features/home/PromoBanner/assets/promo-banner.jpg";
import styles from "./CartPage.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useQueries } from "@tanstack/react-query";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const removeItem = useCartStore((state) => state.removeItem);
  const products = useQueries({
    queries: items.map((item) => ({
      queryKey: ["product", item.productId],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        getProduct(item.productId, signal),
      refetchOnMount: "always" as const,
      retry: (count: number, error: Error) =>
        !(error instanceof ProductNotFoundError) && count < 2,
    })),
  });
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const loading = products.some((query) => query.isFetching || query.isPending);
  const incomplete = products.some((query) => query.isError || !query.data);
  const subtotal =
    loading || incomplete
      ? null
      : items.reduce(
          (total, item, index) =>
            total + products[index]!.data!.price * item.quantity,
          0,
        );

  return (
    <div className={styles.cartPage}>
      <section
        className={styles.hero}
        style={{ backgroundImage: `url("${promoImage}")` }}
        aria-labelledby="cart-title"
      >
        <Container className={styles.heroContent}>
          <p className={styles.breadcrumb}>
            ili e-commerce <span aria-hidden="true">/</span> shopping bag
          </p>
          <h1 id="cart-title">
            Your shopping <em>bag</em>
          </h1>
        </Container>
      </section>

      {items.length === 0 ? (
        <Container>
          <section
            className={styles.emptyCart}
            aria-labelledby="empty-cart-title"
          >
            <EmptyStateIllustration variant="cart" />
            <h2 id="empty-cart-title">Your shopping bag is empty</h2>
            <p>Discover something you love and add it to your bag.</p>
            <Link to="/shop" className={styles.emptyCartLink}>
              Continue shopping <span aria-hidden="true">→</span>
            </Link>
          </section>
        </Container>
      ) : (
        <Container className={styles.content}>
          <section
            className={styles.itemsSection}
            aria-labelledby="items-title"
          >
            <div className={styles.sectionHeading}>
              <h2 id="items-title">Your items ({itemCount})</h2>
              <Link to="/shop" className={styles.continueLink}>
                Continue shopping <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className={styles.itemListActions}>
              <button
                className={styles.clearCart}
                type="button"
                onClick={clearCart}
              >
                Remove all items
              </button>
            </div>
            <ul className={styles.itemList}>
              {items.map((item, index) => {
                const query = products[index]!;
                if (query.isFetching || query.isPending) {
                  return (
                    <li className={styles.itemStatus} key={item.productId}>
                      <output>Loading product {item.productId}…</output>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                      >
                        Remove product {item.productId} from cart
                      </button>
                    </li>
                  );
                }
                if (query.isError || !query.data) {
                  return (
                    <li className={styles.itemStatus} key={item.productId}>
                      <p role="alert">
                        {query.error instanceof ProductNotFoundError
                          ? `Product ${item.productId} is no longer available.`
                          : `Couldn’t load product ${item.productId}.`}
                      </p>
                      {!(query.error instanceof ProductNotFoundError) && (
                        <button type="button" onClick={() => query.refetch()}>
                          Try again
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                      >
                        Remove product {item.productId} from cart
                      </button>
                    </li>
                  );
                }
                return (
                  <CartCard
                    key={item.productId}
                    item={item}
                    product={query.data}
                  />
                );
              })}
            </ul>
          </section>

          <aside className={styles.summary} aria-labelledby="summary-title">
            <h2 id="summary-title">Order summary</h2>
            <dl className={styles.totals}>
              <div>
                <dt>
                  Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                </dt>
                <dd>
                  {subtotal === null
                    ? loading
                      ? "Loading prices…"
                      : "Unavailable until all products load"
                    : currencyFormatter.format(subtotal)}
                </dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>Calculated at checkout</dd>
              </div>
            </dl>

            <div className={styles.coupon}>
              <label className={styles.visuallyHidden} htmlFor="coupon-code">
                Enter coupon code
              </label>
              <input
                id="coupon-code"
                placeholder="Coupons are not available yet"
                disabled
              />
              <button type="button" disabled>
                Apply
              </button>
            </div>

            <button
              className={styles.checkout}
              type="button"
              disabled
              aria-describedby="checkout-unavailable"
            >
              Proceed to checkout
            </button>
            <p id="checkout-unavailable">Checkout is not available yet.</p>
            <p className={styles.secureNote}>
              <CartIcon name="lock" />
              Secure checkout with SSL encryption
            </p>

            <section
              className={styles.shippingInfo}
              aria-label="Shipping offer"
            >
              <div className={styles.deliveryNote}>
                <span className={styles.truckBadge}>
                  <CartIcon name="truck" />
                </span>
                <p>
                  <strong>Free shipping on orders over $75</strong>
                  <span>Standard delivery in 3–5 business days.</span>
                </p>
              </div>
            </section>
          </aside>
        </Container>
      )}
    </div>
  );
}
