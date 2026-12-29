import CartIcon from "@/features/cart/components/CartIcon/CartIcon";
import type { CartItem } from "@/features/cart/store/cartStore";
import type { Product } from "@/shared/types/types";
import { currencyFormatter } from "@/shared/utils/utils";
import styles from "./CartCard.module.css";
import { useCartStore } from "@/features/cart/store/cartStore";

type CartCardProps = {
  item: CartItem;
  product: Product;
};

export default function CartCard({ item, product }: Readonly<CartCardProps>) {
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);

  const { quantity } = item;

  return (
    <li className={styles.item}>
      <img
        className={styles.itemImage}
        src={product.thumbnail}
        alt={product.title}
      />
      <div className={styles.itemDetails}>
        <div className={styles.itemHeading}>
          <div>
            <h3>{product.title}</h3>
            {product.description && <p>{product.description}</p>}
          </div>
          <span className={styles.itemPrice}>
            {currencyFormatter.format(product.price)}
          </span>
        </div>
        <div className={styles.itemActions}>
          <div className={styles.quantity} aria-label={`Quantity: ${quantity}`}>
            <button
              onClick={() => setQuantity(product.id, quantity - 1)}
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
            >
              −
            </button>
            <output aria-live="polite" aria-label="Quantity">
              {quantity}
            </output>
            <button
              onClick={() => setQuantity(product.id, quantity + 1)}
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= Number.MAX_SAFE_INTEGER}
            >
              +
            </button>
          </div>
          <span className={styles.actionDivider} aria-hidden="true" />
          <button
            onClick={() => removeItem(product.id)}
            className={styles.textAction}
            type="button"
          >
            <CartIcon name="trash" />
            Remove
          </button>
          <span className={styles.actionDivider} aria-hidden="true" />
          <button className={styles.textAction} type="button">
            <CartIcon name="heart" />
            Save for later
          </button>
        </div>
      </div>
    </li>
  );
}
