import styles from "./EmptyStateIllustration.module.css";

export default function EmptyStateIllustration({
  variant,
}: Readonly<{ variant: "wishlist" | "cart" }>) {
  return (
    <svg
      className={styles.illustration}
      viewBox="0 0 230 190"
      aria-hidden="true"
    >
      <path
        d="M23 189V96a92 92 0 0 1 184 0v93"
        fill="var(--color-surface-selected)"
      />
      <circle cx="115" cy="104" r="63" fill="var(--color-primary)" />
      {variant === "wishlist" ? (
        <path
          d="M115 136 78 99c-21-24 13-51 37-19 24-32 58-5 37 19Z"
          fill="none"
          stroke="var(--color-surface-selected)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ) : (
        <g
          fill="none"
          stroke="var(--color-surface-selected)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M83 94h64l5 43H78l5-43Z" />
          <path d="M101 101V88a14 14 0 0 1 28 0v13" />
        </g>
      )}
      <path
        d="M0 189h230M17 25v14M10 32h14M213 39v22M202 50h22"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2"
      />
    </svg>
  );
}
