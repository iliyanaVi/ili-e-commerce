import type { ComponentPropsWithoutRef, CSSProperties } from "react";

import styles from "./Grid.module.css";

type Props = ComponentPropsWithoutRef<"ul"> & {
  minItemWidth?: string;
  gap?: string;
};

export default function Grid({
  minItemWidth = "16rem",
  gap = "1.5rem",
  className,
  style,
  children,
  ...props
}: Readonly<Props>) {
  return (
    <ul
      className={[styles.grid, className].filter(Boolean).join(" ")}
      style={
        {
          "--grid-min-item": minItemWidth,
          "--grid-gap": gap,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {children}
    </ul>
  );
}
