import type { PropsWithChildren } from "react";
import styles from "./Container.module.css";

type ContainerProps = PropsWithChildren<{
  width?: "narrow" | "default" | "wide";
}>;

export function Container({ width = "default", children }: ContainerProps) {
  return (
    <div className={styles.container} data-width={width}>
      {children}
    </div>
  );
}
