import type { ComponentPropsWithoutRef, CSSProperties } from "react";

import styles from "./Grid.module.css";

type Props = ComponentPropsWithoutRef<"ul"> & {
  minItemWidth?: string;
  gap?: string;
  autoFit?: boolean;
  equalRows?: boolean;
};

export default function Grid({
  minItemWidth = "16rem",
  gap = "1.5rem",
  autoFit = false,
  equalRows = false,
  className,
  style,
  children,
  ...props
}: Readonly<Props>) {
  return (
    <ul
      className={[styles.grid, equalRows && styles.equalRows, className].filter(Boolean).join(" ")}
      style={
        {
          "--grid-min-item": minItemWidth,
          "--grid-gap": gap,
          "--grid-fill": autoFit ? "auto-fit" : "auto-fill",
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {children}
    </ul>
  );
}
