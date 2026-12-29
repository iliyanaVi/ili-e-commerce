import AddToCartButton from "@/shared/components/AddToCartButton/AddToCartButton";
import FavoriteIcon from "@/shared/components/FavoriteIcon/FavoriteIcon";
import { Link } from "react-router";
import type { Product } from "@/shared/types/types";
import { currencyFormatter } from "@/shared/utils/utils";
import styles from "./Card.module.css";

type Props = {
  product: Product;
  ratingCount?: number;
  isFavorite?: boolean;
  isAddingToCart?: boolean;
  disabled?: boolean;
  variant?: "default" | "shop" | "shop-list";
  onAddToCart?: (product: Product) => void;
  onToggleFavorite?: (product: Product) => void;
};

export default function Card({
  product,
  ratingCount,
  isFavorite = false,
  isAddingToCart = false,
  disabled = false,
  variant = "default",
  onAddToCart,
  onToggleFavorite,
}: Readonly<Props>) {
  const { title, thumbnail, price, rating } = product;
  const ratingLabel =
    ratingCount === undefined
      ? `Rated ${rating} out of 5`
      : `Rated ${rating} out of 5 from ${ratingCount} reviews`;

  return (
    <article
      className={[styles.card, variant !== "default" && styles[variant]]
        .filter(Boolean)
        .join(" ")}
      aria-label={title}
    >
      <div className={styles.imageContainer}>
        <img
          className={styles.image}
          src={thumbnail}
          alt={title}
          loading="lazy"
        />
        {onToggleFavorite && (
          <button
            className={styles.favoriteButton}
            type="button"
            aria-label={
              isFavorite
                ? `Remove ${title} from favorites`
                : `Add ${title} to favorites`
            }
            aria-pressed={isFavorite}
            disabled={disabled}
            onClick={() => onToggleFavorite(product)}
          >
            <FavoriteIcon isFavorite={isFavorite} />
          </button>
        )}
      </div>
      <div className={styles.details}>
        <h2 className={styles.title}>
          <Link className={styles.productLink} to={`/products/${product.id}`}>
            {title}
          </Link>
        </h2>
        <p className={styles.price}>{currencyFormatter.format(price)}</p>

        {rating !== undefined && (
          <div className={styles.rating} role="img" aria-label={ratingLabel}>
            <span className={styles.stars} aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => {
                const fill = Math.min(1, Math.max(0, rating - index));
                return (
                  <span
                    className={styles.star}
                    key={index}
                    style={{
                      backgroundImage: `linear-gradient(90deg, var(--color-rating) ${fill * 100}%, var(--color-border) ${fill * 100}%)`,
                    }}
                  >
                    ★
                  </span>
                );
              })}
            </span>
            <span className={styles.ratingValue} aria-hidden="true">
              {rating.toFixed(1)}
            </span>
            {ratingCount !== undefined && (
              <span className={styles.ratingCount} aria-hidden="true">
                ({ratingCount})
              </span>
            )}
          </div>
        )}

        {onAddToCart && (
          <AddToCartButton
            productTitle={title}
            isLoading={isAddingToCart}
            disabled={disabled}
            onClick={() => onAddToCart(product)}
          />
        )}
      </div>
    </article>
  );
}
