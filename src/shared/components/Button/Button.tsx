import type { MouseEventHandler, ReactNode } from "react";

import styles from "./Button.module.css";

type Props = {
  clickHandler: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
  isPrimary?: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  className?: string;
};

export default function Button({
  clickHandler,
  children,
  isPrimary,
  disabled,
  isLoading = false,
  className,
}: Readonly<Props>) {
  return (
    <button
      className={`${isPrimary ? styles.primaryButton : styles.secondaryButton} ${className ?? ""}`}
      type="button"
      onClick={clickHandler}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {children}
    </button>
  );
}
