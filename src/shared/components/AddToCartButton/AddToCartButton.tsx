import styles from "./AddToCartButton.module.css";

type Props = {
  onClick: () => void;
  productTitle?: string;
  isLoading?: boolean;
  disabled?: boolean;
};

export default function AddToCartButton({
  onClick,
  productTitle,
  isLoading = false,
  disabled = false,
}: Readonly<Props>) {
  return (
    <button
      className={styles.addToCartButton}
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      aria-label={productTitle ? `Add ${productTitle} to cart` : undefined}
    >
      {isLoading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
          <circle cx="10" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
        </svg>
      )}
      <span>{isLoading ? "Adding…" : "Add to cart"}</span>
    </button>
  );
}
