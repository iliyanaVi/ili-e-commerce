import type { CSSProperties, ReactNode } from "react";

import styles from "@/shared/components/Eyebrow/Eyebrow.module.css";

export default function Eyebrow({
  color,
  children,
}: Readonly<{ color?: CSSProperties["color"]; children: ReactNode }>) {
  return (
    <p className={styles.eyebrow} style={color ? { color } : undefined}>
      {children}
    </p>
  );
}
