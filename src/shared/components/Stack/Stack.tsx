import type { ComponentPropsWithoutRef, CSSProperties } from "react";

import styles from "./Stack.module.css";

type Props = ComponentPropsWithoutRef<"div"> & {
  gap?: string;
  direction?: "column" | "row";
};

export default function Stack({
  gap = "1rem",
  direction = "column",
  className,
  style,
  children,
  ...props
}: Readonly<Props>) {
  return (
    <div
      className={[styles.stack, styles[direction], className]
        .filter(Boolean)
        .join(" ")}
      style={{ "--stack-gap": gap, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </div>
  );
}
