import type { ComponentPropsWithoutRef } from "react";
import styles from "./Container.module.css";

type ContainerProps = ComponentPropsWithoutRef<"div">;

export default function Container({
  children,
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={[styles.container, className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}
